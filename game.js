(()=>{'use strict';
const $=id=>document.getElementById(id),canvas=$('scene'),ctx=canvas.getContext('2d');
const maps=['Làng Aru','Đồi hoa cỏ','Rừng nấm','Đảo Kamê','Núi khỉ đỏ'];
const mapColors=[['#5a9cc1','#6d9b54'],['#79b7d4','#75a95c'],['#6d8eaa','#477c4e'],['#d5a66c','#b3a05b'],['#a65e45','#8b563d']];
const rival=new Image();rival.src='assets/characters/rival.webp';
const sprites=new Image();sprites.src='assets/hunr/hunr-sprites.webp';
const heroFull=new Image();heroFull.src='assets/hunr/hero-full.webp';
const defaults={level:1,hp:100,maxHp:100,ki:80,maxKi:80,exp:0,gold:0,power:1000,damage:12,quest:0,map:0,pos:230,enemy:680,ehp:50,alive:true,beans:3};
let s={...defaults};try{s={...s,...JSON.parse(localStorage.getItem('hoiuc-save')||'{}')}}catch{}
s.map=Math.max(0,Math.min(maps.length-1,Number(s.map)||0));
let moving=0,lastEnemyHit=0,attackLock=false,toastTimer=0,attackUntil=0,dodgeUntil=0,dodgeReadyAt=0,auraUntil=0,slashUntil=0,slashX=0,combo=0,lastComboAt=0,skillShots=[],sparks=[];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),now=()=>performance.now();
function save(show=true){try{localStorage.setItem('hoiuc-save',JSON.stringify(s));if(show)toast('Đã lưu tiến trình!')}catch(e){toast('Không thể lưu bộ nhớ thiết bị')}}
function toast(t){$('toast').textContent=t;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),1400)}
function spawn(){s.ehp=50+s.level*10;s.alive=true;s.enemy=clamp(s.pos+390,470,850);lastEnemyHit=Date.now()}
function update(){
 const bar=(id,v,m)=>$(id).style.width=clamp(v/Math.max(1,m)*100,0,100)+'%';
 bar('hp',s.hp,s.maxHp);bar('ki',s.ki,s.maxKi);bar('exp',s.exp,100*s.level);
 $('hpText').textContent=s.hp+'/'+s.maxHp;$('kiText').textContent=s.ki+'/'+s.maxKi;$('expText').textContent=s.exp+'/'+100*s.level;
 $('level').textContent='Trái Đất • Cấp '+s.level;$('gold').textContent=s.gold;$('power').textContent=s.power.toLocaleString('vi-VN');
 $('damage').textContent=s.damage;$('quest').textContent=s.quest+'/3';$('mapname').textContent=maps[s.map];$('inventory').textContent='🧪 Đậu thần × '+s.beans;
 $('questText').textContent=s.quest>=3?'Nhiệm vụ hoàn thành! Phần thưởng đã nhận.':'Nhiệm vụ: Hạ '+(3-s.quest)+' đối thủ nữa để hoàn thành.';
 $('useBean').disabled=s.beans<=0||(s.hp>=s.maxHp&&s.ki>=s.maxKi);
 $('dodge').disabled=now()<dodgeReadyAt;
 if(!$('maplist').children.length){$('maplist').innerHTML=maps.map((m,i)=>'<button data-map="'+i+'">🗺️ '+m+'</button>').join('');$('maplist').querySelectorAll('button').forEach(b=>b.onclick=()=>{s.map=+b.dataset.map;s.pos=230;spawn();update();toast('Đã đến '+maps[s.map])})}
 $('maplist').querySelectorAll('button').forEach((b,i)=>{b.classList.toggle('selected',i===s.map);b.textContent=(i===s.map?'📍 ':'🗺️ ')+maps[i]});
}
function rect(a,b,w,h,col){ctx.fillStyle=col;ctx.fillRect(a,b,w,h)}
function fighter(px,hero,t){
 ctx.save();ctx.translate(px,370);const dodging=hero&&now()<dodgeUntil,bob=Math.sin(t/170+(hero?0:1))*2;
 ctx.translate(0,bob);ctx.fillStyle='#263b2c88';ctx.beginPath();ctx.ellipse(0,2,32,8,0,0,7);ctx.fill();
 const attacking=hero&&now()<attackUntil;
 if(hero&&heroFull.complete&&heroFull.naturalWidth){
  ctx.imageSmoothingEnabled=false;ctx.drawImage(heroFull,-36,-132,72,128);
  if(attacking){ctx.strokeStyle='#ffe39a';ctx.lineWidth=6;ctx.beginPath();ctx.arc(30,-78,34,-.9,.8);ctx.stroke()}
 }else{
  const leg=Math.sin(t/100)*4;
  rect(-17,-52+leg,13,45,hero?'#26364e':'#30402d');rect(5,-52-leg,13,45,hero?'#26364e':'#30402d');
  rect(-22,-10+leg,21,9,'#eee1c6');rect(3,-10-leg,23,9,'#eee1c6');
  rect(-23,-108,46,57,hero?'#df873c':'#69a94f');rect(-17,-146,34,38,'#f2c59b');
  if(sprites.complete&&sprites.naturalWidth){if(hero)ctx.drawImage(sprites,2,70,48,40,-29,-160,58,48);else ctx.drawImage(sprites,54,68,58,50,-29,-160,58,50)}
  else{rect(-22,-151,44,12,hero?'#1b2438':'#42683a');rect(-8,-130,5,4,'#18202b');rect(7,-130,5,4,'#18202b')}
 }
 if(dodging){ctx.globalAlpha=.35;ctx.fillStyle='#7cecff';ctx.beginPath();ctx.ellipse(0,-85,38,70,0,0,Math.PI*2);ctx.fill()}
 ctx.restore();
}
function drawRival(px,t){
 if(!rival.complete||!rival.naturalWidth){fighter(px,false,t);return}
 ctx.save();ctx.translate(px,0);ctx.scale(-1,1);ctx.drawImage(rival,-62,220+Math.sin(t/170+1)*2,124,114);ctx.restore();
}
function draw(t=0){
 const [sky,ground]=mapColors[s.map],g=ctx.createLinearGradient(0,0,0,390);g.addColorStop(0,sky);g.addColorStop(.68,'#b9d6b0');g.addColorStop(1,'#e4d6a1');ctx.fillStyle=g;ctx.fillRect(0,0,960,520);
 // Mây trôi và các lớp núi tạo chiều sâu cho từng khu vực.
 for(let i=0;i<5;i++){const x=((i*245-t*.012)%1120+1120)%1120-80;ctx.globalAlpha=.68;ctx.fillStyle='#f3f4e7';ctx.beginPath();ctx.arc(x,78+i%2*34,27,0,7);ctx.arc(x+26,70+i%2*34,34,0,7);ctx.arc(x+58,82+i%2*34,24,0,7);ctx.fill()}ctx.globalAlpha=1;
 for(let i=0;i<8;i++){const x=i*145-45;ctx.fillStyle=s.map===3?'#b78a58':s.map===4?'#684b50':['#416b72','#4f816d','#426e69'][i%3];ctx.beginPath();ctx.moveTo(x,365);ctx.lineTo(x+85,205+(i%3)*25);ctx.lineTo(x+185,365);ctx.fill()}
 if(s.map===3){rect(0,340,960,180,'#579ab0');for(let i=0;i<10;i++){ctx.strokeStyle='#9bd1d0';ctx.globalAlpha=.35;ctx.beginPath();ctx.moveTo(i*110,390+Math.sin(t/500+i)*8);ctx.lineTo(i*110+80,390+Math.sin(t/500+i)*8);ctx.stroke()}ctx.globalAlpha=1}
 rect(0,370,960,150,ground);ctx.fillStyle=s.map===2?'#345d3c':'#c8b47a';ctx.beginPath();ctx.moveTo(0,455);ctx.quadraticCurveTo(480,385,960,455);ctx.lineTo(960,520);ctx.lineTo(0,520);ctx.fill();
 for(let i=0;i<9;i++){const a=i*137+20;const tall=65+(i%3)*22;rect(a,370-tall*.55,12,tall*.7,'#64472d');ctx.fillStyle=s.map===2?'#285e42':s.map===4?'#4d6237':['#34734d','#498c55','#286744'][i%3];ctx.beginPath();ctx.arc(a+6,350-tall*.55,34+(i%2)*12,0,7);ctx.fill();ctx.beginPath();ctx.arc(a-18,360-tall*.55,25,0,7);ctx.fill();}
 for(let i=0;i<65;i++){const x=(i*97+31)%960,y=390+(i*43)%118;ctx.strokeStyle=i%3?'#527c3e':'#d4c66b';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y-7-(i%4));ctx.stroke()}

 if(now()<auraUntil&&sprites.complete&&sprites.naturalWidth){const af=Math.floor(t/90)%4;ctx.globalAlpha=.72;ctx.drawImage(sprites,af*64,0,64,64,s.pos-48,250,96,128);ctx.globalAlpha=1}
 if(s.alive){drawRival(s.enemy,t);rect(s.enemy-45,287,90,10,'#17202b');rect(s.enemy-43,289,86*clamp(s.ehp/(50+s.level*10),0,1),6,'#e74d47');ctx.fillStyle='#fff5d8';ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.shadowColor='#17202b';ctx.shadowBlur=4;ctx.fillText(['Saibamen','Yamcha','Nấm độc','Rùa biển','Khỉ đỏ'][s.map],s.enemy,274);ctx.shadowBlur=0}
 skillShots=skillShots.filter(p=>p.life>0);for(const p of skillShots){p.x+=p.vx;p.life-=1;if(sprites.complete&&sprites.naturalWidth)ctx.drawImage(sprites,116,76,34,34,p.x-20,p.y-18,40,36);else{ctx.fillStyle='#7deaff';ctx.shadowColor='#7deaff';ctx.shadowBlur=18;ctx.beginPath();ctx.ellipse(p.x,p.y,22,9,0,0,7);ctx.fill();ctx.shadowBlur=0}}
 sparks=sparks.filter(p=>p.life>0);for(const p of sparks){p.x+=p.vx;p.y+=p.vy;p.life--;ctx.fillStyle=p.color;ctx.globalAlpha=p.life/18;ctx.fillRect(p.x,p.y,5,5);ctx.globalAlpha=1}
 if(now()<slashUntil&&sprites.complete&&sprites.naturalWidth)ctx.drawImage(sprites,154,70,34,42,slashX-48,268,70,86);
 fighter(s.pos,true,t);requestAnimationFrame(draw);
}
function move(d){if(now()<dodgeUntil)return;s.pos=clamp(s.pos+d,55,900);if(s.alive&&Math.abs(s.pos-s.enemy)<48)s.pos=clamp(s.pos-Math.sign(d)*18,55,900)}
function addSparks(x,y,color){for(let i=0;i<12;i++)sparks.push({x,y,vx:(Math.random()-.5)*8,vy:(Math.random()-.5)*7,life:18,color})}
function attack(skill){
 if(attackLock)return;if(!s.alive){toast('Đang chờ quái xuất hiện');return}
 if(Math.abs(s.pos-s.enemy)>185){toast('Tiến lại gần quái!');return}
 if(skill&&s.ki<15){toast('Không đủ KI');return}
 attackLock=true;setTimeout(()=>attackLock=false,260);attackUntil=now()+260;
 if(Date.now()-lastComboAt<1100)combo=Math.min(5,combo+1);else combo=1;lastComboAt=Date.now();const damage=Math.round(s.damage*(skill?2.2:1)*(1+(combo-1)*.08));if(combo>1)toast('COMBO ×'+combo+'  •  '+damage+' sát thương');
 if(skill){s.ki-=15;skillShots.push({x:s.pos+30,y:265,vx:18,life:25});auraUntil=now()+850;toast('✦ Kỹ năng KI!')}else{slashUntil=now()+230;slashX=s.enemy;addSparks(s.enemy-35,300,'#ffe6a0')}
 s.ehp-=damage;
 if(s.ehp<=0){
  s.alive=false;s.gold+=120;s.exp+=35;s.quest=Math.min(3,s.quest+1);s.beans++;toast(s.quest>=3?'Hoàn thành nhiệm vụ! +120 vàng':'Hạ đối thủ! +120 vàng');
  if(s.exp>=100*s.level){s.exp-=100*s.level;s.level++;s.maxHp+=20;s.maxKi+=10;s.hp=s.maxHp;s.ki=s.maxKi;s.damage+=3;s.power+=500;toast('LÊN CẤP '+s.level+'!')}
  save(false);setTimeout(()=>{spawn();update()},1300);
 }else{lastEnemyHit=Date.now()+550}
 update();
}
function dodge(){if(now()<dodgeReadyAt){toast('Né đang hồi chiêu');return}dodgeUntil=now()+420;dodgeReadyAt=now()+2300;s.pos=clamp(s.pos+(s.pos<s.enemy?-95:95),55,900);toast('LƯỚT NÉ!');update()}
function enemyTurn(){
 if(!s.alive)return;const distance=Math.abs(s.pos-s.enemy);
 if(distance>105){s.enemy+=Math.sign(s.pos-s.enemy)*Math.min(9,distance-105)}
 else if(Date.now()-lastEnemyHit>1350){lastEnemyHit=Date.now();if(now()<dodgeUntil){toast('Né đòn thành công!')}else{s.hp=Math.max(0,s.hp-Math.max(3,Math.round(s.level*1.6)));addSparks(s.pos,300,'#ff806b');toast('Quái phản công!');if(s.hp<=0){s.hp=Math.ceil(s.maxHp*.65);s.pos=230;s.enemy=680;toast('Bạn đã hồi sinh tại điểm an toàn')}}}
 update();
}
['left','right'].forEach((id,index)=>{const b=$(id);b.addEventListener('pointerdown',e=>{e.preventDefault();moving=index?-1:1;b.setPointerCapture(e.pointerId)});['pointerup','pointercancel','lostpointercapture'].forEach(ev=>b.addEventListener(ev,()=>moving=0))});
$('attack').onclick=()=>attack(false);$('skill').onclick=()=>attack(true);$('dodge').onclick=dodge;$('save').onclick=()=>save();
$('useBean').onclick=()=>{if(s.beans<=0){toast('Hết đậu thần!');return}if(s.hp>=s.maxHp&&s.ki>=s.maxKi){toast('HP và KI đã đầy');return}s.beans--;s.hp=Math.min(s.maxHp,s.hp+Math.ceil(s.maxHp*.45));s.ki=Math.min(s.maxKi,s.ki+Math.ceil(s.maxKi*.35));update();save(false);toast('Đã dùng đậu thần!')};
document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button').forEach(z=>z.classList.toggle('active',z===b));['stats','bag','maps'].forEach(id=>$(id).hidden=id!==b.dataset.tab)});
addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')moving=-1;if(e.key==='ArrowRight'||e.key==='d')moving=1;if(e.key===' '){e.preventDefault();attack(false)}if(e.key==='k')attack(true);if(e.key==='Shift')dodge()});
addEventListener('keyup',e=>{if(['ArrowLeft','ArrowRight','a','d'].includes(e.key))moving=0});
setInterval(()=>{if(moving)move(moving*5)},30);setInterval(enemyTurn,350);setInterval(()=>{if(s.ki<s.maxKi){s.ki=Math.min(s.maxKi,s.ki+1);update()}save(false)},5000);
addEventListener('beforeunload',()=>save(false));update();draw();
})();