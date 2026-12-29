import * as T from 'three'
import { ease } from '../v3/journey'
import { passage } from './passage'

export function quantumTunnel(parent: T.Group, low: boolean) {
  const uniforms = {
    clock: { value: 0 },
    travel: { value: 0 },
    cruise: { value: 0 },
    dive: { value: 0 },
    fade: { value: 0 },
    source: { value: new T.Color() },
    destination: { value: new T.Color() },
  }
  const palette = ['#51bfff', '#b18aff', '#ffac56'].map((hex) => new T.Color(hex))
  // Violet and amber meet in a dusty brown, so that crossing goes through a hot magenta.
  const via = new T.Color('#ff4f9a')
  const blend = (out: T.Color, k: number, x: number) => {
    if (k === 0) out.copy(palette[0]).lerp(palette[1], x)
    else if (x < 0.5) out.copy(palette[1]).lerp(via, x * 2)
    else out.copy(via).lerp(palette[2], x * 2 - 1)
  }
  const material = new T.ShaderMaterial({
    uniforms,
    transparent: true,
    depthWrite: false,
    side: T.DoubleSide,
    blending: T.AdditiveBlending,
    vertexShader: `
   uniform float clock,travel,dive;
   varying vec2 tunnelUV;
   void main(){
    vec3 center=modelViewMatrix[3].xyz;
    float unit=length(modelViewMatrix[0].xyz);
    // Extend the mouth to just behind the near plane, including ultrawide corners.
    float front=-center.z-.22;
    float z=mix(-23.,front,uv.y);
    // Carry camera bank into the camera-facing tunnel walls.
    float angle=uv.x*6.2831853+atan(modelViewMatrix[0].y,modelViewMatrix[0].x);
    float bend=z*.28+clock*.37+travel*.09;
    float radius=(2.83+.13*sin(angle*3.+bend)+.08*cos(angle*5.-1.5*bend));
    radius*=smoothstep(-23.,-8.,z);
    vec2 ring=radius*vec2(cos(angle),sin(angle));
    ring+=vec2(cos(bend),sin(bend))*.38*smoothstep(0.,14.,-z);
    // Keep the vanishing point on the robot's side of the screen.
    vec3 view=center*(1.+z/center.z);
    view.xy+=ring*mix(unit,1.08,dive);
    gl_Position=projectionMatrix*vec4(view,1.);
    tunnelUV=vec2(uv.x,z);
   }`,
    fragmentShader: `
   uniform float clock,travel,dive,fade,cruise;
   uniform vec3 source,destination;
   varying vec2 tunnelUV;
   float hash(float n){return fract(sin(n*81.17+3.71)*4573.57);}
   float beam(float x,float width){
     float aa=max(.001,fwidth(x)*.7);
     float d=abs(fract(x+.5)-.5);
     return (1.-smoothstep(max(0.,width-aa),width+aa,d))*min(1.,width/aa);
   }
   void main(){
    float a=tunnelUV.x,z=tunnelUV.y;
    float track=z-travel-clock*.42-cruise;
    float spiral=a+.009*z+.014*sin(z*.36+clock*.43)+.002*travel;
    float lane=spiral*128.;
    float seed=hash(mod(floor(lane),128.));
    float ray=beam(lane-.5,.065)*smoothstep(.49,.95,seed);
    float streak=fract((track-cruise*seed-clock*(1.+seed*2.))*.073+seed);
    float particles=ray*pow(max(0.,1.-streak),6.-4.*dive);
    float ribs=track*.35+.09*sin(spiral*37.699+clock*.5);
    float arcs=smoothstep(-.52,.19,sin(spiral*31.416+track*.58));
    float edge=beam(ribs,.009)*(.15+.85*arcs);
    float haze=exp(-abs(fract(ribs+.5)-.5)*13.)*arcs;
    float strands=beam(spiral*9.-.06*track,.013)+beam(spiral*9.+.065*track,.008);
    float gate=exp(-abs(z+1.8)*3.)*(.45+.55*arcs);
    float core=smoothstep(9.,22.,-z);
    vec3 hue=mix(source,destination,clamp(.13-z*.042+dive*.27,0.,1.));
    vec3 col=hue*(edge*1.65+haze*.19+strands*.37+gate*1.3+.025+core*.28);
    col+=mix(hue,vec3(1.),.64)*(particles*(1.8+dive*4.)+edge*.3+gate*.42);
    float wall=smoothstep(-9.,6.,z);
    float filaments=beam(spiral*42.+.1*sin(track*.6),.018);
    col+=dive*hue*(.055+wall*(.13+filaments*.6+haze*.5));
    col+=dive*vec3(.64,.87,1.)*pow(core,4.)*.75;
    float mask=1.-smoothstep(-1.+13.*dive,2.+13.*dive,z);
    gl_FragColor=vec4(col*(1.-.34*dive),fade*mask);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(new T.PlaneGeometry(1, 1, low ? 64 : 112, low ? 48 : 80), material)
  mesh.name = 'Quantum passage'
  mesh.frustumCulled = false
  parent.add(mesh)
  let previousTime = 0,
    previousStep = 0,
    drift = 0
  return (time: number, step: number, education: number) => {
    const dt = Math.min(0.12, Math.max(0, time - previousTime))
    const rate = dt > 0 ? Math.abs(step - previousStep) / dt : 0
    previousTime = time
    previousStep = step
    // Advance only the light pattern, leaving position, steering and the exit scroll-controlled.
    const dive = passage(step)
    const target = dive * (1 - ease(rate / 0.16))
    drift += (target - drift) * (1 - Math.exp(-dt * (target > drift ? 4 : 14)))
    if (dive > 0) uniforms.cruise.value += dt * drift * 4.8
    else drift = 0
    const intensity = ease((step - 5.48) / 0.52) * (1 - ease(education)) * Number(step <= 8)
    mesh.visible = intensity > 0.001
    if (!mesh.visible) return
    const distance = Math.min(2, Math.max(0, step - 6))
    const k = Math.min(1, Math.floor(distance))
    const f = distance - k
    uniforms.clock.value = time
    uniforms.dive.value = dive
    uniforms.fade.value = intensity
    uniforms.travel.value = (k + f - (0.35 * Math.sin(2 * Math.PI * f)) / (2 * Math.PI)) * 29
    blend(uniforms.source.value, k, ease((f - 0.28) / 0.65))
    blend(uniforms.destination.value, k, ease(f / 0.62))
  }
}
