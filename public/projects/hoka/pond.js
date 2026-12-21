let relation=0,chosen=0,cross=0,place=0;
const links=[[2,3,1,4,0],[1,4,3,0,2]];
function wheel(){
 choices('relations',[[copy?.generate??tr('Tương sinh','Generation')],[copy?.counter??tr('Tương khắc','Counter')]],relation,i=>{relation=i;wheel()});
 const map=links[relation],target=map[chosen],counter=links[1].indexOf(chosen);
 const name=elementName;
 const point=i=>{
   const a=[0,2,1,3,4][i]*Math.PI*.4-Math.PI/2;
   return [200+154*Math.cos(a),200+154*Math.sin(a)];
 };
 const root=$('wheel');
 const svg=root.querySelector('svg');
 svg.replaceChildren();
 fish.forEach((f,i)=>{
   const [x,y]=point(i),[xx,yy]=point(map[i]);
   const angle=Math.atan2(yy-y,xx-x)*180/Math.PI;
   const end=Math.hypot(xx-x,yy-y)-48;
   const path=document.createElementNS('http://www.w3.org/2000/svg','path');
   path.setAttribute('d','M48 0H'+end+'m-10 -6l10 6 -10 6');
   path.setAttribute('transform','translate('+x+' '+y+') rotate('+angle+')');
   path.setAttribute('stroke',i===chosen?(relation?'#ff9969':'#7affdd'):'#709ca4');
   path.setAttribute('stroke-width',i===chosen?4:1.6);
   path.setAttribute('opacity',i===chosen?1:.56);
   svg.append(path);
   let b=root.children[i+1];
   if(!b){
     b=document.createElement('button');
     b.style.left=x/4+'%';b.style.top=y/4+'%';
     b.onclick=()=>{chosen=i;wheel()};
     root.append(b);
   }
   b.innerHTML='<img alt="" src="'+art('Seal'+f[0])+'">'+name(i);
   b.setAttribute('aria-pressed',chosen===i);
   b.classList.toggle('destination',i===target);
 });
 if(copy){
   $('pair').textContent=name(chosen)+' → '+name(target);
   $('bonus').textContent=relation?copy.strong:copy.combo;
   $('weakness').textContent=relation?name(chosen)+' → '+name(counter)+' · '+copy.weak:'';
   return;
 }
 $('pair').textContent=name(chosen)+(relation?tr(' khắc ',' counters '):tr(' sinh ',' feeds '))+name(target);
 $('bonus').textContent=relation?
 tr('Chiêu '+name(chosen)+' đánh vào thân '+name(target)+' được nhân 1,15 sát thương.','A '+name(chosen)+' skill against a '+name(target)+' body deals 1.15× damage.'):
 tr('Đánh chiêu '+name(chosen)+' rồi nối ngay chiêu '+name(target)+'. Chiêu thứ hai được cộng 10% Công.','Follow a '+name(chosen)+' skill with a '+name(target)+' skill to gain 10% attack on the second skill.');
 $('weakness').textContent=relation?tr('Nếu thân địch là '+name(counter)+', chiêu '+name(chosen)+' chỉ gây 90% sát thương.','Against a '+name(counter)+' body, '+name(chosen)+' skills deal 90% damage.'):tr('Thứ tự ra chiêu quyết định hiệu ứng. Hãy xem hệ của từng lá khi xếp bài.','Order matters. Check the element of each card as you plan your turn.');
}
var cancelEgg;
let father=0,mother=3,partner=2,eggCount=0;
cross=3;
const partNames=()=>copy?.parts??tr(['Đầu','Thân','Vây','Đuôi'],['Head','Body','Fins','Tail']);
const elementName=k=>copy?.elements[k]??fish[k][1+en];
const pureGenes=k=>fish.map((_,i)=>i===k?100:0);
const inheritGenes=(a,b)=>a.map((v,i)=>(v+b[i])/2);
const genes=()=>inheritGenes(pureGenes(father),pureGenes(mother));
// Four bits, from head to tail. A zero expresses the father's element.
const expression=mask=>[8,4,2,1].map(bit=>mask&bit?mother:father);
function offspringArt(parts){
 const [head,body,fins,tail]=parts.map(i=>fish[i][0]);
 if(head===body && fins===tail)return art('Divine'+body+(body===tail?'':tail));
 return art('genes/'+head+body+fins+tail);
}
function bar(root,shares){
 root.replaceChildren();
 shares.forEach((value,i)=>{
   if(!value)return;
   const segment=document.createElement('span');
   segment.style.flex=value;
   segment.style.setProperty('--element',fish[i][3]);
   segment.textContent=elementName(i)+' '+value+'%';
   root.append(segment);
 });
}
function generation(){
 choices('partner',fish.map((f,k)=>[elementName(k),'Seal'+f[0]]),partner,i=>{partner=i;generation()});
 const shares=inheritGenes(genes(),pureGenes(partner));
 bar($('nextGenes'),shares);
 const source=genes().map((v,i)=>v?elementName(i)+' '+v/2+'%':'').filter(Boolean).join(' + ');
 $('example').textContent=copy?copy.offspring+' · '+source+' / '+copy.partner+' · 50% '+elementName(partner):tr('Cá con truyền '+source+'. Cá thuần ghép cùng truyền thêm 50% '+elementName(partner)+'. Mỗi tỷ lệ trên cũng là cơ hội hệ đó xuất hiện ở từng bộ phận.',
 'The offspring contributes '+source+'. The pure partner adds 50% '+elementName(partner)+'. Each share is also the chance of showing that element in each part.');
}
function showChild(mask,rolled=false){
 if(!rolled) cancelEgg?.();
 cross=mask;
 const parts=expression(mask), pure=father===mother;
 const names=parts.map(elementName);
 const child=$('child');
 child.alt=(copy?copy.offspring+' · LV4 · ':tr('Cá con cấp 4 · ','Level 4 offspring · '))+names.join(' / ');
 child.dataset.element=parts[1];
 child.src=offspringArt(parts);
 child.parentElement.style.setProperty('--glow',fish[parts[1]][3]);
 if(copy){
   const caption=rolled?copy.egg+' '+eggCount:copy.preview;
   $('hatchResult').textContent=caption+' · LV4'+(pure?'':' · '+copy.pattern+' '+(mask+1)+'/16');
   $('breedName').textContent=pure?copy.pure+' · '+names[0]:copy.hybrid;
 }else{
 const caption=rolled?tr('Trứng '+eggCount,'Egg '+eggCount):tr('Xem trước','Preview');
 $('hatchResult').textContent=caption+' · '+tr('Ngoại hình cấp 4','Level 4 appearance')+(pure?'':' · '+(copy?copy.pattern+' ':tr('Kiểu ','Pattern '))+(mask+1)+'/16');
 $('breedName').textContent=pure?tr('Cá '+names[0]+' thuần chủng','Pure '+names[0]+' fish'):
 (parts.every(k=>k===parts[0])?tr('Giống cá '+names[0]+', vẫn là cá lai','Looks like '+names[0]+', still a hybrid'):tr('Bốn chiêu của cá lai','Four inherited skills'));
 }
 $('inherit').replaceChildren();
 partNames().forEach((part,i)=>{
   const n=parts[i]*4+i,b=document.createElement('button');
   b.innerHTML='<img alt="" src="'+art(skills[n][0])+'"><span>'+part+' · '+names[i]+'<br><b>'+moveName(n)+'</b></span>';
   if(!pure){
     const hidden=parts[i]===father?mother:father;
     const note=document.createElement('small');
     note.textContent=(copy?copy.hidden+' · ':tr('Gen ẩn · ','Hidden · '))+elementName(hidden)+' 50%';
     b.querySelector('span').append(note);
   }
   b.onclick=()=>openSkill(n);
   $('inherit').append(b);
 });
 [...$('variants').children].forEach((b,i)=>b.setAttribute('aria-pressed',i===mask));
}
function resetFamily(){
 eggCount=0;
 cross=father===mother?0:3;
 breed();
}
function breed(){
 const parents=fish.map((f,k)=>[elementName(k),'Divine'+f[0]]);
 choices('father',parents,father,k=>{father=k;resetFamily()});
 choices('mother',parents,mother,k=>{mother=k;resetFamily()});
 const pure=father===mother;
 const a=elementName(father),b=elementName(mother);
 $('possibilities').textContent=copy?(pure?copy.one:copy.many):pure?tr('Cùng hệ · 1 kiểu ngoại hình','Same element · 1 appearance'):tr('Một cặp bố mẹ · 16 kiểu ngoại hình','One pair · 16 possible appearances');
 $('odds').textContent=copy?(pure?copy.same:copy.odds):pure?tr('Bố mẹ đều thuần '+a+' nên cả bốn bộ phận đều biểu hiện hệ '+a+'. Chọn bố mẹ khác hệ để xem các kiểu lai.','Both parents are pure '+a+', so all four parts show '+a+'. Choose different elements to explore hybrids.'):
 tr('Đầu, thân, vây và đuôi được chọn riêng. Mỗi phần có 50% cơ hội hiện hệ '+a+' và 50% hiện hệ '+b+'. Mỗi tổ hợp có xác suất 6,25%. Lần nở sau có thể trùng lần trước.',
 'Head, body, fins and tail are rolled independently. Each has a 50% chance of showing '+a+' and 50% of showing '+b+'. Each combination has a 6.25% chance. Eggs can repeat a result.');
 bar($('geneBar'),genes());
 $('catalog').hidden=pure;
 $('variants').replaceChildren();
 if(!pure)for(let i=0;i<16;i++){
   const parts=expression(i);
   const button=document.createElement('button');
   const title=parts.map((k,j)=>partNames()[j]+' · '+elementName(k)).join(', ');
   button.title=title;
   button.setAttribute('aria-label',(copy?copy.pattern+' ':tr('Kiểu ','Pattern '))+(i+1)+', '+title);
   button.innerHTML='<img loading="lazy" alt="" src="'+offspringArt(parts)+'"><span>'+(i+1)+'</span>';
   button.onclick=()=>{
     showChild(i);
     const panel=$('child').closest('.offspring');
     if(panel.getBoundingClientRect().top<82)panel.scrollIntoView({block:'start'});
   };
   $('variants').append(button);
 }
 $('hiddenGenes').textContent=copy?(pure?copy.newGene:copy.latent):pure?tr('Cặp cá này chỉ truyền gen '+a+'. Nếu ghép cá con với cá thuần khác hệ, đời sau sẽ nhận thêm hệ mới.','These parents pass on only '+a+'. A new pure partner can introduce a different element.'):
 tr('Dù cả bốn phần đều hiện hệ '+a+', mỗi phần vẫn mang 50% gen '+b+'. Gen ẩn có thể xuất hiện ở đời sau. Thử đổi ngoại hình phía trên, bạn sẽ thấy tỷ lệ gen truyền đi vẫn giữ nguyên.',
 'Even if all four parts show '+a+', each still carries 50% '+b+'. Hidden genes can reappear in the next generation. Switching the appearance above leaves the inherited shares unchanged.');
 showChild(cross);
 generation();
}
$('hatch').onclick=()=>{
 eggCount++;
 let mask=0;
 for(let i=0;i<4;i++)mask=mask*2+Number(father!==mother && Math.random()<.5);
 startEgg(mask);
};
const places=[
 ['10_trang_tri','Bố trí hồ','Layout','Mở Trang trí để chọn nền hồ và đặt vật phẩm. Dùng Hoàn tác để thử một cách xếp khác trước khi nhấn Xong.','Open Decor to choose a backdrop and place items. Use Undo to experiment before tapping Done.'],
 ['03_shop_decor','Vật phẩm','Items','Tìm đồ trang trí trong Cửa hàng. Phối cây thấp ở phía trước và các cụm đá ở hai bên để tạo chiều sâu.','Browse the shop for decorations. Place short plants in front and rocks on either side to create depth.'],
 ['10_xay_dung','Công trình','Buildings','Dành chỗ cho Đài ấp và Động Linh Thạch. Chọn thêm một tượng thần làm điểm nhấn cho hồ.','Leave space for the hatchery and Crystal Cave. Add a guardian as a focal point.'],
 ['00_ho','Toàn cảnh','Pond view','Trở về hồ để ngắm đàn cá bơi giữa các công trình.','Return to the pond to see your fish swim among the buildings.']
];
function decorate(){
 choices('places',places.map((p,i)=>[copy?.modes[6+i]??p[1+en]]),place,i=>{place=i;decorate()});
 const info=places[place],key=info[0];
 $('place').src=screenshot(key);
 $('place').alt=copy?.modes[6+place]??info[1+en];$('design').textContent=copy?.stories[6+place]??info[3+en];
 $('enlarge').onclick=()=>show($('place').alt,key);
}
function renderPond(){wheel();breed();decorate()}
renderPond();
$('cave').onclick=()=>show(copy?.labels[20]??tr('Động Linh Thạch','Crystal Cave'),'06_laitao');
