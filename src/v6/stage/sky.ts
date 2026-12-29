import * as T from 'three'
import type { Kit } from './kit'
import { square } from './studio'
import type { Sky } from './types'
import { prepare } from './warm'

const smooth = T.MathUtils.smoothstep
const near = (step: number, chapter: number) => Math.max(0, 1 - Math.abs(step - chapter))
const hash = (n: number) => {
  const x = Math.sin(n * 91.345 + 47.853) * 43758.5453
  return x - Math.floor(x)
}

const vertexShader = `
varying vec2 vUv;
void main(){vUv=uv;gl_Position=vec4(position.xy,1.,1.);}`

const common = `${square}
#define TAU 6.2831853
float hash(vec2 p){
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*f*(f*(f*6.-15.)+10.);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
}
const mat2 turn=mat2(1.62,1.18,-1.18,1.62);
float fbm(vec2 p,int octaves){
  float sum=0.,a=.5;
  for(int i=0;i<octaves;i++){sum+=a*noise(p);p=turn*p+3.7;a*=.5;}
  return sum;
}
// 1 on the stage half, 0 behind the copy. A narrow column while the light crosses the middle.
float stageHalf(float x,float px){
  float s=clamp((px-.5)*5.,-1.,1.);
  return mix(exp(-(x-px)*(x-px)*9.)*.75,pow(smoothstep(-.44,.3,(x-.5)*sign(s)),2.4),abs(s));
}`

