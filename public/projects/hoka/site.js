'use strict';
const $ = id => document.getElementById(id);
const fish = [
 ['Kim','Kim','Metal','#ffd35f','Đánh dấu đối thủ bằng Kim Nhãn, rồi tung Đoạn Kim để kết liễu.','Mark a foe with Golden Eye, then finish it with Steel Strike.'],
 ['Moc','Mộc','Wood','#98f966','Hồi máu cho đồng đội và dùng Phong Diệp để tăng sức tấn công.','Heal allies and use Leaf Gust to boost their attack.'],
 ['Thuy','Thủy','Water','#4fbaff','Tăng tốc với Dòng Xiết hoặc dùng Ảnh Lưu để làm chậm đối thủ.','Speed up with Riptide or slow your opponent with Shadow Current.'],
 ['Hoa','Hỏa','Fire','#ff6539','Gieo Hỏa Chủng để thiêu đốt đối thủ, rồi lan lửa bằng Phượng Vũ.','Ignite an enemy with Ember Seed and spread the flames with Phoenix Dance.'],
 ['Tho','Thổ','Earth','#ff984c','Thu hút đòn đánh bằng Thạch Giáp và che chắn cho đàn cá bằng Bích Lũy.','Draw attacks with Stone Armor and shield the school with Rampart.']
];
const moves = ['Golden Eye','Energy Steal','Twin Moons','Steel Strike','Healing Dew','Lifeblood','Leaf Gust','Lotus Dance','Blue Flash','Riptide','Shadow Current','Triple Tide','Ember Seed','Energy Burn','Phoenix Dance','Crimson Fury','Mountain Guard','Stone Armor','Rampart','Earthquake'];
const modes = [
 ['00_ho','Nuôi cá','Raise fish','Ngắm đàn cá Ngũ Hành bơi trong Suối Ngọc. Chạm vào từng con để xem hồ sơ và theo dõi quá trình lớn lên.','Watch your elemental fish swim through the Jade Spring. Tap a fish to see its profile and follow its growth.'],
 ['13_thuong_ho','Chăm hồ','Pond care','Khi thấy bát thức ăn trên đầu cá, hãy cho cá ăn. Lọc nước để giữ hồ sạch và nhận thưởng chăm hồ.','Feed your fish when a bowl appears above them. Filter the water to keep the pond clean and collect care rewards.','pond-care'],
 ['10_trang_tri','Trang trí hồ','Pond design','Chọn nền hồ, xếp đá và trồng rong ở hai bên. Đặt Đài ấp cạnh Động Linh Thạch và chừa khoảng trống cho đàn cá bơi.','Choose a backdrop and line the sides with rocks and aquatic plants. Place the hatchery near Crystal Cave and leave room for your fish to swim.','pond-decor'],
 ['06_daisen','Ấp trứng','Hatch eggs','Đặt trứng lên Đài ấp. Khi trứng nở, hãy đặt tên cho thành viên mới của đàn.','Place an egg in the hatchery. Once it hatches, name the newest member of your school.'],
 ['12_gen','Lai tạo','Breed fish','Đầu, thân, vây và đuôi đều nhận gen từ cá bố và cá mẹ. Cá lai có thể kết hợp chiêu thức của nhiều hệ.','The head, body, fins and tail inherit genes from both parents. Hybrids can combine skills from different elements.'],
 ['20_tran_doi_chon_bai','Đi ải','Battle','Hạ trùm đầu tiên trong đấu đơn để mở đấu đội. Xếp ba cá vào đội hình và chọn bài theo thứ tự ra đòn.','Beat the first solo boss to unlock team battles. Position three fish and plan your cards in turn order.','gameplay']
];
const cast = [['TonNgoKhong','Tôn Ngộ Không','Monkey King'],['TienNu','Tiên Nữ','Celestial Maiden'],['TienOng','Tiên Ông','Immortal Sage'],['NaTra','Na Tra','Nezha'],['ThanTai','Thần Tài','God of Wealth']];
let en = Number(locale!=='vi'), element = 0, mode = 0, statue = 0, level = 4;
const tr = (vi, english) => en ? english : vi;
const art = name => 'assets/' + name + '.webp';
const moveName=i=>copy?.moves[i]??tr(skills[i][1],moves[i]);
const modeName=m=>copy?.modes[modes.indexOf(m)]??m[1+en];
const labels = [...document.querySelectorAll('[data-en]')].map(node => [node,node.textContent]);
function choices(id,items,current,select) {
 const group = $(id);
 items.forEach(([name,image],i) => {
   let button = group.children[i];
   if (!button) {
     button = document.createElement('button');
     button.onclick = () => select(i);
     group.append(button);
   }
   button.setAttribute('aria-pressed',i === current);
   button.title = name;
   button.textContent = id === 'cast' ? '' : name;
   if (image) {
     const img = new Image();
     img.alt = id === 'cast' ? name : '';
     img.src = art(image);
     button.prepend(img);
   }
 });
}
function renderFish(){
 const item = fish[element];
 $('fish').style.setProperty('--accent',item[3]);
 $('portrait').src = art('Divine'+item[0]);
 $('portrait').alt = $('fishName').textContent = (copy?.elements[element]??tr('Cá '+item[1],item[2]+' Fish'))+' · LV4';
 $('nature').textContent = copy ? copy.effects.slice(element*4,element*4+2).join(' ') : item[4+en];
 choices('elements',fish.map((f,i)=>[copy?.elements[i]??f[1+en],'Seal'+f[0]]),element,i=>{element=i;renderFish()});
 $('cards').replaceChildren();
 for(let i=element*4;i<element*4+4;i++){
   const [key,name,effect] = skills[i];
   const button = document.createElement('button'), img = new Image();
   img.src = art(key);
   img.alt = '';
   button.append(img,moveName(i));
   button.onclick = () => openSkill(i);
   $('cards').append(button);
 }
}
const screenshot = key => 'assets/screens/'+locale+'/'+key+'.jpg';
function renderMode(){
 choices('modes',modes.map(m=>[modeName(m)]),mode,i=>{mode=i;renderMode()});
 const [key,,,,,clip] = modes[mode];
 $('screen').src = screenshot(key);
 $('watchMode').hidden = !clip;
 $('watchMode').textContent = '▶  '+(copy?.video??tr('Xem video','Watch video'));
 $('screen').alt = modeName(modes[mode]);
 $('story').textContent = copy?.stories[mode]??modes[mode][3+en];
}
function renderCast(){
 choices('levels',[1,2,3,4].map(n=>[(copy?'Lv. ':tr('Cấp ','Lv. '))+n]),level-1,i=>{level=i+1;renderCast()});
 choices('cast',cast.map((c,i)=>[copy?.statues[i]??c[1+en],c[0]+4]),statue,i=>{statue=i;renderCast()});
 $('idolName').textContent = copy?.statues[statue]??cast[statue][1+en];
 $('idol').alt = $('idolName').textContent + ' ' + level;
 $('idol').src = art(cast[statue][0]+level);
}
const modal = document.querySelector('dialog'), video = modal.querySelector('video'), photo = modal.querySelector('img');
const music = $('music');
music.volume = .35;
function audioLabel(){
 $('sound').setAttribute('aria-pressed',!music.paused);
 $('sound').ariaLabel = music.paused ? (copy?.playMusic??tr('Bật nhạc','Play music')) : (copy?.mute??tr('Tắt nhạc','Mute music'));
}
music.onplay = music.onpause = audioLabel;
$('sound').onclick = () => music.paused ? music.play().catch(audioLabel) : music.pause();
let resume = false;
function show(title,key,film=false,loop=false){
 $('caption').textContent = title;
 $('error').hidden = true;
 video.hidden = !film;
 photo.hidden = film;
 if(!modal.open) resume = film && !music.paused;
 if(!modal.open) modal.showModal();
 if(film){
   music.pause();
   video.loop = loop; video.muted = loop; video.defaultPlaybackRate = 1;
   video.src = loop ? 'assets/'+key+'.mp4' : 'assets/gameplay/'+locale+'/'+key+'.mp4';
   video.playbackRate = 1;
   video.play().catch(()=>{if(video.error) $('error').hidden=false});
 } else {
   photo.src = screenshot(key);
   photo.alt = title;
 }
}
const chapters = modes.filter(m=>m[5]);
function playChapter(index){
 const item = chapters[index];
 $('chapters').hidden = false;
 choices('chapters',chapters.map(m=>[modeName(m)]),index,playChapter);
 show('HOKA · '+modeName(item),item[5],true);
 video.onended = () => {
   if(modal.open && index+1<chapters.length) playChapter(index+1);
 };
}
$('play').onclick = () => playChapter(0);
$('watchMode').onclick = () => playChapter(chapters.indexOf(modes[mode]));
$('zoom').onclick = () => show($('screen').alt,modes[mode][0]);
$('close').onclick = () => modal.close();
modal.onclick = event => {if(event.target === modal) modal.close()};
modal.onclose = () => {
 $('chapters').hidden = true;
 video.onended = null;
 video.pause();
 video.removeAttribute('src');
 video.load();
 if(resume) music.play().catch(audioLabel);
};
function render(){
 en=Number(locale!=='vi');
 labels.forEach(([node,vi])=>{
   if(node.tagName!=='H1') node.textContent=copy?.labels[node.dataset.label]??tr(vi,node.dataset.en);
 });
 document.querySelector('meta[name="description"]').content=document.querySelector('h1').textContent+' — '+$('world').querySelector('h2').textContent+' · '+$('breed').querySelector('h2').textContent;
 $('close').ariaLabel = (copy?.close??tr('Đóng','Close'));
 $('zoom').ariaLabel = (copy?.enlarge??tr('Phóng to','Enlarge'));
 $('error').textContent = (copy?.error??tr('Không phát được video.','Video unavailable.'));
 audioLabel();
 renderFish();
 renderMode();
 renderCast();
}
picker.onchange=()=>{
 setLanguage(picker.value);
 try{localStorage.setItem('hoka.lang',locale)}catch{}
 render();renderRules();renderPond();highlight();
};
const nav = $('nav');
function menu(open){
 nav.classList.toggle('open',open);
 $('burger').setAttribute('aria-expanded',open);
}
$('burger').onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click',e=>{if(!e.target.closest('#burger')) menu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
function highlight(){
 let current = 0;
 [...nav.children].forEach((link,i)=>{if($(link.hash.slice(1)).getBoundingClientRect().top <= innerHeight*.36) current=i});
 if(scrollY+innerHeight>=document.documentElement.scrollHeight-3) current=nav.children.length-1;
 [...nav.children].forEach((link,i)=>link.classList.toggle('active',i===current));
}
addEventListener('scroll',highlight,{passive:true});
addEventListener('resize',highlight);
for(let i=0;i<32;i++){
 const dot=document.createElement('i');
 dot.style.cssText='left:'+((i*37)%100)+'%;width:'+(2+i%3)+'px;aspect-ratio:1;animation-duration:'+(10+i%9)+'s;animation-delay:-'+(i%15)+'s';
 $('bubbles').append(dot);
}
render();
highlight();
