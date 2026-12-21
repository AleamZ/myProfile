import * as T from 'three'

const vertexShader = `
 varying vec2 coords;
 varying vec3 viewNormal;
 void main(){
   coords=uv;
   viewNormal=normalMatrix*normal;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
 }`
const fragmentShader = `
 varying vec2 coords;
 varying vec3 viewNormal;
 uniform sampler2D atlas;
 uniform float phase;
 // A derivative-based grid keeps the lines thin when zooming.
 float grid(vec2 cell){
   vec2 width=max(fwidth(cell),vec2(.0001));
   vec2 d=abs(fract(cell+.5)-.5)/width;
   vec2 line=(1.-smoothstep(vec2(.0),vec2(.9),d))*(1.-smoothstep(vec2(.15),vec2(.48),width));
   return max(line.x,line.y);
 }
 void main(){
   vec3 data=texture2D(atlas,coords).rgb;
   float facing=clamp(normalize(viewNormal).z,0.,1.);
   float edge=1.-facing;
   vec2 tiles=coords*vec2(36.,18.);
   float major=grid(tiles);
   float minor=grid(tiles*2.);
   vec2 dots=tiles*5.;
   float d=length((fract(dots+.5)-.5)/max(fwidth(dots),vec2(.0001)));
   float dotMask=(1.-smoothstep(.18,1.1,d))*smoothstep(.1,.5,facing);
   float trail=fract(phase-coords.x);
   float scan=exp(-trail*38.)+exp(-trail*610.);
   vec3 cyan=vec3(.08,.77,.98);
   vec3 mint=vec3(.16,1.,.65);
   vec3 color=vec3(.001,.006,.013)+vec3(.002,.012,.016)*facing;
   color+=cyan*(.052*major+.016*minor);
   color+=cyan*data.r*(.022+dotMask*.31);
   color+=cyan*data.g*(.66+.32*facing);
   color+=mint*data.b*(.86+.45*dotMask);
   color+=vec3(.14,.92,.92)*scan*(.048+.31*data.g+.18*dotMask*data.r);
   color+=cyan*(.22*pow(edge,3.)+.85*pow(edge,12.));
   gl_FragColor=vec4(color,1.);
   #include <colorspace_fragment>
 }`
export function wireEarth(earth: T.Group, atlas: T.Texture) {
  const phase = { value: 0.78 }
  const mesh = new T.Mesh(
    new T.SphereGeometry(1, 160, 112),
    new T.ShaderMaterial({
      uniforms: { atlas: { value: atlas }, phase },
      vertexShader,
      fragmentShader,
    }),
  )
  mesh.rotation.y = -Math.PI / 2
  earth.add(mesh)
  return (time: number) => {
    phase.value = (0.78 + time / 16) % 1
  }
}
