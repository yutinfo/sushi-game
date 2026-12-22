'use strict';
const $=id=>document.getElementById(id);
const {shops,labels,recipes,stages}=Cookbook;
const {Shift,multiplier,upgrades}=Neko;
const {icon,dish,face,work}=Art;
const types=['นิกิริ','ซูชิเบิร์นไฟ','กุงกัง','มากิโรล','เทมากิ','โอมากาเสะ'];
const moves={torch:'กดค้างแล้วปล่อยในแถบสีเขียว',wrap:'ปัดไปทางขวาเพื่อพันสาหร่าย',spread:'ปัดบนข้าวเพื่อเกลี่ย',roll:'ปัดขึ้นเพื่อม้วน',cut:'ปัดลงเพื่อหั่น',fold:'ปัดเฉียงขึ้นเพื่อพับกรวย'};
const drizzle=['sauce','mayo','spicy'];
const coin='<i class="coin">★</i> ';
const button=(name,act,cls='')=>'<button class="'+cls+'" data-do="'+act+'">'+name+'</button>';
const stars=n=>'<span class="stars">'+'★'.repeat(n)+'<em>'+'★'.repeat(3-n)+'</em></span>';
const scene=t=>'--mobileCol:'+((t-1)%2?84:16)+'%;--col:'+((t-1)%2)*100+'%;--row:'+Math.floor((t-1)/2)*50+'%';
const key='nekoJourney1';
let profile={wallet:0,stars:{},best:{},owned:[],muted:false,track:-1,record:0};
let saved=true;
try{Object.assign(profile,JSON.parse(localStorage.getItem(key))||{})}catch{saved=false}
function save(){try{localStorage.setItem(key,JSON.stringify(profile))}catch{saved=false}}
const unlocked=()=>stages.find(s=>!profile.stars[s.number])?.number||30;
const totalStars=()=>Object.values(profile.stars).reduce((a,b)=>a+b,0);
let g=null,last=0,running=false,drag=null,toastTimer,heatStart=0,heatFrame;
const modal=$('menu');
const muted=()=>profile.muted;
function playSong(){
  const track=profile.track<0?(g?.level.tier||0):profile.track;
  try{music(muted()||document.hidden||modal.open?-1:track)}catch{}
  $('sound').classList.toggle('off',muted());
}
function beep(name){if(!muted())try{sfx(name)}catch{}}
function toggle(){profile.muted=!muted();save();playSong();beep('tap')}
function close(){modal.close();modal.innerHTML=''}
function popup(html){
  modal.innerHTML=html;
  modal.showModal();modal.scrollTop=0;
  playSong();
}
const gameName='<div class="brand">Neko<span>Sushi</span></div>';
function shell(title,content){
  return '<div class="paper"><nav>'+button('‹','home','back')+'<h1>'+title+'</h1><b>'+coin+profile.wallet+'</b></nav>'+content+'</div>';
}
function lobby(dest='home',silent=false){
  stop();close();g=null;
  $('game').hidden=true;$('lobby').hidden=false;
  const root=$('lobby'),num=unlocked();
  root.className=dest;
  if(dest==='home'){
    root.innerHTML='<div class="petals">'+Array.from({length:12},(_,i)=>'<i style="--n:'+i+'"></i>').join('')+'</div>'+
      '<div class="opening"><div class="crest"><img src="cat.webp" alt="">'+gameName+
      '<strong>เส้นทางเชฟซูชิ</strong></div><div class="homeActions">'+
      button((profile.stars[30]?'เล่นอีกครั้ง':'เปิดร้าน')+' · ด่าน '+num,'play:'+num,'primary')+
      '<div class="pairs">'+button('แผนที่ร้าน','map')+button('สมุดสูตร · ฝึก','book')+
      button('อัปเกรดร้าน','store')+button('เล่นไม่สิ้นสุด','infinite')+'</div>'+
      '<div class="wallet"><span>★ '+totalStars()+' / 90</span><span>'+coin+profile.wallet+'</span>'+button('ตั้งค่า','settings')+'</div>'+
      (!saved?'<small>เบราว์เซอร์นี้ไม่อนุญาตให้บันทึกเกม</small>':'')+'</div></div>';
  }else if(dest==='map'){
    root.innerHTML=shell('เส้นทาง 6 ร้าน',shops.map((shop,i)=>
      '<article class="town" style="'+scene(i+1)+'"><h2>'+(i+1)+' · '+shop+' <small>'+types[i]+'</small></h2><div>'+
      stages.slice(i*5,i*5+5).map(s=>'<button '+(s.number>num?'disabled':'')+' class="'+(s.number===num?'current':'')+'" data-do="play:'+s.number+'">'+s.number+'<br>'+
        (s.number>num?'<small>ล็อก</small>':stars(profile.stars[s.number]||0))+'</button>').join('')+'</div></article>').join(''));
  }else if(dest==='book'){
    root.innerHTML=shell('สมุดสูตร', '<p>แตะเมนูเพื่อดูวิธีทำและฝึกได้ทุกสูตร</p>'+shops.map((name,i)=>
      '<h2>'+(i+1)+' · '+types[i]+'</h2><div class="bookGrid">'+recipes.slice(i*5,i*5+5).map(r=>
        button(dish(r)+'<span>'+r.name+'</span>','recipe:'+r.id)).join('')+'</div>').join(''));
  }else if(dest==='store'){
    root.innerHTML=shell('อัปเกรดร้าน','<p>ซื้อครั้งเดียว ใช้ได้ทุกร้านยกเว้นโหมดฝึก</p>'+Object.entries(upgrades).map(([id,[name,desc,price,item]])=>
      '<div class="product">'+icon(item)+'<div>'+name+'<small>'+desc+'</small></div>'+
      (profile.owned.includes(id)?'<b>มีแล้ว</b>':'<button data-do="buy:'+id+'" '+(price>profile.wallet?'disabled':'')+'>'+coin+price+'</button>')+'</div>').join(''));
  }
  root.scrollTop=0;
  if(dest==='map')root.querySelector('.current')?.scrollIntoView({block:'center'});
  if(!silent)playSong();
}
function settings(){
  popup('<h2>ตั้งค่า</h2>'+button('เสียงทั้งหมด · '+(muted()?'ปิด':'เปิด'),'toggle')+
    '<label>เพลงในร้าน<select id="musicChoice">'+['ตามฉาก','เพลงหลัก',...shops].map((v,i)=>'<option value="'+(i-1)+'" '+(profile.track===i-1?'selected':'')+'>'+v+'</option>').join('')+'</select></label>'+
    '<p>บันทึกดาวและเหรียญไว้ในเบราว์เซอร์นี้</p>'+button('เสร็จ','dismiss','primary'));
  $('musicChoice').onchange=e=>{profile.track=+e.target.value;save()};
}
function goals(s){
  return '<p>'+shops[s.tier-1]+' · '+s.seconds+' วินาที</p><div class="goals">'+[1,1.4,1.8].map((v,i)=>'<div>'+stars(i+1)+'<br>'+Math.ceil(s.target*v-1e-8)+'</div>').join('')+'</div><p>3 ดาวต้องไม่มีลูกค้ากลับก่อน</p>';
}
function preview(n){
  const s=stages[n-1];if(n>unlocked())return;
  popup('<h2>ด่าน '+n+' · '+types[s.tier-1]+'</h2>'+goals(s)+
    '<div class="samples">'+s.pool.map(id=>recipes.find(r=>r.id===id)).filter(r=>r.tier===s.tier).map(dish).join('')+'</div>'+
    '<p>'+['แตะวัตถุดิบตามลำดับ แล้วเสิร์ฟให้แมว','ราดซอสหรือกดเบิร์นไฟให้พอดี','พันสาหร่ายรอบข้าวก่อนใส่หน้า','เกลี่ยข้าว ใส่ไส้ แล้วม้วนและหั่น','ใส่ไส้ก่อนพับกรวยและตกแต่ง','จัดทีละชิ้นตามลำดับ รับเงินเมื่อครบเซต'][s.tier-1]+'</p>'+
    (profile.best[n]?'<p>สถิติ '+profile.best[n]+' เหรียญ</p>':'')+button('เริ่มด่าน '+n,'start:'+n,'primary')+button('กลับ','dismiss'));
}
function recipePage(id){
  const r=recipes.find(x=>x.id===id);
  popup('<div class="sample">'+dish(r)+'</div><h2>'+r.name+'</h2><p>'+coin+r.price+'</p><ol>'+
    r.steps.map(k=>'<li>'+labels[k]+(moves[k]?' · '+moves[k]:'')+'</li>').join('')+'</ol>'+button('ลองทำจานนี้','train:'+id,'primary')+button('กลับ','dismiss'));
}
function start(n,mode='story',r){
  stop();close();g=new Shift(n,mode,profile.owned,r);
  $('lobby').hidden=true;$('game').hidden=false;
  $('game').style.cssText=scene(g.level.tier);
  $('weather').className='weather'+g.level.tier;
  $('weather').innerHTML=Array.from({length:14},(_,i)=>'<i style="--n:'+i+'"></i>').join('');
  $('game').classList.toggle('lucky',g.owned.includes('lamp'));
  $('game').classList.toggle('training',mode==='practice');
  $('level').textContent=mode==='story'?'ด่าน '+n:mode==='practice'?'ฝึก':'∞ '+(3-g.lost)+' ใจ';
  render();resume(false);
}
function stop(){
  running=false;cancelDrag();clearHeat();clearTimeout(toastTimer);
}
function resume(refresh=true){
  close();last=performance.now();running=true;playSong();
  if(refresh)hint();
}
function pause(){
  if(!running)return;
  tick();if(!running)return;
  stop();
  popup('<h2>พักครัว</h2>'+(g.mode==='story'?goals(g.level):'')+
    '<p>'+g.served+' จาน · '+g.coins+' เหรียญ · คอมโบ '+g.combo+'</p>'+
    '<p>เลือกใบสั่งเพื่อสลับจานได้ งานที่ทำไว้ยังอยู่</p>'+
    button('เล่นต่อ','resume','primary')+button('เริ่มใหม่','again')+
    button(g.mode==='practice'?'กลับสมุดสูตร':'กลับหน้าแรก · ออกจากรอบนี้',g.mode==='practice'?'book':'home'));
}
function finish(){
  if(!running)return;
  stop();g.done=true;
  const n=g.level.number,practice=g.mode==='practice',story=g.mode==='story';
  if(!practice){
    profile.wallet+=g.coins;
    if(story){
      profile.stars[n]=Math.max(profile.stars[n]||0,g.stars);
      profile.best[n]=Math.max(profile.best[n]||0,g.coins);
    }else profile.record=Math.max(profile.record,g.coins);
    save();
  }
  beep(practice||g.stars?'serve':'end');
  const title=practice?'ฝึกสำเร็จ!':!story?'ปิดร้านแล้ว':!g.stars?'อีกนิดเดียว':n===30?'ปรมาจารย์ซูชิ!':'ผ่านด่าน '+n+'!';
  popup('<div class="sample">'+(practice?dish(g.training):face(story&&!g.stars?8:6))+'</div><h2>'+title+'</h2>'+
    (story?'<div class="big">'+stars(g.stars)+'</div><p>'+g.coins+' / '+g.level.target+' เหรียญ · ลูกค้ากลับ '+g.lost+' คน</p>':'')+
    (practice?'<p>'+g.training.name+'</p>':'<p>'+g.served+' จาน · คอมโบสูงสุด '+g.peak+'<br>รับเพิ่ม '+g.coins+' เหรียญ'+(!story?' · สถิติ '+profile.record:'')+'</p>')+
    (story&&g.stars&&n<30?button('ด่านถัดไป','play:'+(n+1),'primary'):'')+
    button('เล่นอีกครั้ง','again')+button(practice?'เลือกเมนูอื่น':'แผนที่ร้าน',practice?'book':'map')+button('หน้าแรก','home'));
}
function dispatch(cmd){
  const [a,v]=cmd.split(':');beep('tap');
  if(['map','store','book','home'].includes(a))return lobby(a);
  if(a==='dismiss'){if(g?.done)return finishMenu();close();playSong();return}
  if(a==='play')return preview(+v);
  if(a==='start')return start(+v);
  if(a==='recipe')return recipePage(v);
  if(a==='settings')return settings();
  if(a==='toggle'){toggle();return settings()}
  if(a==='train'){const r=recipes.find(r=>r.id===v);return start(5*r.tier,'practice',r)}
  if(a==='infinite')return popup('<h2>เล่นไม่สิ้นสุด</h2><p>ลูกค้ากลับครบ 3 คนจบรอบ<br>สถิติ '+profile.record+' เหรียญ</p>'+shops.map((name,i)=>button(name,'endless:'+(i*5+5))).join('')+button('กลับ','dismiss'));
  if(a==='endless')return start(+v,'endless');
  if(a==='again')return start(g.level.number,g.mode,g.training);
  if(a==='resume')return resume();
  if(a==='buy'){
    const price=upgrades[v][2];
    if(profile.wallet>=price&&!profile.owned.includes(v)){
      profile.wallet-=price;profile.owned.push(v);save();beep('serve');lobby('store');
    }
  }
}
function finishMenu(){lobby('map')}
document.addEventListener('click',e=>{
  const cmd=e.target.closest('[data-do]')?.dataset.do;
  if(cmd)dispatch(cmd);
});
modal.oncancel=e=>{e.preventDefault();if(g&&!g.done)resume();else dispatch('dismiss')};
$('pause').onclick=$('level').onclick=pause;
$('sound').onclick=toggle;
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause();playSong()});


