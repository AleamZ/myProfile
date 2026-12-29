import * as T from 'three'
import type { Optics } from './types'
import { prepare } from './warm'

const vertexShader = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`

// Jimenez 2014. Karis weights on the first level keep single hot pixels from flickering.
const down = `
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 texel;
vec3 tap(float x,float y){return clamp(texture2D(source,vUv+vec2(x,y)*texel).rgb,vec3(0.),vec3(24.));}
#ifdef FIRST
uniform float threshold,knee;
vec3 bright(vec3 c){
  float level=max(c.r,max(c.g,c.b));
  float soft=clamp(level-threshold+knee,0.,2.*knee);
  soft=soft*soft/(4.*knee+1e-4);
  return c*max(soft,level-threshold)/max(level,1e-4);
}
vec4 box(vec3 a,vec3 b,vec3 c,vec3 d){
  vec3 m=bright((a+b+c+d)*.25);
  float w=1./(1.+max(m.r,max(m.g,m.b)));
  return vec4(m*w,w);
}
#endif
void main(){
  vec3 a=tap(-2.,2.),b=tap(0.,2.),c=tap(2.,2.),d=tap(-2.,0.),e=tap(0.,0.),f=tap(2.,0.);
  vec3 g=tap(-2.,-2.),h=tap(0.,-2.),i=tap(2.,-2.);
  vec3 j=tap(-1.,1.),k=tap(1.,1.),l=tap(-1.,-1.),m=tap(1.,-1.);
#ifdef FIRST
  vec4 sum=box(j,k,l,m)*.5+(box(a,b,d,e)+box(b,c,e,f)+box(d,e,g,h)+box(e,f,h,i))*.125;
  gl_FragColor=vec4(sum.rgb/max(sum.a,1e-4),1.);
#else
  gl_FragColor=vec4(e*.125+(a+c+g+i)*.03125+(b+d+f+h)*.0625+(j+k+l+m)*.125,1.);
#endif
}`
const up = `
varying vec2 vUv;
uniform sampler2D source;
uniform vec2 texel;
uniform float spread;
vec3 tap(float x,float y){return texture2D(source,vUv+vec2(x,y)*texel).rgb;}
void main(){
  vec3 c=tap(0.,0.)*4.;
  c+=(tap(-1.,0.)+tap(1.,0.)+tap(0.,-1.)+tap(0.,1.))*2.;
  c+=tap(-1.,-1.)+tap(1.,-1.)+tap(-1.,1.)+tap(1.,1.);
  gl_FragColor=vec4(c/16.,spread);
}`
const grade = `
varying vec2 vUv;
uniform sampler2D frame,bloom;
uniform float time,smear,fringe,gain;
uniform vec2 pixel; // zero while the target is multisampled
vec3 look(vec2 at){return min(texture2D(frame,at).rgb,vec3(16.));}
float weigh(vec3 c){float l=dot(c,vec3(.299,.587,.114));return l/(.6+l);}
// After Timothy Lottes' FXAA: blur along the edge, unless that reaches past it.
vec3 smoothed(vec2 at){
  vec3 m=look(at);
  float nw=weigh(look(at+vec2(-1.,1.)*pixel)),ne=weigh(look(at+pixel));
  float sw=weigh(look(at-pixel)),se=weigh(look(at+vec2(1.,-1.)*pixel)),c=weigh(m);
  float low=min(c,min(min(nw,ne),min(sw,se))),high=max(c,max(max(nw,ne),max(sw,se)));
  if(high-low<max(.03,high*.1))return m;
  vec2 along=vec2(sw+se-nw-ne,nw+sw-ne-se);
  along/=min(abs(along.x),abs(along.y))+max((nw+ne+sw+se)*.03,.008);
  along=clamp(along,-8.,8.)*pixel;
  vec3 near=.5*(look(at-along*.1667)+look(at+along*.1667));
  vec3 wide=near*.5+.25*(look(at-along*.5)+look(at+along*.5));
  float l=weigh(wide);
  return l<low||l>high?near:wide;
}
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
void main(){
  vec2 p=vUv-.5;
  float r=dot(p,p)*2.;
  // Zero over the centre, so the subject stays crisp at any speed
  float edge=smoothstep(.06,.9,r);
  vec2 split=p*(fringe*r*r+smear*.1*edge);
  vec3 col=vec3(0.);
  if(smear*edge>.0006){
    // Interleaved gradient noise hides the gaps between taps better than white noise
    float jitter=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec3 weight=vec3(0.);
    for(int i=0;i<14;i++){
      float u=(float(i)+jitter)/14.;
      vec2 at=vUv-p*smear*edge*u;
      // Spectral weights: red leads, blue trails
      vec3 w=clamp(vec3(1.5-2.*u,1.-abs(2.*u-1.)*.6,2.*u-.5),.45,1.);
      col+=min(texture2D(frame,at).rgb,vec3(4.))*w;
      weight+=w;
    }
    col/=weight;
  }else if(pixel.x>0.)col=smoothed(vUv);
  else{
    col.g=texture2D(frame,vUv).g;
    col.r=texture2D(frame,vUv+split).r;
    col.b=texture2D(frame,vUv-split).b;
  }
  vec3 halo=texture2D(bloom,vUv).rgb;
  col+=halo*gain;
  float vignette=1.-.34*smoothstep(.18,1.05,r);
  col*=vignette;
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  float luma=dot(gl_FragColor.rgb,vec3(.299,.587,.114));
  vec2 cell=gl_FragCoord.xy+vec2(floor(time*24.)*vec2(17.13,9.71));
  float grain=hash(cell)+hash(cell+vec2(59.,113.))-1.;
  gl_FragColor.rgb+=grain*mix(.009,.011,smoothstep(0.,.35,luma)*(1.-smoothstep(.6,1.,luma)));
}`

function target(depth: boolean) {
  const rt = new T.WebGLRenderTarget(1, 1, {
    type: T.HalfFloatType,
    depthBuffer: depth,
    generateMipmaps: false,
  })
  rt.texture.name = depth ? 'Stage' : 'Bloom'
  return rt
}

// Scene -> MSAA HDR target -> bloom pyramid -> lens, grade and display transform.
export function createOptics(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.PerspectiveCamera,
): Optics {
  const frame = target(true)
  const mips = Array.from({ length: 6 }, () => target(false))
  const flat = { vertexShader, depthTest: false, depthWrite: false, toneMapped: false }
  const texel = () => ({
    source: { value: null as T.Texture | null },
    texel: { value: new T.Vector2() },
  })
  const first = new T.ShaderMaterial({
    ...flat,
    defines: { FIRST: '' },
    uniforms: { ...texel(), threshold: { value: 1.12 }, knee: { value: 0.18 } },
    fragmentShader: down,
  })
  const shrink = new T.ShaderMaterial({ ...flat, uniforms: texel(), fragmentShader: down })
  const grow = new T.ShaderMaterial({
    ...flat,
    uniforms: { ...texel(), spread: { value: 0.6 } },
    fragmentShader: up,
    transparent: true,
  })
  const finish = new T.ShaderMaterial({
    ...flat,
    toneMapped: true,
    uniforms: {
      frame: { value: frame.texture },
      bloom: { value: mips[0].texture },
      time: { value: 0 },
      smear: { value: 0 },
      fringe: { value: 0 },
      gain: { value: 0 },
      pixel: { value: new T.Vector2() },
    },
    fragmentShader: grade,
  })
  const stage = new T.Scene()
  // One oversized triangle: no diagonal seam, no double-shaded pixels
  const triangle = new T.BufferGeometry()
  triangle.setAttribute(
    'position',
    new T.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3),
  )
  triangle.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 2, 0, 0, 2], 2))
  const screen = new T.Mesh(triangle, finish)
  screen.frustumCulled = false
  stage.add(screen)
  const lens = new T.Camera()
  const size = new T.Vector2()
  let width = 0,
    height = 0,
    samples = -1

  function resize(tier: 1 | 2) {
    renderer.getDrawingBufferSize(size)
    // Multisampling a float target is the largest single cost on integrated graphics.
    const wanted = tier === 2 ? 4 : 0
    if (size.x === width && size.y === height && wanted === samples) return
    if (wanted !== samples) {
      frame.dispose()
      frame.samples = samples = wanted
    }
    width = size.x
    height = size.y
    frame.setSize(width, height)
    finish.uniforms.pixel.value.set(wanted ? 0 : 1 / width, wanted ? 0 : 1 / height)
    // The pyramid starts from a fixed height, so halos keep their size on any pixel ratio
    let scale = Math.min(0.5, 540 / height)
    for (const mip of mips) {
      mip.setSize(Math.max(2, Math.round(width * scale)), Math.max(2, Math.round(height * scale)))
      scale /= 2
    }
  }
  function pass(material: T.ShaderMaterial, to: T.WebGLRenderTarget | null) {
    screen.material = material
    renderer.setRenderTarget(to)
    renderer.render(stage, lens)
  }
  function feed(material: T.ShaderMaterial, from: T.WebGLRenderTarget) {
    material.uniforms.source.value = from.texture
    material.uniforms.texel.value.set(1 / from.width, 1 / from.height)
  }
  return {
    compile() {
      const previous = renderer.getRenderTarget()
      const ready = [first, shrink, grow, finish].map((material) => {
        screen.material = material
        renderer.setRenderTarget(material === finish ? null : mips[0])
        return prepare(renderer, stage, lens)
      })
      renderer.setRenderTarget(previous)
      return ready
    },
    render(input, tier) {
      resize(tier)
      renderer.setRenderTarget(frame)
      renderer.render(scene, camera)
      const auto = renderer.autoClear
      renderer.autoClear = false
      const levels = tier === 2 ? 6 : 5
      feed(first, frame)
      pass(first, mips[0])
      for (let i = 1; i < levels; i++) {
        feed(shrink, mips[i - 1])
        pass(shrink, mips[i])
      }
      // Each level keeps part of its own detail under the wider one
      for (let i = levels - 1; i > 0; i--) {
        feed(grow, mips[i])
        pass(grow, mips[i - 1])
      }
      const u = finish.uniforms
      const rush = Math.min(1, Math.max(0, input.warp))
      u.time.value = input.t
      u.smear.value = 0.02 * rush * rush + 0.085 * input.dive
      u.fringe.value = 0.003 + 0.002 * rush + 0.006 * input.dive
      u.gain.value = 0.85
      pass(finish, null)
      renderer.autoClear = auto
    },
    dispose() {
      frame.dispose()
      for (const mip of mips) mip.dispose()
      for (const material of [first, shrink, grow, finish]) material.dispose()
      triangle.dispose()
    },
  }
}
