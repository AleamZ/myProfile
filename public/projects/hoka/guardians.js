(() => {
 const pool=$('idol').parentElement;
 const colors=['#ffb549','#ff9ace','#8cffe1','#ff6033','#ffe05a'];
 const back=document.createElement('canvas'),front=document.createElement('canvas');
 pool.prepend(back);pool.append(front);
 const layers=[back,front].map(canvas=>{
   canvas.setAttribute('aria-hidden','true');
   return canvas.getContext('2d');
 });
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const {sin,cos,PI}=Math, tau=2*PI;
 let clock=0,last=0,frame,visible=false;
 function resize(){
   const size=Math.min(1000,Math.ceil(back.clientWidth*devicePixelRatio));
   for(const c of layers){
     c.canvas.width=c.canvas.height=size;
     c.setTransform(size/600,0,0,size/600,size/2,size/2);
   }
   sync();
 }
 function sparkle(c,r){
   c.beginPath();
   for(let i=0;i<4;i++){
     c.lineTo(0,-r);c.lineTo(r*.17,-r*.17);c.rotate(PI/2);
   }
   c.closePath();c.fill();
 }
 function emblem(c,r){
   c.beginPath();
   switch(statue){
     case 0: // golden cloud curls
       c.lineWidth=1.6;
       c.moveTo(-2*r,r*.4);c.bezierCurveTo(-r,r*.6,-r,-r,r*.1,-r);
       c.bezierCurveTo(r*1.4,-r,r*.9,r*.8,0,0);c.stroke();
       c.scale(.55,.55);sparkle(c,r);break;
     case 1: // silk petals
       c.moveTo(0,-r);c.bezierCurveTo(-r,0,-r*.4,r,0,r);
       c.bezierCurveTo(r*.9,r,r*.6,-r*.4,0,-r);c.fill();
       c.fillStyle='#fff5e7';c.scale(.4,.6);sparkle(c,r);break;
     case 2: // floating jade pearls
       c.arc(0,0,r*.75,0,tau);c.stroke();c.globalAlpha*=.55;c.fill();
       c.fillStyle='white';c.beginPath();c.arc(-r*.24,-r*.23,r*.25,0,tau);c.fill();break;
     case 3: // flame tongues
       c.moveTo(0,r);c.bezierCurveTo(-r*1.4,0,r*.1,-r,0,-r*2);
       c.bezierCurveTo(r*.5,-r,r,r,0,r);c.fill();
       c.fillStyle='#fff6a4';c.scale(.36,.8);sparkle(c,r);break;
     case 4: // pierced coins
       c.arc(0,0,r,0,tau);c.rect(-r*.31,-r*.31,r*.62,r*.62);
       c.fill('evenodd');c.strokeStyle='#ffac26';c.stroke();
       c.beginPath();c.arc(0,0,r*.77,PI,1.65*PI);c.strokeStyle='#fff8bf';c.stroke();
   }
 }
 function draw(t){
   const [b,f]=layers,color=colors[statue];
   for(const c of layers){c.clearRect(-300,-300,600,600);c.strokeStyle=c.fillStyle=color}
   b.save();
   const glow=b.createRadialGradient(0,-20,50,0,-20,218+level*15);
   glow.addColorStop(0,color+'75');glow.addColorStop(.64,color+'36');glow.addColorStop(1,color+'00');
   b.fillStyle=glow;b.fillRect(-300,-300,600,600);
   b.restore();
   if(level>=2){
     b.save();b.shadowBlur=14;b.shadowColor=color;
     b.rotate(t*.1);
     const count=[8,12,6,9,16][statue];
     for(let i=0;i<count;i++){
       b.rotate(tau/count);
       b.beginPath();b.globalAlpha=.47;
       const d=level*9+192+5*sin(t*2+i);
       if(statue===1||statue===2){
         b.moveTo(0,-155);b.quadraticCurveTo(-66,-204,0,-d);b.quadraticCurveTo(66,-204,0,-155);
       }else{
         b.arc(0,0,d,-2.1,-2.1+tau/count*.82);
       }
       b.stroke();
       if(level===4){b.save();b.translate(0,-d);b.globalAlpha=.93;sparkle(b,6+4*sin(i+t*1.7));b.restore()}
     }
     b.restore();
   }
   if(level===4){
     b.save();b.rotate(-t*.09);
     for(let i=0;i<48;i++){
       b.rotate(tau/48);
       const rays=b.createLinearGradient(0,-155,0,-279);
       rays.addColorStop(0,color+'94');rays.addColorStop(1,color+'00');
       b.globalAlpha=.48+.37*sin(t*1.8+i*2);b.fillStyle=rays;
       b.beginPath();b.moveTo(-3,-140);b.lineTo(-10,-279);b.lineTo(9,-279);b.lineTo(3,-140);b.fill();
     }
     b.restore();
   }
   if(level>=3){
     for(let j=0;j<2;j++){
       for(let i=0;i<75;i++){
         const angle=t*(statue===3?1.18:.73)+j*PI-i*.033;
         const c=sin(angle)>0?f:b;
         c.save();c.globalAlpha=(1-i/75)*.76;c.lineWidth=3-i*.034;
         c.shadowColor=color;c.shadowBlur=8;c.beginPath();
         c.ellipse(0,100,224,69,j?.19:-.19,angle-.04,angle);c.stroke();
         if(i===0){c.translate(0,100);c.rotate(j?.19:-.19);c.translate(224*cos(angle),69*sin(angle));c.fillStyle='#fff';sparkle(c,9)}
         c.restore();
       }
     }
   }
   for(let i=0;i<level*8;i++){
     const a=i*2.4+t*.24,r=176+56*(i*.618%1);
     const life=(i*.382+t*[.12,.13,.085,.23,.16][statue])%1;
     let x=r*cos(a),y=r*sin(a);
     if(statue!==0){
       x=(i%2?1:-1)*(154+79*(i*.317%1))+17*sin(6*life+i);
       y=(life-.5)*487*(statue===1||statue===4?1:-1);
     }
     const c=i%3?b:f;
     c.save();c.translate(x,y);c.globalAlpha=sin(life*PI)*.92;
     c.rotate(statue===3?.25*sin(a):a+life*4);
     if(statue===4)c.scale(.34+.66*Math.abs(cos(life*9)),1);
     c.shadowBlur=level*3;c.shadowColor=color;
     emblem(c,3+level*.9+i%4);c.restore();
   }
 }
 function run(now){
   if(now-last>=33){clock+=Math.min(.08,(now-last)/1000);last=now;draw(clock)}
   frame=requestAnimationFrame(run);
 }
 function sync(){
   cancelAnimationFrame(frame);
   pool.style.setProperty('--aura',colors[statue]);
   if(!visible||document.hidden||document.querySelector('dialog[open]'))return;
   draw(clock);
   if(!reduce.matches){last=performance.now();frame=requestAnimationFrame(run)}
 }
 new MutationObserver(sync).observe($('idol'),{attributes:true,attributeFilter:['src']});
 new MutationObserver(sync).observe(document.querySelector('dialog'),{attributeFilter:['open']});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(pool);
 new ResizeObserver(resize).observe(pool);
 reduce.addEventListener('change',sync);document.addEventListener('visibilitychange',sync);
 resize();
})();