// Everything soft: nebula, shafts, aurora, haze, caustics. Drawn small, then upscaled.
const veil = `
varying vec2 vUv;
uniform float time,aspect,drop,land,water,aurora,power,rush;
uniform vec2 point,pan;
uniform vec3 tint,cool,warm;
${common}
float shade(vec2 p,vec2 light,float drift,out float body,out float wisp){
  vec2 q=vec2(fbm(p+vec2(0.,drift),3),fbm(p+vec2(5.2,1.3)-drift,3));
  vec2 w=p+2.6*q;
  body=fbm(w+vec2(1.7,9.2),OCTAVES);
  float fold=1.-abs(2.*fbm(w*1.9+drift,3)-.86);
  wisp=pow(clamp(fold,0.,1.),9.);
  // Density one step towards the light gives the clouds a lit and a shadowed side
  float ahead=fbm(w+vec2(1.7,9.2)+light*.42,3);
  return clamp((body-ahead)*3.4+.42,0.,1.);
}
float shaft(vec2 p){
  float sum=0.,density=1.;
  vec2 delta=-p/float(SHAFTS)*.82;
  float jitter=hash(gl_FragCoord.xy);
  vec2 at=p+delta*jitter;
  for(int i=0;i<SHAFTS;i++){
    float cloud=noise(at*3.4+vec2(time*.03,-drop*1.2));
    sum+=smoothstep(.36,.74,cloud)*density;
    density*=.86;
    at+=delta;
  }
  return sum/float(SHAFTS);
}
float caustic(vec2 p){
  vec2 q=p,i=p;
  float c=1.;
  for(int n=0;n<4;n++){
    float s=time*.55*(1.-.35/float(n+1));
    i=q+vec2(cos(s-i.x)+sin(s+i.y),sin(s-i.y)+cos(s+i.x));
    c+=1./length(vec2(q.x/(sin(i.x+s)*200.),q.y/(cos(i.y+s)*200.)));
  }
  return pow(clamp(1.17-pow(c/4.,1.4),0.,1.),8.);
}
void main(){
  vec2 p=(vUv-point)*vec2(aspect,1.);
  float r=length(p*vec2(.86,1.));
  vec2 light=-p/max(r,.12);
  float gate=stageHalf(vUv.x,point.x);
  float band=smoothstep(0.,.2,vUv.y)*(1.-.92*smoothstep(.7,.97,vUv.y));
  vec2 space=vec2(vUv.x*aspect,(vUv.y-.5)/(1.+rush*.9));

  float farBody,nearBody,farWisp,nearWisp;
  float farLight=shade(space*1.15+vec2(pan.x*.03,-drop*.22),light,time*.012,farBody,farWisp);
  float nearLight=shade(space*2.9+vec2(pan.x*.09+9.3,-drop*.62),light,-time*.02,nearBody,nearWisp);
  float farCloud=smoothstep(.34,.78,farBody),nearCloud=pow(clamp((nearBody-.4)*2.3,0.,1.),1.3);

  float open=1.-.94*max(land,water);
  vec3 col=vec3(0.);
  // A deep cool layer, a tinted layer in front of it, and the light between the two
  col+=cool*farCloud*(.12+.88*farLight*farLight)*exp(-r*1.3)*.22;
  col+=cool*farWisp*exp(-r*1.5)*.07;
  float glow=exp(-r*r*11.)*.11+exp(-r*3.2)*.045;
  col+=tint*glow*(1.-.7*nearCloud);
  col+=mix(tint,warm,nearLight*.28)*nearCloud*sq(nearLight)*exp(-r*2.4)*.6;
  col+=mix(tint,vec3(1.),.25)*nearWisp*(.25+nearCloud)*exp(-r*2.6)*.3;
  // Dust lanes in front of the light
  col*=1.-.8*smoothstep(.4,.72,farBody)*(1.-nearLight)*smoothstep(.08,.45,r);
  float beams=shaft(p);
  col+=mix(tint,vec3(1.),.18)*beams*beams*exp(-r*1.9)*smoothstep(.02,.3,r)*.42;
  col*=open;

  if(aurora>.001){
    float x=p.x*1.3+pan.x*.05;
    float curl=noise(vec2(x*1.7+time*.05,time*.04))*.34+noise(vec2(x*4.1-time*.07,2.))*.1;
    float up=vUv.y-.3-curl;
    float curtain=smoothstep(-.015,.03,up)*exp(-max(up,0.)*5.2);
    float folds=.35+.65*noise(vec2(x*13.+curl*20.,time*.13))*noise(vec2(x*31.-time*.2,7.));
    col+=mix(tint,cool,clamp(up*3.,0.,1.))*curtain*folds*aurora*exp(-abs(p.x)*1.5)*.26;
  }
  if(land>.001){
    // Late sun over the far corner of the stage, then ground mist
    vec2 sun=p-vec2(.62*sign(point.x-.5),.78);
    float d=length(sun),a=atan(sun.x,-sun.y);
    float rays=noise(vec2(a*8.+time*.03,time*.05))*noise(vec2(a*19.-time*.045,3.));
    float mist=fbm(vec2(p.x*2.2-time*.03,p.y*6.),3)*smoothstep(.05,-.36,p.y);
    vec3 gold=vec3(1.,.66,.3);
    col+=land*(gold*(exp(-d*2.3)*.6+smoothstep(.12,.7,rays)*exp(-d*1.2)*.36)
      +vec3(.62,.74,.42)*mist*.13*exp(-r*1.3));
  }
  if(water>.001){
    float depth=1.35-vUv.y;
    float a=(vUv.x*aspect-point.x*aspect+.22)/depth+.12;
    float rays=noise(vec2(a*9.+time*.06,time*.09))*noise(vec2(a*21.-time*.11,4.));
    float beam=smoothstep(.2,.68,rays)*smoothstep(.02,.95,vUv.y);
    float floorY=-p.y-.17;
    float web=floorY>0.?caustic(vec2(p.x,1.)*(1.05/(floorY+.11))*vec2(1.,1.2)+20.):0.;
    col+=water*exp(-r*1.15)*(vec3(.16,.78,.92)*beam*.36+vec3(.01,.1,.15)*(.5+vUv.y)
      +vec3(.35,.95,.9)*web*smoothstep(0.,.14,floorY)*.3);
  }
  col*=power*gate*band;
  gl_FragColor=vec4(sqrt(clamp(col,0.,1.)),1.);
}`

