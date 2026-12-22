// Rules are independent of the interface and clock. Time values are seconds of active play.
(() => {
  const {recipes,stages}=globalThis.Cookbook;
  const pick=list=>list[Math.floor(Math.random()*list.length)];
  const multiplier=n=>n>=20?3:n>=10?2:n>=5?1.5:n>=3?1.2:1;
  const upgrades={
    cooker:['หม้อหุงข้าว','เตรียมข้าวอัตโนมัติเมื่อเริ่มจาน',75,'rice'],
    knife:['มีดเชฟ','หั่นมากิครั้งเดียวได้ทุกชิ้น',180,'knife'],
    burner:['หัวพ่นไฟ','เพิ่มช่วงเบิร์นพอดีอีก 1 วินาที',130,'flame'],
    mat:['โต๊ะเตรียมอาหาร','ลูกค้ารอเพิ่มอีก 8 วินาที',240,'nori'],
    helper:['ผู้ช่วยแมว','ช่วยดึงลูกค้าที่จะไปกลับมา 1 ครั้งต่อรอบ',350,'cat'],
    lamp:['โคมมงคล','ตกแต่งร้านและรับทิปเพิ่ม 10%',450,'egg-roll']
  };
  class Shift {
    constructor(number,mode='story',owned=[],training){
      this.level=stages[number-1];
      this.mode=mode;
      this.owned=mode==='practice'?[]:owned;
      this.training=training;
      this.time=mode==='story'?this.level.seconds:Infinity;
      this.coins=this.combo=this.peak=this.lost=this.served=this.active=this.serial=0;
      this.rescued=this.done=false;
      this.orders=[];
      for(let i=0;i<(mode==='practice'?1:this.level.slots);i++)this.replace(i,true);
    }
    get order(){return this.orders[this.active]}
    get recipe(){return this.order.list[this.order.index]}
    get next(){return this.recipe.steps[this.order.step]}
    get stars(){
      const ratio=this.coins/this.level.target;
      return ratio>=1.8&&!this.lost?3:ratio>=1.4?2:ratio>=1?1:0;
    }
    replace(i,initial=false){
      const {tier,day,patience,pool,slots}=this.level;
      const available=recipes.filter(r=>pool.includes(r.id));
      const current=available.filter(r=>r.tier===tier);
      const seen=this.orders.map(o=>o.list[o.index]);
      let options=current.filter(r=>!seen.includes(r));
      if(tier<6&&(!options.length||(!initial&&tier>1&&Math.random()<.17))){
        options=available.filter(r=>!seen.includes(r));
      }
      const lead=this.training||(initial&&i===0?(day===1?current[0]:current.at(-1)):pick(options.length?options:current));
      const list=[lead];
      if(tier===6&&this.mode!=='practice'){
        const size=[3,3,4,5,6][day-1];
        while(list.length<size){
          const candidates=available.filter(r=>!list.includes(r) && r.tier>=(list.length===1?6:3));
          list.push(day===1&&list.length===2?recipes[24]:pick(candidates));
        }
      }
      const id=this.serial++;
      const vip=tier>=2 && (id+1)%5===0;
      const rush=tier>=3 && !vip && id%7===3;
      const max=(patience+(this.owned.includes('mat')?8:0))*(rush?.8:1)
        +(initial?i:slots-1)*(tier===6?18:2.5);
      this.orders[i]={id,list,index:0,step:0,vip,rush,max,left:max,cat:vip?6:id%6};
      this.prep(i);
    }
    prep(i){
      const o=this.orders[i];
      if(this.owned.includes('cooker')&&o.list[o.index].steps[o.step]==='rice')o.step++;
    }
    step(key){
      if(this.done||!key)return false;
      if(key!==this.next){this.combo=0;return false}
      this.order.step++;
      this.prep(this.active);
      return true;
    }
    undo(){
      if(this.done)return;
      const o=this.order;
      if(o.step===1&&this.owned.includes('cooker')&&this.recipe.steps[0]==='rice')return;
      if(o.step)o.step--;
      if(o.step&&this.owned.includes('cooker')&&this.next==='rice')o.step--;
    }
    serve(){
      if(this.done||this.next)return;
      const o=this.order;
      this.served++;
      this.peak=Math.max(this.peak,++this.combo);
      const rate=multiplier(this.combo);
      if(++o.index<o.list.length){
        o.step=0;this.prep(this.active);
        return {part:true,rate};
      }
      const amount=Math.round(o.list.reduce((v,r)=>v+r.price,0)*rate*
        (o.vip?1.5:o.rush?1.25:1)*(this.owned.includes('lamp')?1.1:1));
      this.coins+=amount;
      if(this.mode==='practice'){this.done=true;return {amount,rate}}
      this.replace(this.active);
      this.active=this.orders.reduce((a,x,i)=>x.left<this.orders[a].left?i:a,0);
      return {amount,rate};
    }
    advance(seconds){
      if(this.done||this.mode==='practice')return;
      this.time=Math.max(0,this.time-seconds);
      if(!this.time){this.done=true;return}
      let notice;
      this.orders.forEach((o,i)=>{
        if(this.done)return;
        if((o.left-=seconds)>0)return;
        if(!this.rescued&&this.owned.includes('helper')){
          this.rescued=true;o.left=o.max;notice='ผู้ช่วยแมวรั้งลูกค้าไว้ได้!';return;
        }
        this.lost++;this.combo=0;this.replace(i);notice='ลูกค้ากลับแล้ว · รับใบสั่งใหม่';
        if(this.mode==='endless'&&this.lost>=3)this.done=true;
      });
      return notice;
    }
  }
  globalThis.Neko={Shift,upgrades,multiplier};
})();
