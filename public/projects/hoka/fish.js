function animateFish(portrait,getElement){

 const pool = portrait.parentElement;
 const canvas = document.createElement('canvas');
 canvas.setAttribute('aria-hidden','true');
 const ctx = canvas.getContext('2d');
 if (!ctx) return;
 pool.append(canvas);
 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 const palette = ['#ffcd55','#a8f459','#6feaff','#ff692b','#edac65'];
 const speed = [1.12,.86,1.35,1.23,.65];
 const tau = 2*Math.PI;
 const particles = Array.from({length:44},(_,i)=>({
   seed:i*.618034%1, orbit:i*.414214%1, size:1+(i*7%11)*.37
 }));
 const {sin,cos,PI} = Math;
 let visible=false, frame, last=0, clock=0;
 function resize(){
   const ratio=Math.min(2,devicePixelRatio);
   canvas.width=Math.round(pool.clientWidth*ratio);
   canvas.height=Math.round(pool.clientHeight*ratio);
   ctx.setTransform(canvas.width/600,0,0,canvas.height/500,0,0);
   sync();
 }
 function swim(t,k){
   const beat=t*speed[k], h=512*portrait.naturalHeight/portrait.naturalWidth;
   const surge=k===3 ? 20*Math.pow(.5+.5*sin(beat*2),6) : 0;
   ctx.save();
   ctx.translate(292+12*sin(beat)+surge,250+14*sin(beat*1.4));
   ctx.rotate(.041*cos(beat*1.4));
   ctx.scale(-1,1);
   // Head and gill plate move together. The narrow tail joint drives the fan.
   const phase=beat*3.55;
   function spine(u){
     const tail=Math.max(0,(u-.55)/.45);
     return {x:512*(u-.5)-tail*tail*(12+11*sin(phase)),
       y:tail*tail*17*sin(phase-2*tail),
       height:h*(1+.046*tail*cos(phase-2*tail))};
   }
   for(let start=0;start<512;){
     const end=start===0?272:start+4;
     const a=spine(start/512),b=spine(end/512);
     ctx.save();
     ctx.transform((b.x-a.x)/(end-start),(b.y-a.y)/(end-start),0,a.height/h,a.x,a.y-a.height/2);
     ctx.drawImage(portrait,start*portrait.naturalWidth/512,0,(end-start)*portrait.naturalWidth/512,portrait.naturalHeight,0,0,end-start+.5,h);
     ctx.restore();
     start=end;
   }
   ctx.restore();
 }
 function particle(k,p,t){
   const a=p.seed*tau+t*(.35+p.orbit*.33);
   const r=p.size,depth=sin(a);
   let x=300+cos(a)*(183+87*p.orbit), y=250+depth*(120+74*p.orbit);
   const life=(p.seed+t*(.12+p.orbit*.13))%1;
   if(k===2||k===3){
     x=62+470*p.orbit+18*sin(a*3+life*6);
     y=425-life*340;
   }
   ctx.save();
   ctx.translate(x,y);
   ctx.globalAlpha=(k===2||k===3)?sin(life*PI):.5+.45*sin(t*2+p.seed*37);
   ctx.fillStyle=ctx.strokeStyle=palette[k];
   ctx.beginPath();
   if(k===0){
     ctx.rotate(a*.5);
     ctx.fillStyle='#fff2aa';
     ctx.shadowBlur=9;ctx.shadowColor=palette[k];
     for(let i=0;i<4;i++){
       ctx.lineTo(0,-r*2.6);ctx.lineTo(r*.36,-r*.36);ctx.rotate(PI/2);
     }
     ctx.fill();
   }else if(k===1){
     ctx.rotate(a+sin(t+p.seed*9));
     ctx.moveTo(-2*r,0);ctx.quadraticCurveTo(0,-2*r,2*r,0);
     ctx.quadraticCurveTo(0,2*r,-2*r,0);ctx.fill();
     ctx.strokeStyle='#efffab';ctx.lineTo(r,0);ctx.stroke();
   }else if(k===2){
     ctx.arc(0,0,r*1.55,0,tau);ctx.stroke();
     ctx.beginPath();ctx.arc(-r*.42,-r*.54,r*.38,0,tau);ctx.fillStyle='#fff';ctx.fill();
   }else if(k===3){
     ctx.rotate(.35*sin(a*8));
     ctx.shadowBlur=10;ctx.shadowColor='#ff3804';
     ctx.moveTo(0,-r*3);ctx.quadraticCurveTo(r*2,r,0,r);
     ctx.quadraticCurveTo(-r*1.45,0,0,-r*3);ctx.fill();
     ctx.fillStyle='#ffe783';ctx.fillRect(-r*.3,-r,r*.6,r*1.4);
   }else{
     ctx.rotate(a*2);
     for(let i=0;i<6;i++)ctx.lineTo(1.85*r*cos(i*PI/3),1.55*r*sin(i*PI/3));
     ctx.closePath();ctx.fillStyle='#87523a';ctx.fill();ctx.stroke();
     ctx.beginPath();ctx.moveTo(-r,0);ctx.lineTo(0,-r);ctx.lineTo(r,0);ctx.fillStyle='#f5c88c';ctx.fill();
   }
   ctx.restore();
 }
 function draw(t){
   const k=getElement();
   ctx.clearRect(0,0,600,500);
   ctx.save();
   ctx.lineWidth=1.6;
   ctx.shadowBlur=10;ctx.shadowColor=palette[k];
   for(let i=0;i<3;i++){
     const a=t*speed[k]+i*tau/3;
     ctx.strokeStyle=palette[k];ctx.globalAlpha=.42;
     ctx.beginPath();
     if(k===4){
       for(let j=0;j<6;j++)ctx.lineTo(300+218*cos(j*PI/3+a*.12),250+218*sin(j*PI/3+a*.12));
       ctx.closePath();
     }else{
       ctx.ellipse(300,250,257,135+i*14,(i-1)*.28,a,a+1.25);
     }
     ctx.stroke();
   }
   ctx.restore();
   particles.forEach((p,i)=>{if(i%4)particle(k,p,t)});
   swim(t,k);
   particles.forEach((p,i)=>{if(!(i%4))particle(k,p,t)});
 }
 function loop(now){
   if(now-last>=32){
     clock+=Math.min(.075,(now-last)/1000);
     last=now;draw(clock);
   }
   frame=requestAnimationFrame(loop);
 }
 function sync(){
   cancelAnimationFrame(frame);
   const ready=portrait.complete&&portrait.naturalWidth&&!reduced.matches;
   pool.classList.toggle('swimming',!!ready);
   if(ready&&visible&&!document.hidden&&!document.querySelector('dialog[open]')){
     last=performance.now();draw(clock);frame=requestAnimationFrame(loop);
   }
 }
 portrait.addEventListener('load',sync);
 portrait.addEventListener('error',sync);
 new MutationObserver(sync).observe(portrait,{attributeFilter:['src']});
 new MutationObserver(sync).observe(document.querySelector('dialog'),{attributeFilter:['open']});
 new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(pool);
 new ResizeObserver(resize).observe(pool);
 reduced.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 resize();
}
animateFish(document.querySelector('#portrait'),()=>element);
animateFish(document.querySelector('#child'),()=>Number(document.querySelector('#child').dataset.element));