const backdrop = `
varying vec2 vUv;
uniform float time,aspect,home,land,water;
uniform vec2 point,sun;
uniform vec3 tint,cool,planet;
uniform vec4 meteor;
uniform vec2 heading;
uniform sampler2D soft,village,sea;
${common}
// Traces and vias on a jittered lattice. blur is the size of a pixel in cells.
vec2 circuit(vec2 p,vec2 blur,float scatter){
  vec2 cell=floor(p),f=p-cell-.5;
  float east=step(.42,hash(f.x>0.?cell+.37:cell+vec2(-.63,.37)));
  float north=step(.42,hash(f.y>0.?cell+.71:cell+vec2(.71,-.29)));
  float trace=max(east*(1.-smoothstep(.02,.02+blur.y,abs(f.y))),
    north*(1.-smoothstep(.02,.02+blur.x,abs(f.x))));
  vec2 reach=.09+blur;
  vec2 loose=(vec2(hash(cell+3.1),hash(cell+8.7))-.5)*scatter;
  float lamp=hash(cell+7.);
  float via=(1.-smoothstep(.2,1.,length((f-loose)/reach)))*lamp*lamp*step(.4,lamp)*1.5;
  float faint=1.-smoothstep(.35,.95,max(blur.x,blur.y));
  return vec2(trace,via)*faint;
}
vec3 limb(vec2 p,float gate){
  vec2 q=(p-planet.xy)/planet.z;
  float r=length(q);
  if(r>1.5)return vec3(0.);
  float h=(r-1.)*planet.z;
  vec2 towards=sun;
  float along=dot(q/r,towards);
  float arc=.1+.9*exp((along-1.)*11.);
  vec3 hot=mix(tint,vec3(1.,.93,.84),.72);
  vec3 col=vec3(0.);
  if(h>0.){
    // Scale heights per colour: white line, tinted troposphere, blue fringe
    col+=hot*exp(-h*330.)*.8+tint*exp(-h*58.)*.4+cool*exp(-h*15.)*.13;
    col*=arc;
  }else{
    float z=sqrt(max(0.,1.-r*r));
    vec3 n=vec3(q,z);
    float day=smoothstep(-.02,.3,dot(n,normalize(vec3(towards*.24,-.97)))+.035);
    vec2 globe=vec2(asin(clamp(n.x,-1.,1.)),atan(n.y,n.z)-time*.006);
    float pixel=1.3/(planet.z*900.);
    vec2 texel=pixel*vec2(1./sqrt(max(.05,1.-n.x*n.x)),1./max(z,.02));
    float country=fbm(globe*5.5+2.,4);
    float urban=pow(smoothstep(.42,.72,country),1.5);
    globe+=.012*vec2(noise(globe*21.),noise(globe*21.+9.));
    vec2 wide=circuit(globe*44.,texel*44.,0.);
    vec2 fine=circuit(globe*150.+.5,texel*150.,.7);
    float pulse=pow(1.-fract(globe.x*2.3+globe.y*1.7+time*.09+hash(floor(globe*4.))*.6),24.);
    vec3 grid=tint*(wide.x*(.035+.55*pulse)+fine.x*.03+urban*.025)+hot*(wide.y*.34+fine.y*.5*country);
    float cloud=smoothstep(.45,.8,fbm(globe*vec2(9.,16.)+time*.004,4));
    col+=grid*urban*(1.-.7*cloud)*(1.-day)+cool*.012*(.4+country);
    col+=mix(cool,tint,.5)*cloud*.035;
    col+=mix(tint,hot,.35)*day*(.16+.5*cloud+.3*country)*arc;
    // Air seen edge-on
    col+=(tint*exp(-z*9.)*.42+hot*exp(-z*26.)*.4)*arc;
  }
  col*=gate;
  // Sunrise
  vec2 d=p-planet.xy-towards*planet.z;
  float breathe=.86+.14*sin(time*.6);
  float across=dot(d,vec2(-towards.y,towards.x));
  float clear=smoothstep(-.006,.002,h);
  float core=exp(-dot(d,d)*5200.)*2.7;
  float flare=exp(-length(d)*21.)*.3+exp(-abs(h)*300.)*exp(-abs(across)*7.)*.8+exp(-abs(d.y)*520.)*exp(-abs(d.x)*9.)*.22;
  col+=vec3(1.,.95,.86)*(core*(.35+.65*clear))*breathe;
  col+=hot*flare*breathe*(.3+.7*clear);
  return col*home;
}
void main(){
  float gate=stageHalf(vUv.x,point.x);
  vec2 p=vUv*vec2(aspect,1.);
  vec3 veil=texture2D(soft,vUv).rgb;
  vec3 col=vec3(.0016,.0026,.0052)+tint*.0022*(1.-vUv.y)+veil*veil;
  float r=length((vUv-point)*vec2(aspect,1.));
  vec2 cover=(vUv-.5)*vec2(min(1.,aspect/1.78),min(1.,1.78/aspect))+.5;
  float narrow=smoothstep(1.25,.7,aspect);
  float fade=(1.-smoothstep(.2,.86,r*(1.+.75*narrow)))*(1.-.35*narrow)*gate*smoothstep(0.,.16,vUv.y)*(1.-smoothstep(.66,.97,vUv.y));
  if(land>0.){
    vec3 photo=texture2D(village,cover,2.5).rgb;
    float grey=dot(photo,vec3(.3,.6,.1));
    col+=mix(vec3(grey),vec3(1.),.75)*photo*vec3(1.5,1.12,.62)*land*fade*.34;
  }
  if(water>0.){
    vec2 wave=vec2(sin(p.y*17.+time*.9)*.0035+sin(p.y*41.-time*1.3)*.0012,sin(p.x*13.+time*.7)*.002);
    col+=texture2D(sea,cover+wave,1.4).rgb*vec3(.8,.95,1.)*water*fade*.24;
  }
  if(home>.001){
    float solid=smoothstep(.0015,-.0015,length(p-planet.xy)-planet.z);
    col=col*(1.-.93*solid*home)+limb(p,gate);
  }
  if(meteor.w>0.){
    vec2 d=p-meteor.xy;
    float back=-dot(d,heading),off=abs(dot(d,vec2(-heading.y,heading.x)));
    float tail=clamp(1.-back/meteor.z,0.,1.)*step(-.002,back);
    col+=mix(tint,vec3(1.),.75)*meteor.w*tail*tail*exp(-off*off*2.4e5*(1.+2.*(1.-tail)));
  }
  float dither=hash(gl_FragCoord.xy)+hash(gl_FragCoord.xy+71.)-1.;
  col+=dither*(.0004+col*.028);
  gl_FragColor=vec4(max(col,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

const starVertex = `
attribute vec4 seed;
attribute vec2 trait;
uniform float time,aspect,drop,warp,dive,quiet;
uniform vec2 point,pan;
uniform vec3 planet,tint;
varying vec2 at;
varying float reach;
varying vec3 glow;
${common}
void main(){
  float depth=seed.z,size=seed.w;
  // Vertical travel follows the page. Wrapping happens off screen.
  vec2 flat2=vec2(fract(seed.x+(pan.x*.02+time*.0004)*depth)*1.1-.05,
    fract(seed.y+(drop*.34+pan.y*.02)*depth)*1.4-.2);
  float stretch=abs(warp)*(.05+.6*depth*sqrt(depth));
  // Streaks lean away from the light, which turns falling rain into flight
  vec2 axis=normalize(vec2((flat2.x-point.x)*aspect*.42,warp<0.?-1.:1.));
  axis.x*=sign(warp+1e-5);
  // Inside the tunnel the same stars fly out of the vanishing point
  float angle=seed.x*TAU,flight=fract(seed.y+time*.11*(.4+depth)+drop*.6);
  float ray=.05+pow(flight,2.4)*1.15;
  vec2 out2=vec2(cos(angle),sin(angle));
  vec2 centre=mix(flat2*vec2(aspect,1.),vec2(.5*aspect,.5)+out2*ray,dive);
  axis=normalize(mix(axis,out2,dive)+1e-4);
  float trail=mix(stretch,ray*(.1+.42*max(dive,abs(warp))*flight),dive);
  vec2 side=vec2(axis.y,-axis.x);
  float wide=size*1.9,along=wide+trail*.5;
  centre+=side*position.x*wide+axis*(position.y*along-trail*.5);
  at=vec2(position.x*wide,position.y*along)/size;
  reach=trail*.5/size;
  vec2 uv0=centre/vec2(aspect,1.);
  float twinkle=.72+.28*sin(time*(.6+trait.y*2.4)+trait.x*90.);
  float copy=stageHalf(uv0.x,point.x);
  float dim=mix(.22,1.,copy)*mix(1.,.25,smoothstep(.86,.95,uv0.y));
  dim*=smoothstep(planet.z-.004,planet.z+.012,length(centre-planet.xy));
  // A streak spreads the same light over more pixels
  dim*=twinkle*trait.y*quiet*(1.+1.6*abs(warp))/(1.+reach*.06);
  vec3 colour=trait.x<.5?mix(vec3(.62,.78,1.),vec3(1.),trait.x*2.):mix(vec3(1.),vec3(1.,.8,.6),trait.x*2.-1.);
  glow=mix(colour,tint,.22+.4*min(1.,abs(warp)+dive))*dim;
  gl_Position=vec4(uv0*2.-1.,1.,1.);
}`
const starFragment = `
varying vec2 at;
varying float reach;
varying vec3 glow;
void main(){
  float beyond=max(abs(at.y)-reach,0.);
  float d=at.x*at.x+beyond*beyond;
  float light=exp(-d*2.6)-.0002;
  float head=clamp((at.y+reach)/(2.*reach+1e-3),0.,1.);
  light*=mix(1.,head*head,min(1.,reach*.5));
  gl_FragColor=vec4(glow*max(light,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

// Fireflies, plankton or plain dust floating between the set and the backdrop.
const moteVertex = `
attribute vec4 seed;
uniform float time,aspect,land,water,quiet,drop;
uniform vec2 point,pan;
uniform vec3 tint;
varying vec2 at;
varying float core;
varying vec3 glow;
${common}
void main(){
  float depth=seed.z,phase=seed.w*TAU;
  float rise=time*mix(mix(.004,.012,land),.03,water)*(.5+depth);
  vec2 spot=vec2(seed.x-.5,fract(seed.y+rise+drop*.5*depth)-.5)*vec2(1.25,1.15);
  spot+=vec2(sin(time*.31+phase),cos(time*.23+phase*3.))*.035*(1.+land);
  spot+=pan*vec2(.05,.03)*depth;
  float blink=pow(.5+.5*sin(time*(.7+seed.w)+phase*5.),3.);
  float focus=abs(depth-.45);
  float size=mix(.0016,.005+.007*max(land,water),focus)*(1.+land*.5);
  at=position.xy;
  core=land*.9+water*.35;
  float gate=stageHalf(point.x+spot.x/aspect,point.x);
  float edge=smoothstep(.56,.42,abs(spot.y))*smoothstep(.62,.35,abs(spot.x));
  vec3 colour=mix(mix(tint,vec3(1.),.3)*.05,vec3(1.,.72,.24)*blink*1.5,land);
  colour=mix(colour,vec3(.5,.95,1.)*.16,water);
  glow=colour*gate*edge*quiet*(1.-.75*focus);
  vec2 uv0=vec2(point.x,.5)+(spot+position.xy*size*2.4)/vec2(aspect,1.);
  gl_Position=vec4(uv0*2.-1.,1.,1.);
}`
const moteFragment = `
varying vec2 at;
varying float core;
varying vec3 glow;
void main(){
  float d=dot(at,at);
  float light=exp(-d*3.2)-.041;
  light=mix(light,light*.35+exp(-d*34.),core);
  gl_FragColor=vec4(glow*max(light,0.),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`

function quads(count: number, attributes: Record<string, [Float32Array, number]>) {
  const geometry = new T.InstancedBufferGeometry()
  geometry.setAttribute(
    'position',
    new T.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3),
  )
  geometry.setIndex([0, 1, 2, 0, 2, 3])
  for (const [name, [data, width]] of Object.entries(attributes))
    geometry.setAttribute(name, new T.InstancedBufferAttribute(data, width))
  geometry.instanceCount = count
  return geometry
}

export function createSky(scene: T.Scene, kit: Kit, low: boolean): Sky {
  const { renderer } = kit
  const blank = new T.Texture()
  const shared = {
    time: { value: 0 },
    aspect: { value: 1.6 },
    drop: { value: 0 },
    warp: { value: 0 },
    rush: { value: 0 },
    dive: { value: 0 },
    home: { value: 1 },
    land: { value: 0 },
    water: { value: 0 },
    aurora: { value: 0 },
    power: { value: 1 },
    quiet: { value: 1 },
    point: { value: new T.Vector2(0.75, 0.5) },
    pan: { value: new T.Vector2() },
    sun: { value: new T.Vector2(0, 1) },
    planet: { value: new T.Vector3(1.1, -1.3, 1.5) },
    meteor: { value: new T.Vector4() },
    heading: { value: new T.Vector2(1, 0) },
    tint: { value: new T.Color('#63ffcf') },
    cool: { value: new T.Color() },
    warm: { value: new T.Color() },
    soft: { value: blank },
    village: { value: blank },
    sea: { value: blank },
  }
  const u = shared
  const plain = { uniforms: shared, depthTest: false, depthWrite: false }

  const small = new T.WebGLRenderTarget(16, 16, {
    type:
      renderer.extensions.has('EXT_color_buffer_float') ||
      renderer.extensions.has('EXT_color_buffer_half_float')
        ? T.HalfFloatType
        : T.UnsignedByteType,
    depthBuffer: false,
  })
  u.soft.value = small.texture
  const plane = new T.PlaneGeometry(2, 2)
  const veilMaterial = new T.ShaderMaterial({
    ...plain,
    defines: { OCTAVES: low ? 3 : 5, SHAFTS: low ? 6 : 12 },
    vertexShader,
    fragmentShader: veil,
  })
  const veilScene = new T.Scene()
  const veilQuad = new T.Mesh(plane, veilMaterial)
  veilQuad.frustumCulled = false
  veilScene.add(veilQuad)
  const lens = new T.Camera()

  const meshes: T.Object3D[] = []
  const layer = (geometry: T.BufferGeometry, material: T.Material, order: number, name: string) => {
    const mesh = new T.Mesh(geometry, material)
    mesh.frustumCulled = false
    mesh.renderOrder = order
    mesh.name = name
    scene.add(mesh)
    meshes.push(mesh)
    return mesh
  }
  layer(
    plane,
    new T.ShaderMaterial({ ...plain, vertexShader, fragmentShader: backdrop }),
    -100,
    'Sky',
  )

  // Additive but left in the opaque queue, so they land before the robot covers them.
  const count = low ? 260 : 900
  const seeds = new Float32Array(count * 4),
    traits = new Float32Array(count * 2)
  for (let i = 0; i < count; i++) {
    const bright = hash(i + 0.7) ** 7
    const depth = i % 10 < 6 ? 0.12 + hash(i * 3.1) * 0.12 : i % 10 < 9 ? 0.45 : 1
    seeds.set([hash(i * 1.37), hash(i * 2.11 + 5), depth, 0.0009 + 0.0011 * bright], i * 4)
    traits.set([hash(i * 4.7 + 2), 0.2 + 0.4 * depth * hash(i + 9) + 1.7 * bright], i * 2)
  }
  layer(
    quads(count, { seed: [seeds, 4], trait: [traits, 2] }),
    new T.ShaderMaterial({
      ...plain,
      blending: T.AdditiveBlending,
      vertexShader: starVertex,
      fragmentShader: starFragment,
    }),
    -90,
    'Stars',
  )
  const specks = low ? 18 : 46
  const motes = new Float32Array(specks * 4)
  for (let i = 0; i < specks; i++)
    motes.set([hash(i * 7.3), hash(i * 5.9 + 1), hash(i * 3.3 + 4), hash(i * 9.1 + 2)], i * 4)
  layer(
    quads(specks, { seed: [motes, 4] }),
    new T.ShaderMaterial({
      ...plain,
      blending: T.AdditiveBlending,
      vertexShader: moteVertex,
      fragmentShader: moteFragment,
    }),
    -80,
    'Motes',
  )

  let version = 0,
    width = 16
  const photo = (slot: { value: T.Texture }, url: string) => {
    const texture = new T.Texture()
    texture.colorSpace = T.SRGBColorSpace
    slot.value = texture
    const show = (image: ImageBitmap | HTMLImageElement) => {
      texture.image = image
      texture.needsUpdate = true
      version++
    }
    // Decoding a full-width photo on the main thread costs several frames.
    if (typeof createImageBitmap === 'function') {
      texture.flipY = false
      new T.ImageBitmapLoader()
        .setOptions({ imageOrientation: 'flipY', premultiplyAlpha: 'none' })
        .load(url, show)
    } else new T.ImageLoader().load(url, show)
  }
  const release = (slot: { value: T.Texture }) => {
    if (slot.value === blank) return
    slot.value.dispose()
    slot.value = blank
  }
  const hsl = { h: 0, s: 0, l: 0 }

  // One candidate every 11 seconds, about half of them are skipped.
  function shootingStar(t: number, aspect: number, side: number, allowed: number) {
    const slot = Math.floor(t / 11),
      life = (t - slot * 11 - 2 - 7 * hash(slot)) / 0.95
    const seen = life > 0 && life < 1 && hash(slot + 40) > 0.45
    u.meteor.value.w = seen ? Math.sin(Math.PI * life) * 0.95 * allowed : 0
    if (!seen) return
    const slope = -0.3 - 0.35 * hash(slot + 3)
    u.heading.value.set(-side, slope).normalize()
    const start = 0.5 + side * (0.44 - 0.16 * hash(slot + 8))
    const run = 0.62 * (1 - (1 - life) ** 2)
    u.meteor.value.x = start * aspect + u.heading.value.x * run
    u.meteor.value.y = 0.9 - 0.12 * hash(slot + 5) + u.heading.value.y * run
    u.meteor.value.z = 0.05 + 0.24 * Math.sin(Math.PI * life)
  }

  return {
    meshes,
    get version() {
      return version
    },
    compile() {
      const previous = renderer.getRenderTarget()
      renderer.setRenderTarget(small)
      const ready = prepare(renderer, veilScene, lens)
      renderer.setRenderTarget(previous)
      return [ready]
    },
    prepare(step) {
      if (step > 0.5 && step < 3.4 && u.village.value === blank)
        photo(u.village, '/projects/hamlet/assets/hero.webp')
      if (step > 1.45 && step < 4.4 && u.sea.value === blank) photo(u.sea, '/work/hoka.webp')
      // Elsewhere both stay: uploading them again on every pass costs more than keeping them.
      if (low && step > 5) {
        release(u.village)
        release(u.sea)
      }
    },
    update({ t, still, aspect, step, progress, point, tint, warp, dive, pan }) {
      const time = still ? 8 : t
      const home = 1 - smooth(step, 0.05, 0.95)
      const land = near(step, 2) ** 1.8,
        water = near(step, 3) ** 1.8
      const employers = smooth(step, 5.35, 5.95) * (1 - smooth(step, 8.05, 8.8))
      const skills = near(step, 9)
      u.time.value = time
      u.aspect.value = aspect
      u.drop.value = progress
      u.warp.value = still ? 0 : T.MathUtils.clamp(warp, -1, 1)
      u.rush.value = Math.abs(u.warp.value)
      u.dive.value = still ? 0 : dive
      u.home.value = home
      u.land.value = land
      u.water.value = water
      u.aurora.value = 0.4 * home + 0.5 * near(step, 5) + 0.9 * near(step, 10) + near(step, 11)
      const portrait = 1 - smooth(aspect, 0.7, 1.25)
      u.power.value =
        0.88 *
        (1 - 0.82 * employers) *
        (1 - 0.7 * skills) *
        (1 - 0.6 * dive) *
        (1 - 0.45 * portrait)
      u.quiet.value = (1 - 0.85 * Math.max(land, water)) * (1 - 0.35 * employers)
      u.point.value.copy(point)
      u.pan.value.copy(pan)

      // The second and third hue stay in the family of the chapter colour
      u.tint.value.copy(tint).getHSL(hsl)
      u.cool.value.setHSL((hsl.h + (hsl.h < 0.4 ? 0.09 : 0.07) + 1) % 1, 0.86, 0.5)
      u.warm.value.setHSL((hsl.h - 0.07 + 1) % 1, 0.75, 0.68)

      const angle = 0.17 - 0.1 * portrait
      const radius = 1.5 - 0.35 * portrait
      u.sun.value.set(Math.sin(angle), Math.cos(angle))
      u.planet.value.set(
        (0.73 - 0.21 * portrait) * aspect + pan.x * 0.015,
        0.19 - 0.05 * portrait - radius - 0.5 * (1 - home) + pan.y * 0.012,
        radius,
      )
      shootingStar(time, aspect, point.x < 0.5 ? -1 : 1, still ? 0 : (1 - dive) * u.quiet.value)

      if (!('setRenderTarget' in renderer)) return
      const height = low ? 200 : 300
      const wanted = T.MathUtils.clamp(Math.round((height * aspect) / 8) * 8, 64, 720)
      if (wanted !== width || small.height !== height) {
        width = wanted
        small.setSize(width, height)
      }
      const previous = renderer.getRenderTarget()
      renderer.setRenderTarget(small)
      renderer.render(veilScene, lens)
      renderer.setRenderTarget(previous)
    },
    dispose() {
      small.dispose()
      veilMaterial.dispose()
      plane.dispose()
      for (const texture of new Set([blank, u.village.value, u.sea.value])) texture.dispose()
    },
  }
}
