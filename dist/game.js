'use strict';
const $ = id => document.getElementById(id);
const labels = {rice:'ข้าว',salmon:'แซลมอน',tuna:'ทูน่า',egg:'ไข่หวาน',sauce:'ซอส'};
const prices = {salmon:35,tuna:40,egg:25};
const recipes = Object.keys(prices).flatMap(fish => [false,true].map(sauce => ({
  fish,sauce,price:prices[fish]+(sauce?5:0)
})));
const sauceArt = '<svg class="glaze" viewBox="0 0 100 75"><path d="M16 23Q32 6 37 13T27 29Q18 41 35 30T53 21Q63 22 46 38T52 42Q81 23 63 46T80 42" fill="none" stroke="#512113" stroke-width="3.5" stroke-linecap="round"/></svg>';
const art = (food,sauce=false) => '<span class="food"><img draggable="false" src="'+food+'.webp" alt="">'+(sauce?sauceArt:'')+'</span>';
let queue, stack, coins, count, practice, started, remaining, until, finished, muted=false, drag, hintTimeout, best=0;
try {best=Number(localStorage.nekoBest)||0; muted=localStorage.nekoMute==='1'} catch {}
function beep(k){if(!muted) try{window.sfx(k)}catch{}}
function muteUI(){
  $('sound').classList.toggle('off',muted);
  $('sound').setAttribute('aria-pressed',String(!muted));
}
$('sound').onclick=()=>{muted=!muted;muteUI();beep('tap');try{localStorage.nekoMute=+muted}catch{}};
muteUI();
for(const [key,title] of Object.entries(labels)){
  const btn=document.createElement('button');
  btn.dataset.item=key;
  btn.innerHTML='<div>'+art(key)+'</div>'+title;
  btn.onclick=()=>add(key);
  $('bins').append(btn);
}
function drawTicket(i){
  const {fish,sauce,price}=queue[i];
  const el=document.createElement('button');
  el.className='ticket';
  el.dataset.order=i;
  el.innerHTML='<b>'+labels[fish]+(sauce?' + ซอส':'')+'</b>'+art(fish+'-roll',sauce)+'<small><i class="coin">★</i>'+price+'</small>';
  el.onclick=()=>serve(i);
  const old=$('orders').children[i];
  if(old) old.replaceWith(el); else $('orders').append(el);
}
function matches(r){return stack[1]===r.fish && r.sauce===(stack.length===3)}
function hint(){
  $('hint').textContent= !started?'จานแรกพร้อมแล้ว แตะเสิร์ฟได้เลย':[
    'แตะหรือลากข้าวลงจาน','เลือกหน้าซูชิตามใบสั่ง',
    queue.some(matches)?'เสิร์ฟได้เลย หรือเติมซอสตามใบสั่ง':'เติมซอสตามใบสั่ง หรือย้อนกลับ',
    queue.some(matches)?'พร้อมเสิร์ฟแล้ว!':'ไม่มีออร์เดอร์นี้ ลองย้อนกลับ'
  ][stack.length];
}
function render(){
  $('score').textContent=coins;
  $('dish').innerHTML=stack.length?art(stack[1]?stack[1]+'-roll':'rice',stack.length===3):'';
  $('undo').disabled=!stack.length;
  $('serve').disabled=stack.length<2;
  [...$('orders').children].forEach((el,i)=>el.classList.toggle('match',started && matches(queue[i])));
  clearTimeout(hintTimeout);hint();
}
function message(text){
  clearTimeout(hintTimeout);$('hint').textContent=text;
  hintTimeout=setTimeout(hint,1700);
}
function error(text){
  beep('wrong');message(text);
  $('plate').animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],180);
}
function begin(){
  if(finished || $('menu').open) return false;
  if(!started){started=true;until=performance.now()+remaining;hint()}
  tick();return !finished;
}
function add(key){
  if(!begin())return;
  if(!stack.length && key!=='rice')return error('วางข้าวก่อนนะ');
  if(key==='sauce' && stack.length<2)return error('เลือกหน้าซูชิก่อนราดซอส');
  if(key==='rice' && stack.length)return error('มีข้าวบนจานแล้ว');
  if(stack.length>=2 && (key!=='sauce'||stack.length===3))return error('แตะย้อนกลับเพื่อเปลี่ยนหน้า');
  stack.push(key);beep('tap');render();
}
function serve(i){
  if(!begin())return;
  if(i===undefined)i=queue.findIndex(matches);
  if(i<0 || !matches(queue[i]))return error('ยังไม่ตรงใบสั่ง ลองเช็กหน้าและซอส');
  const recipe=queue[i], from=$('dish').getBoundingClientRect(), to=$('orders').children[i].getBoundingClientRect();
  const fly=$('dish').firstChild.cloneNode(true);
  document.body.append(fly);
  Object.assign(fly.style,{position:'fixed',left:from.left+'px',top:from.top+'px',width:from.width+'px',height:from.height+'px',pointerEvents:'none',zIndex:8});
  fly.animate([{transform:'none'},{transform:'translate('+(to.x+to.width/2-from.x-from.width/2)+'px,'+(to.y+to.height/2-from.y-from.height/2)+'px) scale(.35)',opacity:0}],{duration:370,easing:'ease-in'}).onfinish=()=>fly.remove();
  const options=recipes.filter(r=>!queue.includes(r));
  queue[i]=options[Math.floor(Math.random()*options.length)];
  count++;coins+=recipe.price;stack=[];beep('serve');drawTicket(i);render();
  message('+'+recipe.price+' เหรียญ  •  เสิร์ฟแล้ว '+count+' จาน');
}
$('serve').onclick=()=>serve();
$('undo').onclick=()=>{if(begin()){stack.pop();beep('tap');render()}};
function tick(){
  if(finished||$('menu').open)return;
  if(started&&!practice)remaining=Math.max(0,until-performance.now());
  const n=Math.ceil(remaining/1000);
  $('time').textContent=practice?'∞':n===60?'1:00':'0:'+String(n).padStart(2,'0');
  $('progress').style.width=(remaining/600)+'%';
  $('timer').classList.toggle('urgent',n<=10);
  if(!remaining){
    finished=true;best=Math.max(best,coins);
    try{localStorage.nekoBest=best}catch{}
    beep('end');showMenu();
  }
}
function cancelDrag(){drag?.ghost?.remove();drag=null}
function showMenu(){
  cancelDrag();
  const m=$('menu');
  m.querySelector('h2').textContent=finished?'ปิดร้านแล้ว!':'พักครัว';
  m.querySelector('p').textContent=count+' จาน · '+coins+' เหรียญ'+(practice?' · โหมดฝึก':' · สถิติ '+best);
  $('resume').hidden=finished;
  $('restart').textContent=finished?'เล่นอีกครั้ง':'เริ่มใหม่ 60 วินาที';
  m.showModal();
}
function pause(){if(!$('menu').open){tick();if(!finished)showMenu()}}
function reset(mode){
  $('menu').close();practice=mode;finished=started=false;remaining=60000;count=coins=0;
  stack=['rice','salmon'];queue=[recipes[0],recipes[5],recipes[2]];
  queue.forEach((_,i)=>drawTicket(i));render();tick();
}
$('menu').oncancel=e=>{e.preventDefault();if(!finished)$('resume').click()};
$('resume').onclick=()=>{until=performance.now()+remaining;$('menu').close()};
$('restart').onclick=()=>reset(false);
$('practice').onclick=()=>reset(true);
$('pause').onclick=pause;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&started)pause()});
document.addEventListener('pointerdown',e=>{
  const src=e.target.closest('[data-item],#dish');
  suppress=null;
  if(!e.isPrimary||e.button!==0||!src||!src.firstChild||$('menu').open)return;
  drag={src,id:e.pointerId,x:e.clientX,y:e.clientY};
  src.setPointerCapture(e.pointerId);
});
document.addEventListener('pointermove',e=>{
  if(!drag||e.pointerId!==drag.id)return;
  if(!drag.ghost && Math.hypot(drag.x-e.clientX,drag.y-e.clientY)>9){
    drag.ghost=drag.src.querySelector('.food').cloneNode(true);
    drag.ghost.classList.add('ghost');document.body.append(drag.ghost);
  }
  if(drag.ghost)drag.ghost.style.transform='translate('+(e.clientX-44)+'px,'+(e.clientY-68)+'px)';
});
let suppress=null;
document.addEventListener('click',e=>{if(e.detail&&suppress?.contains(e.target)){e.stopPropagation();suppress=null}},true);
document.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {ghost,src}=drag;cancelDrag();
  if(!ghost)return;
  suppress=src;setTimeout(()=>suppress=null,260);
  const target=document.elementFromPoint(e.clientX,e.clientY);
  if(src.dataset.item){if(target?.closest('#board'))add(src.dataset.item)}
  else if(target?.closest('.ticket'))serve(+target.closest('.ticket').dataset.order);
  else if(target?.closest('#serve'))serve();
});
document.addEventListener('pointercancel',cancelDrag);
reset(false);setInterval(tick,100);
