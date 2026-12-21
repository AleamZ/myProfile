const effects=[
 ['Đánh dấu mục tiêu đến hết vòng sau, tăng 30 điểm phần trăm chí mạng cho các đòn đánh vào nó.','Mark a foe through the next round. Hits against it gain 30 percentage points of critical chance.'],
 ['Đội bạn hồi thêm 1 năng lượng ở vòng sau, tối đa một lần mỗi vòng.','Recover one extra energy next round, once per team per round.'],
 ['Đánh hai lần. Nếu có chí mạng, lần chia kế tiếp rút thêm một lá.','Strike twice. A critical hit grants an extra card on the next draw.'],
 ['Đánh hàng sau. Nếu địch còn tối đa 35% máu, đòn đánh mạnh hơn và chắc chắn chí mạng.','Hit the back line. At 35% health or less, the enemy takes a stronger guaranteed critical hit.'],
 ['Hồi máu cho một đồng minh. Hồi thêm nếu cá còn dưới 40% máu.','Heal an ally, with extra healing below 40% health.'],
 ['Hồi máu ngay và ở đầu hai vòng kế tiếp. Dùng lại để làm mới hiệu ứng.','Heal now and at the start of the next two rounds. Recast to refresh.'],
 ['Tăng công đến hết vòng sau. Cá đang có Mạch Sinh còn được tăng 15% tốc độ.','Boost attack through the next round. Allies with Lifeblood also gain 15% speed.'],
 ['Hồi máu và xóa hiệu ứng bất lợi cho cả đội. Cá có tỷ lệ máu thấp nhất được hồi thêm.','Heal and cleanse the team. The ally with the lowest health percentage gains extra healing.'],
 ['Gây thêm sát thương nếu cá ra đòn nhanh hơn mục tiêu.','Deal extra damage if faster than the target.'],
 ['Tăng tốc độ cho bản thân đến hết vòng sau mà không tốn năng lượng.','Increase speed through the next round at no energy cost.'],
 ['Đánh cá hàng sau và giảm 25% tốc độ của nó đến hết vòng sau.','Hit the back line and reduce its speed by 25% through the next round.'],
 ['Đánh ba lần. Nếu nhanh hơn đối thủ khi ra chiêu, đánh thêm lần thứ tư.','Strike three times, or four if faster than the target when attacking.'],
 ['Gây Bỏng. Mục tiêu mất thêm máu ở đầu hai vòng kế tiếp.','Inflict Burn, dealing damage at the start of the next two rounds.'],
 ['Đánh địch đang Bỏng để đội địch hồi ít hơn 1 năng lượng ở vòng sau, tối đa một lần mỗi vòng.','Hit a burning foe to reduce enemy energy recovery by one next round, once per team per round.'],
 ['Đánh toàn bộ địch. Nếu có một cá đang Bỏng, lửa lan sang các cá còn lại trong hai vòng.','Hit all foes. If one is burning, spread Burn to the others for two rounds.'],
 ['Đánh một địch và tiêu hao Bỏng trên mục tiêu để gây thêm sát thương.','Strike one foe and consume its Burn for extra damage.'],
 ['Trong đấu đội, nhận thay 60% sát thương trực tiếp cho một đồng minh đến hết vòng sau. Phần nhận thay được giảm.','In team play, redirect 60% of an ally’s direct damage through the next round and reduce that damage.'],
 ['Tạo khiên và buộc địch nhắm vào mình khi đánh đơn mục tiêu đến hết vòng sau.','Gain a shield and draw single-target attacks through the next round.'],
 ['Tạo khiên cho cả đội đến hết vòng sau. Khiên không cộng dồn với khiên Thổ khác.','Shield all allies through the next round. Earth shields do not stack.'],
 ['Gây sát thương lên tất cả cá địch cùng lúc.','Deal damage to every enemy at once.']
];
let teamMode=0;
function renderRules(){
 choices('formats',[[(copy?.solo??tr('Đấu đơn','Solo'))],[(copy?.team??tr('Đội 3 cá','Team of three'))]],teamMode,i=>{teamMode=i;renderRules()});
 const stats=[
  [(copy?.opening??tr('Đầu trận','Opening')),teamMode?6:4,teamMode?3:2],
  [(copy?.round??tr('Mỗi vòng sau','Next rounds')),teamMode?'+3':'+2',teamMode?'+2':'+1'],
  [(copy?.limit??tr('Giới hạn','Limit')),teamMode?12:5,teamMode?6:4]
 ];
 $('numbers').replaceChildren();
 for(const [title,n,e] of stats){
   const box=document.createElement('div');
   box.innerHTML='<strong>'+title+'</strong><br>'+n+(copy?' '+copy.cards:tr(' lá',' cards'))+'<br>'+e+(copy?' '+copy.energy:tr(' năng lượng',' energy'));
   $('numbers').append(box);
 }
 $('tip').textContent=copy?(teamMode?copy.unlock:copy.redraw):teamMode?
 tr('Hạ trùm đầu tiên ở đấu đơn để mở đấu đội. Xếp ba cá vào các ô so le và xem thứ tự ra đòn trước khi chọn bài.','Defeat the first solo boss to unlock team battles. Place three fish on the staggered grid and check turn order before playing cards.'):
 tr('Nếu lượt rút mới khiến bạn vượt 5 lá, toàn bộ bài trên tay được trả lại và bạn rút 4 lá mới.','If a draw would take you above five cards, return your hand and draw four fresh cards.');
}
let currentSkill=0, rate=1;
function setRate(value){
 rate=value;
 video.defaultPlaybackRate=video.playbackRate=value;
 document.querySelectorAll('[data-speed]').forEach(b=>b.setAttribute('aria-pressed',Number(b.dataset.speed)===value));
}
function stepFrame(delta){
 if(!Number.isFinite(video.duration))return;
 video.pause();
 video.currentTime=Math.max(0,Math.min(video.duration-1/30,video.currentTime+delta/30));
}
function openSkill(number){
 if(!modal.open)rate=1;
 currentSkill=(number+skills.length)%skills.length;
 const [key,name]=skills[currentSkill], group=Math.floor(currentSkill/4);
 const part=partNames()[currentSkill%4];
 $('viewer').hidden=false;
 show(elementName(group)+' · '+part+' / '+moveName(currentSkill),key,true,true);
 setRate(rate);
 $('order').textContent=(currentSkill+1)+' / '+skills.length;
 $('explain').textContent=copy?.effects[currentSkill]??effects[currentSkill][en];
 $('prev').title=(copy?.previous??tr('Chiêu trước','Previous skill'));
 $('next').title=(copy?.next??tr('Chiêu sau','Next skill'));
 $('rewind').title=(copy?.back??tr('Lùi một khung hình','Previous frame'));
 $('advance').title=(copy?.forward??tr('Tiến một khung hình','Next frame'));
 choices('reel',skills.slice(group*4,group*4+4).map(([id,label],i)=>[moveName(group*4+i),id]),currentSkill%4,i=>openSkill(group*4+i));
}
$('prev').onclick=()=>openSkill(currentSkill-1);
$('next').onclick=()=>openSkill(currentSkill+1);
$('rewind').onclick=()=>stepFrame(-1);
$('advance').onclick=()=>stepFrame(1);
document.querySelectorAll('[data-speed]').forEach(b=>b.onclick=()=>setRate(Number(b.dataset.speed)));
modal.addEventListener('close',()=>{$('viewer').hidden=true});
modal.addEventListener('keydown',event=>{
 if($('viewer').hidden||event.target===video)return;
 if(['ArrowLeft','ArrowRight'].includes(event.key)){
   event.preventDefault();
   openSkill(currentSkill+(event.key==='ArrowRight'?1:-1));
 }
});
renderRules();
