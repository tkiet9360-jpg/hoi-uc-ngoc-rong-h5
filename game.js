(()=>{'use strict';
const $=id=>document.getElementById(id),c=$('scene'),x=c.getContext('2d');
const maps=['Làng Aru','Đồi hoa cỏ','Rừng nấm','Đảo Kamê','Núi khỉ đỏ'];
const rival=new Image();rival.src='assets/characters/rival.webp';
let s={level:1,hp:100,maxHp:100,ki:80,maxKi:80,exp:0,gold:0,power:1000,damage:12,quest:0,map:0,pos:230,enemy:680,ehp:50,alive:true,beans:3};
try{s={...s,...JSON.parse(localStorage.getItem('hoiuc-save')||'{}')}}catch{}
let moving=0;
function save(){localStorage.setItem('hoiuc-save',JSON.stringify(s));toast('Đã lưu tiến trình!')}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');setTimeout(()=>$('toast').classList.remove('show'),1500)}
function spawn(){s.ehp=50+s.level*10;s.alive=true;s.enemy=680}
function update(){
 const bar=(id,v,m)=>$(id).style.width=Math.max(0,v/m*100)+'%';
 bar('hp',s.hp,s.maxHp);bar('ki',s.ki,s.maxKi);bar('exp',s.exp,100*s.level);
 $('hpText').textContent=s.hp+'/'+s.maxHp;$('kiText').textContent=s.ki+'/'+s.maxKi;$('expText').textContent=s.exp+'/'+100*s.level;
 $('level').textContent='Trái Đất • Cấp '+s.level;$('gold').textContent=s.gold;$('power').textContent=s.power.toLocaleString('vi-VN');
 $('damage').textContent=s.damage;$('quest').textContent=s.quest+'/3';$('mapname').textContent=maps[s.map];$('inventory').textContent='🧪 Đậu thần × '+s.beans;
 $('maplist').innerHTML=maps.map((m,i)=>'<button data-map="'+i+'">'+(i===s.map?'📍 ':'🗺️ ')+m+'</button>').join('');
 $('maplist').querySelectorAll('button').forEach(b=>b.onclick=()=>{s.map=+b.dataset.map;s.pos=230;spawn();update()});
}
function rect(a,b,w,h,col){x.fillStyle=col;x.fillRect(a,b,w,h)}
function fighter(px,hero){
 x.save();x.translate(px,370);x.fillStyle='#263b2c88';x.beginPath();x.ellipse(0,2,32,8,0,0,7);x.fill();
 rect(-17,-52,13,45,'#26364e');rect(5,-52,13,45,'#26364e');rect(-22,-10,21,9,'#eee1c6');rect(3,-10,23,9,'#eee1c6');
 rect(-23,-108,46,57,hero?'#df873c':'#69a94f');rect(-17,-146,34,38,'#f2c59b');rect(-22,-151,44,12,hero?'#1b2438':'#42683a');
 rect(-15,-163,12,17,hero?'#294b83':'#4b8d4e');rect(0,-168,12,22,hero?'#294b83':'#4b8d4e');
 rect(-8,-130,5,4,'#18202b');rect(7,-130,5,4,'#18202b');
 if(hero){x.fillStyle='#f8d36b';x.font='bold 18px sans-serif';x.fillText('★',-6,-178)}x.restore();
}
function drawRival(px){
 if(!rival.complete||!rival.naturalWidth){fighter(px,false);return}
 x.save();x.translate(px,0);x.scale(-1,1);x.drawImage(rival,-62,220,124,114);x.restore();
}
function draw(){
 let g=x.createLinearGradient(0,0,0,370);g.addColorStop(0,['#5a9cc1','#68a9d0','#83c3d8','#538eb0','#a65e45'][s.map]);g.addColorStop(1,'#d6d9a0');x.fillStyle=g;x.fillRect(0,0,960,520);
 for(let i=0;i<6;i++){x.fillStyle=['#416b72','#4f816d','#426e69'][i%3];x.beginPath();x.ellipse(i*205,310,180,90,0,Math.PI,0);x.fill()}
 rect(0,370,960,150,['#6d9b54','#75a95c','#477c4e','#b3a05b','#8b563d'][s.map]);
 x.fillStyle='#c8b47a';x.beginPath();x.moveTo(0,455);x.quadraticCurveTo(480,385,960,455);x.lineTo(960,520);x.lineTo(0,520);x.fill();
 for(let i=0;i<7;i++){let a=i*160+25;rect(a,260,16,130,'#64472d');x.fillStyle='#34734d';x.beginPath();x.arc(a+8,250,55,0,7);x.fill()}
 if(s.alive){drawRival(s.enemy);rect(s.enemy-38,290,76,7,'#18202b');rect(s.enemy-37,291,74*s.ehp/(50+s.level*10),5,'#e74d47');x.fillStyle='white';x.font='bold 15px sans-serif';x.textAlign='center';x.fillText('Đối thủ',s.enemy,278)}
 fighter(s.pos,true);requestAnimationFrame(draw);
}
function move(d){s.pos=Math.max(55,Math.min(900,s.pos+d))}
function attack(skill){
 if(!s.alive){toast('Đang chờ quái xuất hiện');return}
 if(Math.abs(s.pos-s.enemy)>185){toast('Tiến lại gần quái!');return}
 if(skill&&s.ki<15){toast('Không đủ KI');return}
 if(skill)s.ki-=15;s.ehp-=s.damage*(skill?2.2:1);
 if(s.ehp<=0){s.alive=false;s.gold+=120;s.exp+=35;s.quest=Math.min(3,s.quest+1);s.beans++;toast('Hạ đối thủ! +120 vàng');
  if(s.exp>=100*s.level){s.exp-=100*s.level;s.level++;s.maxHp+=20;s.maxKi+=10;s.hp=s.maxHp;s.ki=s.maxKi;s.damage+=3;s.power+=500;toast('LÊN CẤP '+s.level+'!')}
  setTimeout(spawn,1200);
 }else s.hp=Math.max(1,s.hp-4);update();
}
$('left').onpointerdown=()=>moving=-1;$('right').onpointerdown=()=>moving=1;
['left','right'].forEach(id=>['pointerup','pointerleave','pointercancel'].forEach(ev=>$(id).addEventListener(ev,()=>moving=0)));
$('attack').onclick=()=>attack(false);$('skill').onclick=()=>attack(true);$('save').onclick=save;
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(z=>z.classList.toggle('active',z===b));['stats','bag','maps'].forEach(id=>$(id).hidden=id!==b.dataset.tab)});
setInterval(()=>{if(moving)move(moving*5)},30);setInterval(()=>localStorage.setItem('hoiuc-save',JSON.stringify(s)),5000);
addEventListener('beforeunload',()=>localStorage.setItem('hoiuc-save',JSON.stringify(s)));update();draw();
})();