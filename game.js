(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
const maps=['Làng Aru','Đồi hoa cỏ','Rừng nấm','Đảo Kamê','Núi khỉ đỏ'];
const rival=new Image();rival.src='assets/characters/rival.webp';
const defaults={level:1,hp:100,maxHp:100,ki:80,maxKi:80,exp:0,gold:0,power:1000,damage:12,quest:0,map:0,pos:230,enemy:680,ehp:50,alive:true,beans:3};
let s={...defaults};try{s={...s,...JSON.parse(localStorage.getItem('hoiuc-save')||'{}')}}catch{}
s.map=Math.max(0,Math.min(maps.length-1,Number(s.map)||0));let moving=0,lastEnemyHit=0,attackLock=false,toastTimer=0;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function save(show=true){localStorage.setItem('hoiuc-save',JSON.stringify(s));if(show)toast('Đã lưu tiến trình!')}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1400)}
function spawn(){s.ehp=50+s.level*10;s.alive=true;s.enemy=clamp(s.pos+390,470,850);lastEnemyHit=Date.now()}
function update(){
 const bar=(id,v,m)=>$(id).style.width=clamp(v/Math.max(1,m)*100,0,100)+'%';
 bar('hp',s.hp,s.maxHp);bar('ki',s.ki,s.maxKi);bar('exp',s.exp,100*s.level);
 $('hpText').textContent=s.hp+'/'+s.maxHp;$('kiText').textContent=s.ki+'/'+s.maxKi;$('expText').textContent=s.exp+'/'+100*s.level;
 $('level').textContent='Trái Đất • Cấp '+s.level;$('gold').textContent=s.gold;$('power').textContent=s.power.toLocaleString('vi-VN');
 $('damage').textContent=s.damage;$('quest').textContent=s.quest+'/3';$('mapname').textContent=maps[s.map];$('inventory').textContent='🧪 Đậu thần × '+s.beans;$('questText').textContent=s.quest>=3?'Nhiệm vụ hoàn thành! Phần thưởng đã nhận.':'Nhiệm vụ: Hạ '+(3-s.quest)+' đối thủ nữa để hoàn thành.';$('useBean').disabled=s.beans<=0|| (s.hp>=s.maxHp&&s.ki>=s.maxKi);
 $('maplist').innerHTML=maps.map((m,i)=>'<button data-map="'+i+'">'+(i===s.map?'📍 ':'🗺️ ')+m+'</button>').join('');
 $('maplist').querySelectorAll('button').forEach(b=>b.onclick=()=>{s.map=+b.dataset.map;s.pos=230;spawn();update();toast('Đã đến '+maps[s.map])});
}
function rect(a,b,w,h,col){ctx.fillStyle=col;ctx.fillRect(a,b,w,h)}
function fighter(px,hero,t){
 ctx.save();ctx.translate(px,370);const bob=Math.sin(t/170+(hero?0:1))*2;
 ctx.translate(0,bob);ctx.fillStyle='#263b2c88';ctx.beginPath();ctx.ellipse(0,2,32,8,0,0,7);ctx.fill();
 const leg=Math.sin(t/100)*4;rect(-17,-52+leg,13,45,'#26364e');rect(5,-52-leg,13,45,'#26364e');rect(-22,-10+leg,21,9,'#eee1c6');rect(3,-10-leg,23,9,'#eee1c6');
 rect(-23,-108,46,57,hero?'#df873c':'#69a94f');rect(-17,-146,34,38,'#f2c59b');rect(-22,-151,44,12,hero?'#1b2438':'#42683a');
 rect(-15,-163,12,17,hero?'#294b83':'#4b8d4e');rect(0,-168,12,22,hero?'#294b83':'#4b8d4e');
 rect(-8,-130,5,4,'#18202b');rect(7,-130,5,4,'#18202b');
 if(hero){ctx.fillStyle='#f8d36b';ctx.font='bold 18px sans-serif';ctx.fillText('★',-6,-178)}ctx.restore();
}
function drawRival(px,t){
 if(!rival.complete||!rival.naturalWidth){fighter(px,false,t);return}
 ctx.save();ctx.translate(px,0);ctx.scale(-1,1);ctx.drawImage(rival,-62,220+Math.sin(t/170+1)*2,124,114);ctx.restore();
}
function draw(t=0){
 const sky=['#5a9cc1','#68a9d0','#83c3d8','#538eb0','#a65e45'][s.map],ground=['#6d9b54','#75a95c','#477c4e','#b3a05b','#8b563d'][s.map];
 const g=ctx.createLinearGradient(0,0,0,370);g.addColorStop(0,sky);g.addColorStop(1,'#d6d9a0');ctx.fillStyle=g;ctx.fillRect(0,0,960,520);
 for(let i=0;i<6;i++){ctx.fillStyle=['#416b72','#4f816d','#426e69'][i%3];ctx.beginPath();ctx.ellipse(i*205,310,180,90,0,Math.PI,0);ctx.fill()}
 rect(0,370,960,150,ground);ctx.fillStyle='#c8b47a';ctx.beginPath();ctx.moveTo(0,455);ctx.quadraticCurveTo(480,385,960,455);ctx.lineTo(960,520);ctx.lineTo(0,520);ctx.fill();
 for(let i=0;i<7;i++){const a=i*160+25;rect(a,260,16,130,'#64472d');ctx.fillStyle='#34734d';ctx.beginPath();ctx.arc(a+8,250,55,0,7);ctx.fill()}
 if(s.alive){drawRival(s.enemy,t);rect(s.enemy-38,290,76,7,'#18202b');rect(s.enemy-37,291,74*clamp(s.ehp/(50+s.level*10),0,1),5,'#e74d47');ctx.fillStyle='white';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText('Đối thủ',s.enemy,278)}
 fighter(s.pos,true,t);requestAnimationFrame(draw);
}
function move(d){s.pos=clamp(s.pos+d,55,900)}
function attack(skill){
 if(attackLock)return;if(!s.alive){toast('Đang chờ quái xuất hiện');return}
 if(Math.abs(s.pos-s.enemy)>185){toast('Tiến lại gần quái!');return}
 if(skill&&s.ki<15){toast('Không đủ KI');return}
 attackLock=true;setTimeout(()=>attackLock=false,260);
 if(skill){s.ki-=15;toast('✦ Kỹ năng KI!')}s.ehp-=Math.round(s.damage*(skill?2.2:1));
 if(s.ehp<=0){
  s.alive=false;s.gold+=120;s.exp+=35;s.quest=Math.min(3,s.quest+1);s.beans++;toast(s.quest>=3?'Hoàn thành nhiệm vụ! +120 vàng':'Hạ đối thủ! +120 vàng');
  if(s.exp>=100*s.level){s.exp-=100*s.level;s.level++;s.maxHp+=20;s.maxKi+=10;s.hp=s.maxHp;s.ki=s.maxKi;s.damage+=3;s.power+=500;toast('LÊN CẤP '+s.level+'!')}
  save(false);setTimeout(()=>{spawn();update()},1300);
 }else{lastEnemyHit=Date.now()+550}
 update();
}
function enemyTurn(){
 if(!s.alive)return;
 const distance=Math.abs(s.pos-s.enemy);
 if(distance>105){s.enemy+=Math.sign(s.pos-s.enemy)*Math.min(9,distance-105)}
 else if(Date.now()-lastEnemyHit>1350){s.hp=Math.max(0,s.hp-Math.max(3,Math.round(s.level*1.6)));lastEnemyHit=Date.now();toast('Quái phản công!');if(s.hp<=0){s.hp=Math.ceil(s.maxHp*.65);s.pos=230;s.enemy=680;toast('Bạn đã hồi sinh tại điểm an toàn')}}
 update();
}
$('left').onpointerdown=e=>{e.preventDefault();moving=-1};$('right').onpointerdown=e=>{e.preventDefault();moving=1};
['left','right'].forEach(id=>['pointerup','pointerleave','pointercancel','lostpointercapture'].forEach(ev=>$(id).addEventListener(ev,()=>moving=0)));
$('attack').onclick=()=>attack(false);$('skill').onclick=()=>attack(true);$('save').onclick=()=>save();$('useBean').onclick=()=>{if(s.beans<=0){toast('Hết đậu thần!');return}if(s.hp>=s.maxHp&&s.ki>=s.maxKi){toast('HP và KI đã đầy');return}s.beans--;s.hp=Math.min(s.maxHp,s.hp+Math.ceil(s.maxHp*.45));s.ki=Math.min(s.maxKi,s.ki+Math.ceil(s.maxKi*.35));update();save(false);toast('Đã dùng đậu thần!')};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(z=>z.classList.toggle('active',z===b));['stats','bag','maps'].forEach(id=>$(id).hidden=id!==b.dataset.tab)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')moving=-1;if(e.key==='ArrowRight'||e.key==='d')moving=1;if(e.key===' '){e.preventDefault();attack(false)}if(e.key==='k')attack(true)});
addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))moving=0});
setInterval(()=>{if(moving)move(moving*5)},30);setInterval(enemyTurn,350);setInterval(()=>{if(s.ki<s.maxKi){s.ki=Math.min(s.maxKi,s.ki+1);update()}save(false)},5000);
addEventListener('beforeunload',()=>save(false));update();draw();
})();