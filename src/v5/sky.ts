import * as T from 'three'

const vertexShader = `
varying vec2 uv0;
void main(){uv0=uv; gl_Position=vec4(position.xy,1.,1.);}
`
export function atmosphere(scene: T.Scene) {
  const loader = new T.TextureLoader()
  const blank = new T.Texture()
  const u = {
    clock: { value: 0 },
    chapterIndex: { value: 0 },
    aspect: { value: 1 },
    point: { value: new T.Vector2() },
    tint: { value: new T.Color() },
    village: { value: blank },
    sea: { value: blank },
  }
  const material = new T.ShaderMaterial({
    uniforms: u,
    depthWrite: false,
    depthTest: false,
    vertexShader,
    fragmentShader: `
 varying vec2 uv0;
 uniform float clock,chapterIndex,aspect;
 uniform vec2 point;
 uniform vec3 tint;
 uniform sampler2D village,sea;
 float hash(vec2 p){return fract(sin(dot(p,vec2(11.37,53.77)))*4375.34);}
 float noise(vec2 p){
 vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);
 return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
 }
 void main(){
 vec2 p=(uv0-point)*vec2(aspect,1.);
 float t=clock*.13;
 float r=length(p);
 float rays=sin(6.*p.x+p.y*3.+t)*.04+noise(p*5.+t)*.15;
 float haze=exp(-r*4.9)*(.46+rays)*(1.-.78*smoothstep(9.,10.,chapterIndex));
 vec3 col=vec3(.002,.004,.008)+tint*(haze*.6+.012*(1.-uv0.y));
 float home=1.-smoothstep(.05,.95,chapterIndex);
 // Thin, backlit limb of a planet
 float limb=length((p-vec2(.18,-2.12))*vec2(.65,1.))-1.76;
 col+=home*tint*(.3*exp(-abs(limb)*43.)+1.2*exp(-abs(limb)*480.)+.055*exp(-abs(limb)*8.))*smoothstep(-.98,.13,p.x);
 col*=1.-home*.87*(1.-smoothstep(-.12,-.005,limb));
 float land=max(0.,1.-abs(chapterIndex-2.)),water=max(0.,1.-abs(chapterIndex-3.));
 vec2 photo=(uv0-.5)*vec2(min(1.,aspect/1.78),min(1.,1.78/aspect))+.5;
 float fade=1.-smoothstep(.24,.74,r);
 if(land>0.)col+=pow(texture2D(village,photo).rgb,vec3(2.2))*land*fade*.25;
 if(water>0.){
 float wave=sin(p.y*24.+t*5.)*.005+sin(45.*p.y-t*3.)*.002;
 col+=pow(texture2D(sea,photo+vec2(wave,0.)).rgb,vec3(2.2))*water*fade*.30;
 col+=vec3(.025,.4,.55)*water*fade*pow(noise(vec2(26.*(p.x-p.y*.42)+t,p.y+t)),3.)*uv0.y;
 }
 float grain=hash(gl_FragCoord.xy)*.001;
 gl_FragColor=vec4(col+grain,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  const quad = new T.Mesh(new T.PlaneGeometry(2, 2), material)
  quad.frustumCulled = false
  quad.renderOrder = -100
  scene.add(quad)
  return {
    u,
    prepare(step: number) {
      if (step > 0.5 && step < 3.4 && u.village.value === blank)
        u.village.value = loader.load('/projects/hamlet/assets/hero.webp')
      if (step > 1.45 && step < 4.4 && u.sea.value === blank)
        u.sea.value = loader.load('/work/hoka.webp')
      if (step > 5) {
        for (const photo of [u.village, u.sea])
          if (photo.value !== blank) {
            photo.value.dispose()
            photo.value = blank
          }
      }
    },
    dispose() {
      for (const texture of new Set([blank, u.village.value, u.sea.value])) texture.dispose()
    },
  }
}

// Resolve highlight glow and depth-dependent blur in one pass on faster GPUs.
export function optics(renderer: T.WebGLRenderer, scene: T.Scene, camera: T.PerspectiveCamera) {
  const rt = new T.WebGLRenderTarget(1, 1, {
    depthTexture: new T.DepthTexture(1, 1),
    type: T.HalfFloatType,
    samples: 2,
  })
  const pass = new T.Scene()
  const mat = new T.ShaderMaterial({
    vertexShader,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      frame: { value: rt.texture },
      zMap: { value: rt.depthTexture },
      pixel: { value: new T.Vector2() },
      focus: { value: 13 },
      velocity: { value: new T.Vector2() },
    },
    fragmentShader: `
 varying vec2 uv0;
 uniform sampler2D frame,zMap;
 uniform vec2 pixel;
 uniform float focus;
 uniform vec2 velocity;
 void main(){
 float z=texture2D(zMap,uv0).x;
 float d=4./(40.-39.9*z);
 vec3 col=texture2D(frame,uv0).rgb;
 float blur=min(3.,abs(d-focus)*.28);
 vec3 glow=vec3(0.);
 vec2 dir=vec2(1.,0.);
 for(int i=0;i<12;i++){
 dir=mat2(-.737,.676,-.676,-.737)*dir;
 vec2 off=dir*pixel*sqrt((float(i)+1.)/12.);
 col+=texture2D(frame,uv0+off*blur+velocity*(float(i)/11.-.5)).rgb;
 glow+=max(texture2D(frame,uv0+off*16.).rgb-.65,vec3(0.));
 }
 gl_FragColor=vec4(col/13.+glow*.016,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
 }`,
  })
  const plane = new T.Mesh(new T.PlaneGeometry(2, 2), mat)
  plane.frustumCulled = false
  pass.add(plane)
  return {
    render(vx = 0, vy = 0) {
      mat.uniforms.velocity.value.set(vx, vy)
      const size = renderer.getDrawingBufferSize(new T.Vector2())
      rt.setSize(size.x, size.y)
      mat.uniforms.pixel.value.set(1 / size.x, 1 / size.y)
      mat.uniforms.focus.value = camera.position.z
      renderer.setRenderTarget(rt)
      renderer.render(scene, camera)
      renderer.setRenderTarget(null)
      renderer.render(pass, camera)
    },
    dispose() {
      rt.dispose()
      mat.dispose()
      plane.geometry.dispose()
    },
  }
}
