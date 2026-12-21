const startEgg=(()=>{
 const shell=$('shell'), ctx=shell.getContext('2d'), stage=shell.closest('.offspring');
 const eggs=fish.map(([key])=>{const img=new Image();img.src='assets/Egg'+key+'.png';return img});
 const sounds=['Crack','Hatch'].map(name=>new Audio('assets/Egg_'+name+'.mp3'));
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 // Same seam and staggered branches as AquascapeCustomizationHud.RewardFeedback.
 const seam=[[-8,76],[10,44],[-11,24],[14,3],[-6,-14],[6,-35],[-17,-65],[-33,29],[-49,12],[35,12],[50,-4],[-32,-24],[-42,-46],[29,-42]];
 const from=[0,1,2,3,4,5,2,7,3,9,4,11,5];
 const delay=[0,.11,.29,.39,.62,.77,.24,.36,.51,.63,.58,.72,.86];
 const clamp=x=>Math.min(1,Math.max(0,x));
 function smooth(x){x=clamp(x);return x*x*(3-2*x)}
 const pulse=(t,c,r)=>1-smooth(Math.abs(t-c)/r);
 const open=2.52;
 let frame,animation;
 function sound(i){
   if($('music').paused)return;
   const s=sounds[i];s.volume=.42;s.currentTime=0;s.play().catch(()=>{});
 }
 function glint(x,y,r,color){
   if(r<.1)return;
   ctx.save();ctx.translate(x,y);
   const g=ctx.createRadialGradient(0,0,0,0,0,r);
   g.addColorStop(0,'white');g.addColorStop(.26,color+'bb');g.addColorStop(1,color+'00');
   ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2);
   ctx.fillStyle='#fffef1';ctx.beginPath();
   for(let i=0;i<4;i++){
     ctx.lineTo(0,-r);ctx.quadraticCurveTo(.025*r,-.04*r,.12*r,-.09*r);
     ctx.rotate(Math.PI/2);
   }
   ctx.fill();ctx.restore();
 }
 function paint(t,k){
   const color=fish[k][3],egg=eggs[k];
   ctx.setTransform(2.4,0,0,2.4,480,400);
   ctx.clearRect(-200,-167,400,334);
   if(t<open){
     const charge=smooth((t-1.78)/.63);
     const rock=4*pulse(t,.28,.28)+5*pulse(t,.7,.24)+2*pulse(t,1.18,.22)+2.6*pulse(t,1.56,.24);
     ctx.save();
     ctx.rotate(-Math.sin(t*24)*rock*Math.PI/180);
     ctx.scale(1+.07*charge,1+.07*charge);
     ctx.globalAlpha=1-smooth((t-open+.15)/.15);
     ctx.shadowColor=color;ctx.shadowBlur=18+charge*28;
     if(egg.naturalWidth)ctx.drawImage(egg,-107,-107,214,214);
     ctx.shadowBlur=0;
     ctx.lineCap='round';
     from.forEach((j,i)=>{
       const growth=clamp((t-.82-delay[i])/.12);
       if(!growth)return;
       const [x,y]=seam[j],[endX,endY]=seam[i+1];
       const light=smooth((t-1.78-delay[i]*.36)/.28);
       ctx.beginPath();ctx.moveTo(x,-y);ctx.lineTo(x+(endX-x)*growth,-y-(endY-y)*growth);
       ctx.lineWidth=i<6?3.5:2.1;ctx.strokeStyle='#371e18cd';ctx.stroke();
       if(light){
         ctx.save();ctx.globalAlpha*=light;ctx.shadowColor=color;ctx.shadowBlur=23;
         ctx.strokeStyle=color;ctx.lineWidth*=1.4+charge;ctx.stroke();
         ctx.strokeStyle='white';ctx.lineWidth*=.58;ctx.stroke();ctx.restore();
       }
     });
     for(let i=0;i<3;i++)glint(seam[i+2][0],-seam[i+2][1],pulse(t,2.14+.11*i,.21)*38,color);
     ctx.restore();
   }
   glint(0,0,135*pulse(t,open-.035,.21),color);
   for(let i=0;i<10;i++){
     const u=clamp((t-open+.07-.043*(i%4))/.61), reach=1-(1-u)**2;
     glint(Math.cos(i*2.4)*(126+23*(i%4))*reach,-Math.sin(i*2.4)*79*reach-24*u,(10+i%3*4)*Math.sin(u*Math.PI),i%2?color:'#81ffec');
   }
 }
 function clear(){
   cancelAnimationFrame(frame);
   animation?.cancel();
   shell.hidden=true;
   stage.classList.remove('incubating');
   $('hatch').disabled=false;
   cancelEgg=null;
 }
 return mask=>{
   const parts=expression(mask),k=parts[1];
   const preview=new Image();preview.src=offspringArt(parts);
   if(reduced.matches||!ctx){showChild(mask,true);return}
   const rect=$('nursery').getBoundingClientRect();
   if(rect.top<78||rect.bottom>innerHeight-90) $('nursery').scrollIntoView({block:'center',behavior:'instant'});
   const old=$('hatchResult').textContent;
   cancelEgg=()=>{clear();$('hatchResult').textContent=old;sounds.forEach(s=>s.pause())};
   $('hatch').disabled=true;
   stage.classList.add('incubating');
   stage.dataset.message=(copy?.shake??tr('Cá con sắp chào đời…','Your fish is about to hatch…'));
   $('hatchResult').textContent=(copy?.shake??tr('Trứng đang rung nhẹ…','The egg is shaking…'));
   shell.hidden=false;
   let cracked=false,opened=false,lit=false,start=performance.now();
   function tick(now){
     const t=(now-start)/1000;
     if(t>=.82&&!cracked){
       cracked=true;if(t<open)sound(0);$('hatchResult').textContent=(copy?.crack??tr('Vỏ trứng bắt đầu nứt…','The shell is cracking…'));
     }
     if(t>=1.78&&!lit){
       lit=true;$('hatchResult').textContent=(copy?.light??tr('Ánh sáng xuyên qua vỏ trứng…','Light shines through the shell…'));
     }
     if(t>=open&&!opened){
       opened=true;sound(1);showChild(mask,true);
       stage.classList.remove('incubating');
       animation=$('swimmer').animate([{opacity:0,transform:'scale(.58)'},{opacity:1,transform:'scale(1.05)',offset:.74},{opacity:1,transform:'scale(1)'}],{duration:580,easing:'ease-out'});
     }
     paint(t,k);
     if(t>=open+1){clear();return}
     frame=requestAnimationFrame(tick);
   }
   tick(start);
 };
})();
