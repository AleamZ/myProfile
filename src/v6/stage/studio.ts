import * as T from 'three'

// pow() of a negative number is undefined even with an exponent of 2, and some GPUs return NaN.
export const square = '\nfloat sq(float x){return x*x;}\n'

// centre direction, half width, half height, softness, linear colour. Sizes are tangents of angles.
type Card = [number, number, number, number, number, number, string, number]
const cards: Card[] = [
  // Key softbox, high on the left
  [-0.72, 0.78, 0.62, 0.36, 0.25, 0.1, '#fff8ee', 6.8],
  // Strips: the long vertical highlights down each side of the helmet and the limbs
  [-1, 0.06, 0.42, 0.075, 0.95, 0.04, '#f3f8ff', 9.5],
  [1, 0.12, 0.2, 0.05, 1.05, 0.03, '#dcebff', 11],
  // Rim cards behind the subject
  [-0.78, 0.3, -0.86, 0.2, 0.75, 0.12, '#a9cbff', 7],
  [0.7, 0.42, -0.9, 0.24, 0.75, 0.12, '#b9d6ff', 8.5],
  // Overhead bank, reads as a soft gradient along the crown
  [0.05, 1, -0.22, 0.7, 0.4, 0.34, '#eaf2ff', 1.5],
  // Barely lit front flag so flat glass keeps a faint sheen
  [0.3, 0.62, 1, 0.75, 0.16, 0.12, '#dfeaff', 0.5],
  // Warm kicker from the lower right
  [0.82, -0.62, 0.5, 0.2, 0.1, 0.1, '#ffb27a', 1.9],
]
const up = new T.Vector3(0, 1, 0)

// Image-based light for the whole stage: a product-photography rig painted on one sphere.
export function studioLight(renderer: T.WebGLRenderer) {
  const normal = cards.map((c) => new T.Vector3(c[0], c[1], c[2]).normalize())
  const right = normal.map((n) => new T.Vector3().crossVectors(up, n).normalize())
  const material = new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: {
      normals: { value: normal },
      rights: { value: right },
      sizes: { value: cards.map((c) => new T.Vector3(c[3], c[4], c[5])) },
      lights: { value: cards.map((c) => new T.Color(c[6]).multiplyScalar(c[7])) },
    },
    vertexShader: `
varying vec3 ray;
void main(){ray=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader: `
varying vec3 ray;
uniform vec3 normals[${cards.length}],rights[${cards.length}],sizes[${cards.length}],lights[${cards.length}];
void main(){
  vec3 d=normalize(ray);
  // Unlit cyclorama: cool ceiling, slightly brighter horizon, almost black floor
  vec3 col=mix(vec3(.035,.04,.052),vec3(.115,.13,.17),smoothstep(-.42,.12,d.y));
  col=mix(col,vec3(.05,.058,.082),smoothstep(.1,.9,d.y));
  // The camera side stays dark; that is what gives the visor its black
  col*=mix(1.,.42,smoothstep(.55,.95,d.z));
  for(int i=0;i<${cards.length};i++){
    float facing=dot(d,normals[i]);
    if(facing<.05)continue;
    vec2 q=vec2(dot(d,rights[i]),dot(d,cross(normals[i],rights[i])))/facing;
    vec3 s=sizes[i];
    vec2 e=abs(q)-s.xy+s.z;
    float dist=length(max(e,0.))+min(max(e.x,e.y),0.)-s.z;
    float mask=1.-smoothstep(-s.z,s.z*.6,dist);
    // A diffuser is hotter in the middle
    col+=lights[i]*mask*(.62+.38*exp(-1.6*dot(q/s.xy,q/s.xy)));
  }
  gl_FragColor=vec4(col,1.);
}`,
  })
  const scene = new T.Scene()
  const dome = new T.Mesh(new T.SphereGeometry(10, 32, 16), material)
  scene.add(dome)
  const pmrem = new T.PMREMGenerator(renderer)
  const env = pmrem.fromScene(scene, 0.012)
  dome.geometry.dispose()
  material.dispose()
  pmrem.dispose()
  return env
}
