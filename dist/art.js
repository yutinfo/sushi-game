// CSS atlas coordinates are relative to the source sheets, independent of export resolution.
(() => {
  const pantry='shrimp squid salmonroe avocado cucumber nori crab eel tempura mayo uni scallion gunkan maki cone seared'.split(' ');
  const extras='cheese sesame salad spicy wasabi pickle tofu radish carrot octopus mackerel shiso ebi ika knife flame'.split(' ');
  const tile=(sheet,n,c,style='')=>'<span class="food '+sheet+'"><i style="background-image:url('+sheet+'.webp);background-size:'+c*100+'%;background-position:'+100*(n%c)/(c-1)+'% '+100*Math.floor(n/c)/(c-1)+'%;'+style+'"></i></span>';
  function icon(key){
    if(key==='roe')return tile('pantry',2,4,'filter:hue-rotate(12deg);scale:.8');
    if(pantry.includes(key))return tile('pantry',pantry.indexOf(key),4);
    if(extras.includes(key))return tile('extras',extras.indexOf(key),4);
    return '<span class="food"><img draggable="false" alt="" src="'+key+'.webp"></span>';
  }
  function dish(r){
    const idx=Cookbook.recipes.indexOf(r);
    if(idx<5)return icon(['salmon-roll','tuna-roll','egg-roll','ebi','ika'][idx]);
    const n=idx-5,row=Math.floor(n/5),col=n%5;
    const top=[0,245,493,715,966][row],h=[244,248,222,251,270][row];
    const x=[0,268,511,752,997,1254];
    const w=x[col+1]-x[col];
    return tile('sushi',n,5,'background-size:'+125400/w+'% '+125400/h+'%;background-position:'+100*x[col]/(1254-w)+'% '+100*top/(1254-h)+'%');
  }
  function work(r,n){
    if(!n)return '';
    if(n===r.steps.length)return dish(r);
    const done=r.steps.slice(0,n);
    if(done.includes('cut'))return icon('maki');
    if(done.includes('roll'))return '<span class="log"></span>';
    if(done.includes('fold'))return icon('cone');
    if(r.kind==='nigiri'){
      if(n===1)return icon('rice');
      let top=done[1],base=['salmon','tuna','egg'].includes(top)?icon(top+'-roll'):
        top==='shrimp'?icon('ebi'):top==='squid'?icon('ika'):icon('rice')+'<span class="fish">'+icon(top)+'</span>';
      return '<span class="layers '+(done.includes('torch')?'seared':'')+'">'+base+(n>2&&done.at(-1)!=='torch'?'<span class="garnish">'+icon(done.at(-1))+'</span>':'')+'</span>';
    }
    if(r.kind==='gunkan')return n===1?icon('rice'):'<span class="boat">'+(n>2?icon(done[2]):icon('rice'))+'</span>';
    const filling=done.slice(3).filter(x=>x!=='torch');
    return '<div class="mat"><div class="sheet '+(n>=3?'spread':'')+'">'+
       (n===2?icon('rice'):filling.map(icon).join(''))+'</div></div>';
  }
  globalThis.Art={icon,dish,work,face:n=>tile('guests',n,3)};
})();
