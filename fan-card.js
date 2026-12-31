(()=>{
  const card=document.getElementById('fan-card');
  const fans=new Map(crossFans.map(f=>[f.codes.split(' ')[0],f]));
  let active, pinned=false, timer;
  function close(){
    clearTimeout(timer);
    active?.setAttribute('aria-expanded','false');
    active=null;
    pinned=false;
    card.hidden=true;
  }
  function show(button){
    clearTimeout(timer);
    if(active===button)return;
    close();
    active=button;
    const code=button.dataset.fan,fan=fans.get(code);
    card.querySelector('strong').textContent=fan.name;
    const content=card.querySelector('div');
    content.replaceChildren();
    for(const [year] of fan.entries){
      const targets=crossTargets[code][year];
      const group=document.createElement('dl');
      function add(tag,text,cls=''){
        const item=document.createElement(tag);
        item.className=cls;
        item.textContent=text;
        group.append(item);
      }
      add('dt',[...new Set(fan.rows.filter(r=>r.year===year).map(r=>r.id))].join(' / '),'year');
      const time=document.createElement('time');
      time.textContent=year+' 年';
      group.lastElementChild.prepend(time);
      add('dt','担任单推王','king');
      add('dd',fan.rows.filter(r=>r.year===year).map(r=>
        r.name+(kingNote(r)?'（'+kingNote(r)+'）':'')).join('、'),'king');
      const alias=voteAliases[year]?.[code];
      if(alias){
        add('dt','已确认明票昵称');
        add('dd',alias,'alias');
      }
      add('dt',alias?'明票投给':'同名明票投给');
      add('dd',targets.length?targets.join('、'):'未匹配到同名明票');
      content.append(group);
    }
    button.setAttribute('aria-expanded','true');
    card.hidden=false;
    card.scrollTop=0;
    const r=button.getBoundingClientRect(),w=card.offsetWidth,h=card.offsetHeight;
    const clamp=(x,max)=>Math.max(12,Math.min(x,max-12));
    let x=r.left,y=r.bottom+8;
    if(y+h>innerHeight-12){
      if(r.top>h+20)y=r.top-h-8;
      else if(r.right+w+20<innerWidth)x=r.right+8;
      else if(r.left>w+20)x=r.left-w-8;
    }
    card.style.left=clamp(x,innerWidth-w)+'px';
    card.style.top=clamp(y,innerHeight-h)+'px';
  }
  document.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||pinned)return;
    const button=e.target.closest('.fan-name');
    if(button)show(button);
    else if(card.contains(e.target))clearTimeout(timer);
  });
  document.addEventListener('pointerout',e=>{
    if(active&&!pinned&&e.pointerType==='mouse'&&(active.contains(e.target)||card.contains(e.target))){
      clearTimeout(timer);
      timer=setTimeout(close,220);
    }
  });
  document.addEventListener('focusin',e=>{
    if(e.target.matches('.fan-name')&&e.target.matches(':focus-visible'))show(e.target);
    else if(active&&!card.contains(e.target)&&e.target!==active)close();
  });
  document.addEventListener('click',e=>{
    const button=e.target.closest('.fan-name');
    if(button){
      if(active===button&&pinned)return close();
      show(button);
      pinned=true;
    }else if(!card.contains(e.target)||e.target.closest('button'))close();
  });
  document.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  window.addEventListener('resize',close);
  window.addEventListener('scroll',close);
  document.querySelector('form').addEventListener('input',close);
})();