// Only the active ticket controls the tray. Each customer retains their own work in progress.
function tray(){
  const o=g.order;
  if(o.tray?.index===o.index)return o.tray.items;
  const keys=g.recipe.steps.filter(k=>!moves[k]);
  // Keep familiar stations stable, including a fixed rice slot in every shop.
  const base=['rice','salmon','tuna','egg','shrimp','squid'];
  const available=recipes.filter(r=>g.level.pool.includes(r.id)&&r.tier===g.recipe.tier);
  const stock=[...new Set([...available.flatMap(r=>r.steps),...base])].filter(k=>!moves[k]);
  for(const item of stock)if(keys.length<5&&!keys.includes(item))keys.push(item);
  const order=['rice','nori',...stock];
  const items=keys.sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  o.tray={index:o.index,items};return items;
}
function tickets(){
  $('orders').innerHTML=g.orders.map((o,i)=>{
    const r=o.list[o.index],count=o.list.length;
    return '<button class="ticket '+(g.active===i?'selected':'')+'" data-order="'+i+'" aria-pressed="'+(g.active===i)+'">'+
      '<div class="guest">'+face(o.cat)+'</div><b>'+(o.vip?'VIP ':o.rush?'ด่วน ':'')+(count>1?'เซต '+(o.index+1)+'/'+count:r.name)+'</b>'+dish(r)+
      '<small>'+coin+o.list.reduce((sum,x)=>sum+x.price,0)+'</small><div class="patience"><i></i></div></button>';
  }).join('');
  $('orders').style.setProperty('--slots',g.orders.length);
  clock();
}
function clock(){
  const seconds=Math.ceil(g.time);
  $('time').textContent=Number.isFinite(seconds)?Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0'):'∞';
  $('timer').classList.toggle('urgent',seconds<=10);
  $('progress').style.width=(Number.isFinite(seconds)?g.time/g.level.seconds*100:100)+'%';
  if(g.mode==='endless')$('level').textContent='∞ '+(3-g.lost)+' ใจ';
  g.orders.forEach((o,i)=>{
    const el=$('orders').children[i],fraction=o.left/o.max;
    el.querySelector('.patience i').style.transform='scaleX('+fraction+')';
    const mood=fraction<.14?8:fraction<.32?7:o.cat;
    if(+el.dataset.mood!==mood){
      el.querySelector('.guest').innerHTML=face(mood);
      el.dataset.mood=mood;
    }
    el.classList.toggle('late',fraction<.32);
  });
}
function hint(){
  if(!g)return;
  const k=g.next;
  $('hint').textContent=!k?(g.order.list.length>1?'พร้อมจัดลงเซตแล้ว':'พร้อมเสิร์ฟแล้ว!'):
    moves[k]|| (drizzle.includes(k)?'แตะซอส หรือลากขวดผ่านจาน':g.served===0&&g.order.step===0?'แตะหรือลาก'+labels[k]+' ลงบนจาน':'ขั้นต่อไป · '+labels[k]);
}
function notify(msg){
  clearTimeout(toastTimer);$('hint').textContent=msg;toastTimer=setTimeout(hint,1350);
}
function render(){
  clearTimeout(toastTimer);
  const r=g.recipe,o=g.order,k=g.next,s=g.level;
  $('score').textContent=g.coins+(g.mode==='story'?'/'+s.target:'');
  tickets();
  $('recipe').innerHTML='<div><b>'+r.name+'</b><small>'+(o.vip?'VIP ×1.5':o.rush?'ด่วน ×1.25':g.combo>=3?'คอมโบ '+g.combo+' ×'+multiplier(g.combo):'ขั้น '+Math.min(o.step+1,r.steps.length)+'/'+r.steps.length)+'</small></div>'+
    '<div class="sequence">'+r.steps.map((step,i)=>'<span class="'+(i<o.step?'past':i===o.step?'now':'')+'">'+(i<o.step?'✓ ':'')+labels[step]+'</span>').join('')+'</div>';
  const seq=$('recipe').lastChild;
  seq.scrollLeft=(seq.querySelector('.now')?.offsetLeft??seq.scrollWidth)-seq.clientWidth*.25;
  const keys=tray();
  $('bins').style.gridTemplateColumns='repeat('+keys.length+',minmax(0,1fr))';
  $('bins').innerHTML=keys.map(key=>'<button class="'+(key===k&&(g.mode==='practice'||s.number<=3)?'suggest':'')+'" data-item="'+key+'"><div>'+icon(key)+'</div>'+labels[key]+'</button>').join('');
  $('dish').innerHTML=work(r,o.step);
  $('plate').classList.toggle('rolling',['maki','cone'].includes(r.kind)&&o.step>0&&!!k&&!r.steps.slice(0,o.step).includes('fold'));
  $('action').innerHTML=o.list.length>1?o.list.map((it,i)=>'<span class="'+(i<o.index?'setDone':i===o.index?'currentPart':'')+'">'+dish(it)+'</span>').join(''):'';
  $('undo').disabled=!o.step||(o.step===1&&r.steps[0]==='rice'&&g.owned.includes('cooker'));
  $('serve').disabled=!!k&&!moves[k];
  $('serve').innerHTML=!k?'<svg><use href="#bell"/></svg>'+(o.index<o.list.length-1?'จัดลงเซต':'เสิร์ฟ'):moves[k]?(k==='torch'?'กดค้างเบิร์นไฟ':k==='cut'?'หั่น · '+(o.slices||0)+'/'+cuts():labels[k]):'เสิร์ฟ';
  $('serve').classList.toggle('tool',!!moves[k]);
  hint();
}
function tick(){
  if(!running)return;
  const now=performance.now(),seconds=(now-last)/1000;last=now;
  const note=g.advance(seconds);
  if(g.done)return finish();
  if(note){cancelDrag();clearHeat();render();notify(note);beep('wrong')}
  else clock();
}
function wrong(msg){
  g.combo=0;render();beep('wrong');notify(msg);
  $('plate').animate([{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'none'}],180);
}
function cuts(){return g.owned.includes('knife')?1:3}
function step(k){
  const before=g.order;tick();if(!running||g.order!==before)return;
  if(!g.next)return notify('จานนี้พร้อมแล้ว แตะเสิร์ฟ');
  if(g.next!==k)return wrong('ลองอีกครั้ง · '+labels[g.next]);
  if(k==='cut'){
    g.order.slices=(g.order.slices||0)+1;
    $('board').animate([{transform:'translateY(3px)'},{transform:'none'}],130);
    if(g.order.slices<cuts()){beep('tap');render();return}
    g.order.slices=0;
  }
  g.step(k);beep('tap');render();
  if(moves[k]||drizzle.includes(k))$('dish').animate([{transform:k==='roll'?'rotateX(120deg)':k==='fold'?'rotate(-35deg) scale(.7)':'scale(.74)'},{transform:'none'}],300);
}
function serve(index=g.active){
  tick();if(!running)return;
  if(index!==g.active)return wrong('ส่งให้ลูกค้าที่เลือกไว้ก่อนนะ');
  if(g.next)return notify('ยังขาด '+labels[g.next]);
  const el=$('orders').children[index],from=$('dish').getBoundingClientRect(),to=el.getBoundingClientRect();
  const fly=$('dish').firstElementChild.cloneNode(true);
  Object.assign(fly.style,{position:'fixed',left:from.x+'px',top:from.y+'px',width:from.width+'px',height:from.height+'px',zIndex:9});
  document.body.append(fly);
  fly.animate([{transform:'none'},{transform:'translate('+(to.x+to.width/2-from.x-from.width/2)+'px,'+(to.y+to.height/2-from.y-from.height/2)+'px) scale(.35)',opacity:0}],350).onfinish=()=>fly.remove();
  const result=g.serve();beep('serve');
  if(g.done)return finish();
  render();
  notify(result.part?'จัดเซตแล้ว '+g.order.index+'/'+g.order.list.length+' ชิ้น':'+'+result.amount+' เหรียญ · คอมโบ '+g.combo+(result.rate>1?' ×'+result.rate:''));
}
function clearHeat(){
  cancelAnimationFrame(heatFrame);heatStart=0;$('meter').hidden=true;
}
function heatLimit(){return g.owned.includes('burner')?2.45:1.45}
function startHeat(){
  if(!running||heatStart||g.next!=='torch')return;
  heatStart=performance.now();$('meter').hidden=false;
  const m=$('meter');
  m.style.setProperty('--ready',(.55/heatLimit()*100)+'%');
  function frame(){
    if(!heatStart)return;
    const t=(performance.now()-heatStart)/1000;
    m.firstChild.style.left=Math.min(100,t/heatLimit()*100)+'%';
    if(t>=heatLimit()){endHeat();return}
    heatFrame=requestAnimationFrame(frame);
  }
  frame();
}
function endHeat(){
  if(!heatStart)return;
  const time=(performance.now()-heatStart)/1000;clearHeat();
  if(time>=heatLimit()){
    g.order.step=0;g.order.slices=0;g.prep(g.active);wrong('ไหม้แล้ว! เริ่มจานนี้ใหม่');
  }else if(time<.55)notify('กดค้างจนถึงสีเขียวแล้วปล่อย');
  else step('torch');
}
$('undo').onclick=()=>{
  if(!running||heatStart)return;
  if(g.order.slices)g.order.slices=0;else g.undo();
  beep('tap');render();
};
$('orders').onclick=e=>{
  const el=e.target.closest('[data-order]');
  if(!el||!running||heatStart)return;
  const i=+el.dataset.order;
  if(i===g.active&&!g.next)return serve();
  g.active=i;beep('tap');render();
};
$('bins').onclick=e=>{
  const target=e.target.closest('[data-item]');
  if(target&&!heatStart)step(target.dataset.item);
};
$('serve').onclick=()=>{
  if(!running)return;
  if(!g.next)serve();
  else if(g.next==='torch')notify(moves.torch);
  else if(moves[g.next])step(g.next);
};
function cancelDrag(){drag?.ghost?.remove();drag=null}
let blockClick=false;
document.addEventListener('click',e=>{
  if(blockClick&&e.detail){blockClick=false;e.preventDefault();e.stopImmediatePropagation()}
},true);
document.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  blockClick=false;
  if(!running)return;
  const src=e.target.closest('[data-item],#board,#serve');
  if(!src||src.disabled)return;
  if(src.id==='serve'&&g.next!=='torch')return;
  src.setPointerCapture(e.pointerId);
  drag={src,id:e.pointerId,x:e.clientX,y:e.clientY,order:g.order,key:g.next};
  if((src.id==='serve'||src.id==='board')&&g.next==='torch')startHeat();
});
document.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId||heatStart)return;
  if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)>9)drag.moved=true;
  if(!drag.moved)return;
  const onBoard=drag.src.id==='board';
  if(onBoard&&g.next)return;
  if(!drag.ghost){
    drag.ghost=drag.src.querySelector('.food')?.cloneNode(true);
    if(!drag.ghost)return;
    drag.ghost.classList.add('ghost');document.body.append(drag.ghost);
  }
  drag.ghost.style.transform='translate('+(e.clientX-44)+'px,'+(e.clientY-68)+'px)';
});
document.addEventListener('pointerup',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const {src,x,y,moved,order,key}=drag;cancelDrag();
  if(!running||g.order!==order||key!==g.next)return;
  if(heatStart){blockClick=true;endHeat();return}
  if(!moved)return;
  blockClick=true;
  const target=document.elementFromPoint(e.clientX,e.clientY);
  if(src.dataset.item){if(target?.closest('#board'))step(src.dataset.item);return}
  if(!key){
    if(target?.closest('.ticket'))serve(+target.closest('.ticket').dataset.order);
    else if(target?.closest('#serve'))serve();
    return;
  }
  const dx=e.clientX-x,dy=e.clientY-y;
  if(({roll:dy<-25,spread:Math.hypot(dx,dy)>38,fold:dy<-18&&Math.abs(dx)>15,wrap:dx>30,cut:dy>22})[key]||
    (drizzle.includes(key)&&Math.abs(dx)>26))step(key);
});
document.addEventListener('pointercancel',()=>{cancelDrag();clearHeat()});
$('serve').onkeydown=e=>{if(g.next==='torch'&&[' ','Enter'].includes(e.key)){e.preventDefault();if(!e.repeat)startHeat()}};
$('serve').onkeyup=e=>{if(heatStart&&[' ','Enter'].includes(e.key)){e.preventDefault();endHeat()}};
window.addEventListener('blur',()=>{if(heatStart)clearHeat()});
lobby('home',true);
setInterval(tick,100);
