/* Coordinates follow the 1672 x 941 lagoon illustration, origin at top left. */
(() => {
 const scene = document.querySelector('.scene');
 const home = document.querySelector('#home');
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const canvas = document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 const gl = canvas.getContext('webgl',{alpha:false,antialias:false,depth:false});
 if (!gl) return;
 const vertex = `
 precision highp float;
 attribute vec2 point;
 uniform vec2 size;
 uniform float t;
 varying vec2 uv;
 varying float koi;
 vec2 turn(vec2 p,float a){
   float c=cos(a),s=sin(a);
   return mat2(c,s,-s,c)*p;
 }
 float band(float a,float b,float x){return smoothstep(a,b,x);}
 void main(){
   uv=point;
   float right=step(.5,uv.x);
   vec2 p=vec2(min(uv.x,1.-uv.x)*1672.,uv.y*941.);
   p.y-=right*54.;
   float x=p.x,y=p.y;
   float phase=t*mix(1.06,.91,right)+right*2.42;
   float beat=t*mix(2.1,1.84,right)+right*1.62;
   // The lower edge follows the fins and leaves the pagodas stationary.
   float edge=540.+64.*band(40.,170.,x)-35.*band(400.,495.,x);
   koi=(1.-band(548.,663.,x))*(1.-band(edge-50.,edge+14.,y));
   vec2 pivot=vec2(280.,385.);
   vec2 body=turn(p-pivot,.031*sin(phase+.5))+pivot;
   body+=vec2(12.*sin(phase*.76)-7.,16.*sin(phase));
   float tail=1.-band(80.,270.,y);
   vec2 root=vec2(82.,235.);
   body+=tail*(turn(p-root,.077*sin(beat-.006*x))-(p-root));
   body.y+=tail*9.*sin(beat-.014*x);
   float fin=band(455.,535.,y)*(1.-band(240.,363.,x));
   body.y+=fin*10.*sin(beat*1.35+.012*x);
   body.x+=fin*7.*cos(beat*1.35);
   body.y+=band(140.,270.,y)*(1.-band(280.,360.,y))*6.*sin(beat+.02*x);
   vec2 delta=(body-p)*vec2(1.-2.*right,1.)*koi;
   delta.x*=band(0.,100.,x);
   delta.y*=band(0.,108.,uv.y*941.);
   vec2 pos=uv+delta/vec2(1672.,941.);
   gl_Position=vec4((pos-.5)*size*vec2(2.,-2.),0.,1.);
 }`;
 const fragment = `
 precision highp float;
 varying vec2 uv;
 varying float koi;
 uniform float t;
 uniform sampler2D art;
 void main(){
   vec2 q=uv;
   float x=q.x,y=q.y;
   float surface=smoothstep(.832,.98,y)*(1.-smoothstep(.13,.32,abs(x-.5)));
   float waves=sin(y*230.+t*2.3+x*14.)+.5*sin(y*380.-t*2.9+x*32.);
   q.x+=surface*.005*waves;
   q.y+=surface*.002*sin(x*47.+waves+t);
   vec3 c=texture2D(art,q).rgb;
   // Moving bands of refracted light that spread out from the surface.
   float u=(x-.5)/(.56+y)+sin(t*.64+y*2.)*.026;
   float shafts=.5+.5*sin(u*63.+sin(24.*u+t)+t*.44);
   shafts=pow(shafts,5.)+.38*pow(.5+.5*sin(151.*u+t*.92),7.);
   float falloff=(1.-smoothstep(.03,.81,y))*(1.-smoothstep(.23,.69,abs(u)));
   c+=vec3(.48,.95,.91)*falloff*(.037+.17*shafts);
   float gleam=pow(.5+.5*cos(28.*abs(x-.5)+y*4.+t*1.7),8.);
   c+=mix(vec3(1.,.63,.21),vec3(.27,.8,1.),step(.5,x))*koi*gleam*.28*c.r;
   c+=vec3(.5,1.,.94)*surface*(.5+.5*waves)*.18*c.g;
   gl_FragColor=vec4(c,1.);
 }`;
 function shader(type,source){
   const s=gl.createShader(type);
   gl.shaderSource(s,source);
   gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
   return s;
 }
 const program=gl.createProgram();
 gl.attachShader(program,shader(gl.VERTEX_SHADER,vertex));
 gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragment));
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const points=[], cols=160, rows=92;
 for(let y=0;y<rows;y++){
   for(let x=0;x<=cols;x++){
     if(!x) points.push(0,y/rows);
     points.push(x/cols,y/rows,x/cols,(y+1)/rows);
     if(x===cols) points.push(1,(y+1)/rows);
   }
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
 const at=gl.getAttribLocation(program,'point');
 gl.vertexAttribPointer(at,2,gl.FLOAT,false,0,0);
 gl.enableVertexAttribArray(at);
 const size=gl.getUniformLocation(program,'size'), time=gl.getUniformLocation(program,'t');
 let visible=false, frame=0, last=0, elapsed=0;
 function resize(){
   const w=canvas.clientWidth,h=canvas.clientHeight;
   if(!w||!h)return;
   const ratio=Math.min(devicePixelRatio,1750/w,1100/h);
   canvas.width=Math.round(w*ratio);
   canvas.height=Math.round(h*ratio);
   gl.viewport(0,0,canvas.width,canvas.height);
   const aspect=1672/941*h/w;
   gl.uniform2f(size,Math.max(1,aspect),Math.max(1,1/aspect));
   draw();
 }
 function draw(){
   gl.uniform1f(time,elapsed);
   gl.drawArrays(gl.TRIANGLE_STRIP,0,points.length/2);
 }
 function loop(now){
   if(now-last>=32){
     elapsed+=Math.min(.08,(now-last)/1000);
     last=now;
     draw();
   }
   frame=requestAnimationFrame(loop);
 }
 function sync(){
   cancelAnimationFrame(frame);
   const active=visible&&!document.hidden&&!reduced.matches&&!document.querySelector('dialog[open]');
   home.classList.toggle('still',!active);
   if(active){last=performance.now();frame=requestAnimationFrame(loop)}
 }
 const image=new Image();
 image.onload=()=>{
   gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
   for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image);
   scene.append(canvas);
   scene.classList.add('live');
   resize();
   new ResizeObserver(resize).observe(canvas);
   new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync()}).observe(home);
   new MutationObserver(sync).observe(document.querySelector('dialog'),{attributeFilter:['open']});
   document.addEventListener('visibilitychange',sync);
   reduced.addEventListener('change',sync);
   canvas.addEventListener('webglcontextlost',()=>{scene.classList.remove('live');canvas.remove();visible=false;sync()});
 };
 image.src='assets/lagoon.webp';
})();
