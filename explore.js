'use strict';
const $=s=>document.querySelector(s);
const page=$('#page');
const views={profile:'成员档案',pk:'成员 PK',movement:'明暗票排名变化',sim:'总选模拟器',change:'单推王变更',fans:'大粉依赖度',gifts:'999 礼物专题'};
const esc=v=>String(v??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const norm=s=>String(s??'').toLowerCase().replace(/\s/g,'');
const fmt=v=>v==null?'—':v.toLocaleString('zh-CN',{maximumFractionDigits:1});
const pct=(a,b)=>b?(100*a/b).toFixed(1)+'%':'—';
const rank=n=>n?'#'+n:'—';
const diff=n=>n==null?'—':'<span class="'+(n>0?'up':'down')+'">'+(n>0?'+':'')+fmt(n)+'</span>';
const sum=a=>a.reduce((s,n)=>s+n,0);
const link=(view,params,label)=>'<a href="#'+view+'?'+esc(new URLSearchParams(params))+'">'+esc(label)+'</a>';
const person=n=>link('profile',{name:n},n);
const metrics=items=>'<div class="metrics">'+items.map(([k,v])=>'<div>'+k+'<b>'+v+'</b></div>').join('')+'</div>';
const cell=s=>'<span>'+esc(s||'—')+'</span>';
function table(headers,rows,wrap=[],rightWrap=[]){
  if(!rows.length)return '<p>没有匹配记录</p>';
  return '<div class="scroll"><table><thead><tr>'+headers.split('|').map((h,i)=>'<th'+(wrap.includes(i)&&!rightWrap.includes(i)?' class="left"':'')+'>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map((v,i)=>'<td'+(rightWrap.includes(i)?' class="wrap supporter"':wrap.includes(i)?' class="wrap"':'')+'>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function options(arr,selected){
  return arr.map(x=>{const [v,t]=Array.isArray(x)?x:[x,x];return '<option value="'+esc(v)+'"'+(String(selected)===String(v)?' selected':'')+'>'+esc(t)+'</option>'}).join('');
}
const select=(key,label,arr,v)=>'<label>'+label+'<select data-key="'+key+'">'+options(arr,v)+'</select></label>';
const track=(v,max,dark=0)=>'<div class="track"><i style="width:'+100*v/(max||1)+'%"></i><i style="width:'+100*dark/(max||1)+'%"></i></div>';
const bar=(label,v,max,dark=0)=>'<div class="line"><span>'+label+'</span>'+track(v,max,dark)+'<strong>'+fmt(v+dark)+'</strong></div>';
const scores=new Map();
for(const y of years){
  const roster=new Map();
  annualVotes[y].members.forEach(([name,light,team],i)=>{
    if(!name)return;
    const final=finalRanks[y].get(name);
    const king=members.get(name)?.find(k=>k.year===y);
    roster.set(name,{name,y,light,team:final?.team||king?.team||team,original:final?.original||i+1,rank:final?.rank,total:final?.total,dark:final?.dark,king});
  });
  scores.set(y,roster);
}
const names=[...new Set([...scores.values()].flatMap(m=>[...m.keys()]).concat([...members.keys()]))].sort((a,b)=>a.localeCompare(b,'zh-CN'));
const all=y=>[...scores.get(y).values()];
const record=(y,n)=>scores.get(y).get(n);
const full=y=>all(y).filter(r=>r.total!=null).sort((a,b)=>a.rank-b.rank);
const support=(y,n)=>y===2026?fanLeaders[n]:n==='张倩'?annualVotes[y].top:null;
const kingText=k=>k?esc(k.alias||k.id)+(k.alias?'<small>'+esc(k.id)+'</small>':'')+(kingNote(k)?'<small>'+esc(kingNote(k))+'</small>':'')+(crossByRecord.has(k)?'<small>跨成员 · '+esc(crossByRecord.get(k).name)+'（'+crossByRecord.get(k).memberCount+' 位成员）</small>':''):'—';
let params,view,y,name;
const val=(key,fallback)=>params.get(key)||fallback;
const yearPicker=()=>select('year','年份',years,y);
function update(changes){
  for(const [k,v] of Object.entries(changes))params.set(k,v);
  location.hash=view+'?'+params;
}
function panel(controls,html){
  page.innerHTML='<h1>'+esc(views[view]||'全站搜索')+'</h1><div class="tools">'+controls+'</div>'+html;
}
function memberTable(list){
  return table('成员|年份|队伍 / 状态|终榜|官方总票|明票排名|明票|暗票|作品|单推王',list.map(([n,t])=>{
    const r=record(t,n),k=members.get(n)?.find(x=>x.year===t);
    const state=statuses.get(n)?.get(t);
    return [person(n),t,esc(state||r?.team||k?.team||'无记录'),rank(r?.rank),fmt(r?.total),rank(r?.original),fmt(r?.light),fmt(r?.dark),esc(k?.song||'—'),kingText(k)];
  }),[8],[9]);
}
function clubData(t){
  return typeof profileClubs==='undefined'?null:profileClubs[name]?.[t];
}
function clubTag(t,pos){
  const type=clubData(t)?.[1][pos];
  const label=['应援会','应援会分号','CP 应援会','其他组织','个人'][type];
  return label?'<small class="club-tag type-'+type+'">'+label+'</small>':'';
}
function clubSummary(){
  if(typeof profileClubs==='undefined')return '<p>应援会分类暂未加载。</p>';
  if(!profileClubs[name])return '';
  const columns=years.map(t=>{
    const light=record(t,name)?.light, data=clubData(t);
    if(!data)return {t,note:light==null?'暂无明票榜':light?'暂无分类':'无正票'};
    const [main,sub,cp,other,personal]=data[0],club=main+sub+cp, total=Math.round(light*10);
    return {t,share:pct(club,total),values:[club,main,sub,cp,other,personal,total-club-other-personal,total]};
  });
  const cards=columns.map(c=>'<div><small>'+c.t+' 年</small>'+(c.note?'<span>'+c.note+'</span>':
    '<strong>'+fmt(c.values[0]/10)+' 票</strong><span>'+c.share+'</span>'+track(c.values[0],c.values[7]))+'</div>').join('');
  const items=['应援会合计','其中 · 主号','其中 · 分号','其中 · CP 应援会','其他组织','已确认个人','未分类','当年明票'];
  const body=items.map((title,i)=>'<tr><th scope="row">'+title+'</th>'+columns.map(c=>
    '<td>'+(c.values?fmt(c.values[i]/10):'—')+'</td>').join('')+'</tr>').join('');
  return '<section class="club-summary"><h2>已确认的应援会明票</h2><div class="club-years">'+cards+'</div>'+
    '<details><summary>查看各类明票明细（票）</summary><table><thead><tr><th>分类</th>'+
    years.map(t=>'<th>'+t+' 年</th>').join('')+'</tr></thead><tbody>'+body+'</tbody></table></details>'+
    '<small>应援会占比按当年成员明票总数计算。仅统计已核对的明票，含前十以外记录。未分类部分可能包含其他应援会或个人投票。</small></section>';
}
const profileBranches={SNH:'SNH48',GNZ:'GNZ48',BEJ:'BEJ48',CKG:'CKG48',CGT:'CGT48',IDFT:'IDOLS FT'};
const profileTeams={S2:'SII',N2:'NII',H2:'HII',X:'X',G:'G',N3:'NIII',Z:'Z',B:'B',E:'E',C:'C',K:'K',C2:'CII',G2:'GII',YBS:'预备生'};
const historyByName=new Map(names.map(n=>[n,years.flatMap(t=>{
  const affiliation=record(t,n)?.team||members.get(n)?.find(k=>k.year===t)?.team;
  if(!affiliation)return [];
  const [branch,code]=affiliation.split('/');
  return [{branch,unit:code==='预备生'?'YBS':code}];
})]));
function profileScope(branch,unit){
  if(!Object.hasOwn(profileBranches,branch))branch='';
  const roster=names.map(n=>[n,historyByName.get(n).filter(r=>!branch||r.branch===branch)]);
  const teams=Object.entries(profileTeams).filter(([k])=>roster.some(([,rows])=>rows.some(r=>r.unit===k)))
    .map(([k,v])=>[k,k==='YBS'?v:'Team '+v]);
  if(!teams.some(([k])=>k===unit))unit='';
  const list=roster.filter(([,rows])=>rows.some(r=>!unit||r.unit===unit)).map(([n])=>n);
  return {branch,unit,teams,list};
}
function profilePicker({branch,unit,teams,list}){
  return '<div class="profile-picker">'+
    select('branch','分团',[['','全部分团'],...Object.entries(profileBranches)],branch)+
    select('unit','队伍',[['','全部队伍'],...teams],unit)+
    select('name','成员',list,name)+
    '<label class="find-name">查找<input type="search" id="find-member" autocomplete="off" placeholder="输入姓名或部分文字" aria-label="查找成员" aria-controls="member-hits" enterkeyhint="search"></label>'+
    '<button type="button" id="clear-scope">重置筛选</button></div>'+
    '<div class="picker-note"><span id="match-count" role="status">共 '+list.length+' 位成员</span> · 按三年内任一年归属筛选，保留完整档案</div>'+
    '<div id="member-hits" hidden></div>';
}
function bindProfilePicker(scope){
  const input=$('#find-member'),hits=$('#member-hits'),count=$('#match-count');
  const unitSelect=page.querySelector('[data-key=unit]');
  unitSelect.disabled=!scope.teams.length;
  function choose(n){
    input.value='';
    searchNames();
    if(n!==name)update({name:n});
  }
  function searchNames(){
    const text=norm(input.value);
    const found=text?scope.list.filter(n=>norm(n).includes(text)):[];
    found.sort((a,b)=>Number(norm(b)===text)-Number(norm(a)===text)||Number(norm(b).startsWith(text))-Number(norm(a).startsWith(text)));
    hits.hidden=!text;
    hits.innerHTML=found.map(n=>'<button type="button" data-member="'+esc(n)+'">'+esc(n)+'</button>').join('');
    count.textContent=text?'匹配 '+found.length+' / '+scope.list.length+' 位成员':'共 '+scope.list.length+' 位成员';
    if(text&&!found.length)hits.textContent=scope.branch||scope.unit?'当前筛选下没有匹配成员，可重置筛选后再查找。':'未找到成员，请检查姓名。';
  }
  input.oninput=searchNames;
  input.onkeydown=e=>{
    if(e.isComposing||e.keyCode===229)return;
    if(e.key==='Escape'){input.value='';searchNames()}
    if(e.key==='ArrowDown'&&hits.firstElementChild){e.preventDefault();hits.firstElementChild.focus()}
    if(e.key==='Enter'&&hits.firstElementChild){e.preventDefault();choose(hits.firstElementChild.dataset.member)}
  };
  hits.onclick=e=>{if(e.target.dataset.member)choose(e.target.dataset.member)};
  hits.onkeydown=e=>{
    if(e.key==='Escape'){input.focus();input.value='';searchNames();return}
    if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){
      e.preventDefault();
      const next=['ArrowDown','ArrowRight'].includes(e.key)?e.target.nextElementSibling:e.target.previousElementSibling;
      (next||input).focus();
    }
  };
  $('#clear-scope').onclick=()=>{
    if(scope.branch||scope.unit)update({branch:'',unit:'',name});
    else{input.value='';searchNames();input.focus()}
  };
}
function profile(){
  const scope=profileScope(val('branch',''),val('unit',''));
  if(!scope.list.includes(name))name=scope.list[0];
  const rows=years.map(t=>record(t,name)).filter(Boolean);
  const memberLight10=sum(rows.map(r=>Math.round(r.light*10)));
  const max=Math.max(...rows.map(r=>r.total??r.light));
  const t=rows.at(-1)?.y||2026;
  panel(profilePicker(scope)+link('pk',{names:[name,name==='张倩'?'杨冰怡':'张倩'].join(',')},'成员 PK')+
    link('sim',{name,year:t,base:record(t,name)?.total==null?'light':'official'},'模拟加减票')+
    link('gifts',{member:name,tab:'log'},'999 明细'),
    '<h2>'+esc(name)+' · 三年成绩</h2>'+memberTable(years.map(t=>[name,t]))+
    (name==='张倩'?'<p>张倩的单推王：2024、2025 年为顺顺，2026 年为 <b>霞姬</b>（荷兰正宗新疆大盘姬👛）。据补充确认，霞姬明票 1,999.9 票，暗票 2,236.2 票，合计 <b>4,236.1 票</b>（折合 ¥148,263.50）。当年明票第一仍为顺顺。</p>':'')+
    '<h2>得票变化</h2>'+rows.map(r=>bar(r.y+' 年',r.light,max,r.dark||0)).join('')+
    '<p>蓝色为明票，橙色为暗票。官方总票未公布时仅展示明票，缺失项不计为零。</p>'+
    clubSummary()+
    '<h2 id="leaders-title">三年明票贡献前十</h2>'+
    '<p>年度榜保留原昵称和名次。应援会、分号及 CP 应援会按成员合并高亮，浮窗按合计票数计算金额、占比和排名。悬停或点按昵称，查看该成员名下同名及已确认更名记录的明票合计。占比按成员同期明票总数计算。累计排名按全部已收录的非空昵称归并后计算，同票并列。</p>'+
    profileLeaders()+'<aside id="rank-tip" role="tooltip" hidden></aside>');
  bindProfilePicker(scope);
  const nicknames=page.querySelectorAll('.profile-leaders .fan-name');
  const tip=$('#rank-tip');
  const partial=typeof limitedBoards!=='undefined'&&years.some(t=>limitedBoards[t]?.includes(name));
  const pending=typeof checkedMembers!=='undefined'&&checkedMembers.includes(name);
  let frame,hideTimer;
  function highlight(anchor){
    clearTimeout(hideTimer);
    tip.classList.remove('scroll-club');
    tip.style.maxHeight='';
    const nick=profileFan(anchor?.textContent);
    for(const button of nicknames){
      button.closest('td').classList.toggle('same-nick',profileFan(button.textContent)===nick);
      if(button===anchor)button.setAttribute('aria-describedby','rank-tip');
      else button.removeAttribute('aria-describedby');
    }
    cancelAnimationFrame(frame);
    tip.hidden=!anchor;
    if(!anchor)return;
    if(nick==='应援会合计'&&typeof profileClubs==='undefined'){
      tip.innerHTML='<strong>'+esc(anchor.textContent)+'</strong>应援会统计未加载，请刷新页面。';
      const rect=anchor.getBoundingClientRect();
      tip.style.left=scrollX+8+'px';
      tip.style.top=scrollY+Math.max(8,rect.top-tip.offsetHeight-8)+'px';
      return;
    }
    const annual=years.map(t=>rankYear(t,nick));
    const total10=sum(annual.map(row=>row.votes10));
    const standing=typeof cumulativeRanks!=='undefined'&&cumulativeRanks[name]?.[total10];
    const place=standing?(standing[1]?'并列':'')+'第 '+standing[0]+' 名':'暂不可用';
    const isClub=nick==='应援会合计';
    tip.innerHTML='<strong>'+esc(isClub?anchor.textContent+' · 应援会合计':nick)+'</strong>'+annual.map(row=>row.html).join('')+
      '<footer>三年累计明票 <b>'+fmt(total10/10)+' 票</b><span class="amount">'+voteAmount(total10)+'</span></footer>'+
      '<div class="total-share">占成员三年明票（'+fmt(memberLight10/10)+' 票）<span class="share">'+pct(total10,memberLight10)+'</span></div>'+
      '<div class="total-rank">三年累计排名<b>'+place+'</b></div>'+
      (partial?'<small>部分年度仅收录前 500 名，排名仅供参考</small>':'')+
      (pending?'<small>部分年度贡献榜总票待核，排名仅供参考</small>':'')+
      (isClub?'<small>含已确认的应援会、分号及 CP 应援会，按合计排名，每票 35 元</small>':'<small>仅统计已收录明票，含已确认更名，应援会按一组排名，每票 35 元</small>');
    frame=requestAnimationFrame(()=>{
      if(!anchor.isConnected)return;
      const rect=anchor.closest('td').getBoundingClientRect();
      const width=document.documentElement.clientWidth;
      const x=Math.max(8,Math.min(width-tip.offsetWidth-8,rect.left+rect.width/2-tip.offsetWidth/2));
      if(isClub){
        const button=anchor.getBoundingClientRect();
        const room=Math.max(rect.top,innerHeight-rect.bottom)-18;
        const side=tip.offsetHeight>room&&Math.max(button.left,width-button.right)>=tip.offsetWidth+16;
        const compact=matchMedia('(hover: none)').matches||width<=485;
        const available=side||compact?innerHeight-20:room;
        tip.style.maxHeight=Math.max(130,available)+'px';
        tip.classList.toggle('scroll-club',tip.scrollHeight>tip.clientHeight+1);
        tip.scrollTop=0;
        if(side||(compact&&tip.offsetHeight>room)){
          const left=side?(button.left>width-button.right?button.left-tip.offsetWidth-8:button.right+8):x;
          tip.style.left=scrollX+left+'px';
          tip.style.top=scrollY+Math.max(8,Math.min(innerHeight-tip.offsetHeight-8,rect.top+(rect.height-tip.offsetHeight)/2))+'px';
          return;
        }
      }
      const y=rect.bottom+tip.offsetHeight+16<=innerHeight?rect.bottom+8:rect.top-tip.offsetHeight-8;
      tip.style.left=scrollX+x+'px';
      tip.style.top=scrollY+Math.max(8,y)+'px';
    });
  }
  tip.onclick=()=>highlight();
  tip.onpointerenter=()=>clearTimeout(hideTimer);
  tip.onpointerleave=e=>{if(e.pointerType==='mouse'&&tip.classList.contains('scroll-club'))highlight()};
  for(const button of nicknames){
    const show=()=>highlight(button);
    button.onpointerenter=e=>{if(e.pointerType==='mouse')show()};
    button.onpointerleave=e=>{
      if(e.pointerType!=='mouse')return;
      if(tip.classList.contains('scroll-club')&&e.relatedTarget)
        hideTimer=setTimeout(()=>highlight(),180);
      else highlight();
    };
    button.onfocus=()=>{if(button.matches(':focus-visible'))show()};
    button.onblur=()=>highlight();
    button.onclick=e=>{
      if(e.pointerType==='mouse'||!e.detail)show();
      else if(button.closest('td').classList.contains('same-nick'))highlight();
      else show();
    };
    button.onkeydown=e=>{if(e.key==='Escape')highlight()};
  }
}
const profileTop=t=>t===2026?fanLeaders[name]:profileHistory[t]?.[name];
function profileFan(nick){
  return typeof profileAliases==='undefined'?nick:(profileAliases.get(name)?.get(nick)??nick);
}
const yuanFormat=new Intl.NumberFormat('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
const voteAmount=votes10=>'¥'+yuanFormat.format(votes10*35/10);
function rankYear(t,nick){
  if(nick==='应援会合计'){
    const data=clubData(t),light=record(t,name)?.light;
    const votes10=data?sum(data[0].slice(0,3)):0;
    if(!votes10){
      const note=light==null?statuses.get(name)?.get(t)||'暂无该年度明票榜':'暂无已确认的应援会明票';
      return {html:'<section><span>'+t+' 年</span><div>'+esc(note)+'</div></section>',votes10};
    }
    const [rank,tied]=data[2];
    const detail='<div><b>'+fmt(votes10/10)+' 票</b><span class="share">'+pct(votes10,Math.round(light*10))+'</span><span>'+(tied?'并列':'')+'第 '+rank+' 名</span></div>';
    const accounts=(data[3]||[]).map(([role,account,v])=>
      '<li><span class="role-'+role+'">'+['主号','分号','CP 应援会'][role]+'</span>'+
      '<span>'+esc(account)+'</span><span>'+fmt(v/10)+' 票</span></li>').join('');
    return {html:'<section><span>'+t+' 年</span><div>'+detail+'</div><span class="amount">'+voteAmount(votes10)+'</span>'+
      (accounts?'<ul class="club-accounts" aria-label="'+t+' 年应援会明票">'+accounts+'</ul>':'')+'</section>',votes10};
  }
  const matches=[];
  (profileTop(t)||[]).forEach(([n,v],i)=>{if(profileFan(n)===nick)matches.push([i+1,v,n])});
  const available=typeof profileRanks!=='undefined';
  for(const [year,pos,rank,v,original] of available?profileRanks[name]?.[t]||[]:[]){
    const source=profileTop(year)?.[pos-1]?.[0];
    if(profileFan(source)===nick)matches.push([rank,v,original??source]);
  }
  const votes10=sum(matches.map(([,v])=>Math.round(v*10)));
  let detail;
  if(matches.length){
    const light=record(t,name)?.light;
    detail=matches.map(([pos,v,raw])=>
      (matches.length>1||name==='张倩'||raw!==nick?'<small class="original-nick">'+esc(raw)+'</small>':'')+
      '<div><b>'+fmt(v)+' 票</b><span class="share">'+pct(v,light)+'</span><span>第 '+pos+' 名</span></div>').join('');
    if(matches.length>1){
      detail+='<div class="year-sum"><b>'+fmt(votes10/10)+' 票</b><span class="share">'+pct(votes10/10,light)+'</span><span>合计</span></div>';
    }
  }else if(!record(t,name)){
    detail=esc(statuses.get(name)?.get(t)||'暂无该年度明票榜');
  }else if(!available){
    detail='前十以外的明细未加载';
  }else{
    detail=limitedBoards[t]?.includes(name)?'仅收录前 500 名，未查到对应明票':'未查到对应明票';
  }
  const amount=matches.length?'<span class="amount">'+voteAmount(votes10)+'</span>':'';
  return {html:'<section><span>'+t+' 年</span><div>'+detail+'</div>'+amount+'</section>',votes10};
}
function profileLeaders(){
  const columns=years.map(t=>{
    const r=record(t,name);
    if(!r)return {t,note:statuses.get(name)?.get(t)||'暂无该年度明票榜记录'};
    if(!r.light)return {t,note:'当年明票为 0 票，无正票贡献记录。'};
    const data=profileTop(t);
    return data?.length?{t,r,data:data.slice(0,10)}:{t,note:'暂无可核对的个人贡献明细'};
  });
  const count=Math.max(1,...columns.map(c=>c.data?.length||0));
  const rows=Array.from({length:count},(_,i)=>'<tr><th scope="row">'+(i+1)+'</th>'+columns.map(({r,data,note})=>{
    if(note)return i?'':'<td class="note" rowspan="'+count+'">'+esc(note)+'</td>';
    if(!data[i])return '<td class="note">—</td>';
    const [nick,votes]=data[i];
    return '<td><div class="contribution"><div><button type="button" class="fan-name">'+esc(nick)+'</button>'+clubTag(r.y,i+1)+'</div><b>'+fmt(votes)+'</b><span>'+pct(votes,r.light)+'</span></div></td>';
  }).join('')+'</tr>');
  return '<table class="profile-leaders" aria-labelledby="leaders-title"><thead><tr><th scope="col">名次</th>'+
    columns.map(({t,data})=>'<th scope="col">'+t+' 年'+(data&&data.length<10?'<small>共 '+data.length+' 个账号</small>':'')+
      '<div class="contribution"><span>粉丝昵称</span><span>票数</span><span>占比</span></div></th>').join('')+
    '</tr></thead><tbody>'+rows.join('')+'</tbody></table>'+
    '<div class="tools">'+columns.filter(c=>c.data&&support(c.t,name)).map(({t})=>link('fans',{year:t,name},t+' 年大粉依赖度')).join('')+'</div>';
}
function pk(){
  const picks=[...new Set(val('names','张倩,杨冰怡').split(',').filter(n=>names.includes(n)))].slice(0,5);
  for(const n of ['张倩','杨冰怡'])if(picks.length<2&&!picks.includes(n))picks.push(n);
  const controls=[...picks,...(picks.length<5?['']:[])].map((n,i)=>'<select aria-label="成员 '+(i+1)+'" data-pick="'+i+'">'+options([...(n&&picks.length<=2?[]:[['',n?'移除成员':'添加成员']]),...names.filter(s=>s===n||!picks.includes(s))],n)+'</select>').join('');
  const metric=val('metric','total');
  panel(controls+select('metric','指标',[['total','官方总票'],['light','明票'],['dark','暗票'],['rank','终榜排名']],metric),
    years.slice().reverse().map(t=>{
      const values=picks.map(n=>record(t,n)?.[metric]),max=Math.max(1,...values.filter(v=>v!=null));
      return '<h2>'+t+' 年</h2>'+picks.map((n,i)=>values[i]==null?'<p>'+person(n)+' · '+esc(statuses.get(n)?.get(t)||'未公布')+'</p>':
        metric==='rank'?'<div class="line">'+person(n)+track(67-values[i],66)+'<strong>'+rank(values[i])+'</strong></div>':bar(person(n),values[i],max)).join('')+
        memberTable(picks.map(n=>[n,t]));
    }).join(''));
  page.querySelectorAll('[data-pick]').forEach(el=>el.onchange=()=>{picks[el.dataset.pick]=el.value;update({names:picks.filter(Boolean).join(',')})});
}
function movement(){
  const list=all(y).filter(r=>r.rank).map(r=>({...r,delta:r.original-r.rank}));
  const order=val('order','rise');
  list.sort((a,b)=>order==='rise'?b.delta-a.delta:order==='fall'?a.delta-b.delta:a.rank-b.rank);
  panel(yearPicker()+select('order','排序',[['rise','上升最多'],['fall','下降最多'],['rank','终榜顺序']],order),
    metrics([['有终榜名次',list.length],['上升',list.filter(r=>r.delta>0).length],['下降',list.filter(r=>r.delta<0).length],['不变',list.filter(r=>!r.delta).length]])+
    '<p>名次变化 = 明票排名 − 官方终榜排名。正数为上升，未公布总票的成员仍保留终榜名次。</p>'+
    table('成员|明票排名|终榜|名次变化|明票|暗票|暗票占比|官方总票',list.map(r=>[person(r.name),rank(r.original),rank(r.rank),diff(r.delta),fmt(r.light),fmt(r.dark),pct(r.dark,r.total),fmt(r.total)])));
}
function change(){
  const t=y===2024?2025:y,metric=val('metric','total'),mode=val('group','全部');
  const list=[];
  for(const r of all(t)){
    const p=record(t-1,r.name);
    if(!p?.king||!r.king)continue;
    const group=same(r.king,t-1)?'连任':'更换';
    const delta=p[metric]!=null&&r[metric]!=null?r[metric]-p[metric]:null;
    list.push({p,r,group,delta});
  }
  const stats=['连任','更换'].map(g=>{
    const d=list.filter(r=>r.group===g&&r.delta!=null).map(r=>r.delta);
    return [g+' · 可比 '+d.length+' 人，平均变化',d.length?diff(sum(d)/d.length):'—'];
  });
  panel(select('year','区间',[[2025,'2024 → 2025'],[2026,'2025 → 2026']],t)+select('metric','票数',[['total','官方总票'],['light','明票']],metric)+select('group','单推王',['全部','连任','更换'],mode),
    metrics(stats)+'<p>只比较相邻两年均有单推王记录的成员。已确认改名计连任，其余不同昵称按更换统计。平均值排除缺票数者，变化不代表因果关系。</p>'+
    table('成员|判定|上年票数|当年票数|票数变化|终榜升降|上年单推王|当年单推王',list.filter(o=>mode==='全部'||mode===o.group).sort((a,b)=>(b.delta??-Infinity)-(a.delta??-Infinity)).map(({p,r,group,delta})=>
      [person(r.name),group,fmt(p[metric]),fmt(r[metric]),diff(delta),diff(p.rank&&r.rank?p.rank-r.rank:null),kingText(p.king),kingText(r.king)]),[],[6,7]));
}
function leaders(r){
  const data=support(r.y,r.name);
  return data?table('明票榜|粉丝昵称|贡献票数|占成员明票',data.slice(0,10).map(([n,v],i)=>[i+1,esc(n),fmt(v),pct(v,r.light)]),[1]):'<p>该年度暂无可核对的个人贡献明细。</p>';
}
function removed(r,num){
  return sum(support(r.y,r.name).slice(0,num).map(a=>Math.round(a[1]*10)))/10;
}
function fans(){
  const count=Number(val('count',1));
  const list=all(y).filter(r=>r.light>0&&support(y,r.name));
  const n=list.some(r=>r.name===name)?name:list[0]?.name;
  const detail=record(y,n);
  const results=list.map(r=>{
    const cut=removed(r,count);
    const left=Math.max(0,Math.round((r.light-cut)*10)/10);
    const after=1+all(y).filter(x=>x.name!==r.name&&x.light>left).length;
    return {r,cut,left,after};
  }).sort((a,b)=>b.cut/b.r.light-a.cut/a.r.light);
  panel(yearPicker()+select('count','剔除',[[1,'榜一'],[3,'前三'],[10,'前十']],count)+select('name','明细',list.map(r=>r.name),n),
    '<p>'+y+' 年有 '+list.length+' 位成员具备可核对的头部贡献明细。按明票榜账号计算，含应援会，不合并别名或暗票。每行只扣该成员的头部贡献，其余成员明票不变。</p>'+
    (detail?'<h2>'+esc(n)+' · 头部贡献占比</h2>'+metrics([1,3,10].map(i=>['前 '+i+' 名 · '+fmt(removed(detail,i))+' 票',pct(removed(detail,i),detail.light)]))+
    '<details><summary>查看前十明细</summary>'+leaders(detail)+'</details>':'')+
    table('成员明细|原明票|扣减|依赖度|剩余明票|原名次|模拟名次|升降|模拟',results.map(({r,cut,left,after})=>[
      link('fans',{year:y,count,name:r.name},r.name),fmt(r.light),fmt(cut),pct(cut,r.light)+track(cut,r.light),fmt(left),rank(r.original),rank(after),diff(r.original-after),link('sim',{year:y,name:r.name,base:'light',delta:-cut},'带入')])) );
}
function sim(){
  const base=val('base','official');
  const light=base==='light';
  const rows=(light?all(y):full(y)).map((r,i)=>({...r,initial:i+1,score:Math.round((light?r.light:r.total)*10)}));
  const selected=rows.find(r=>r.name===name)||rows[0];
  const changes=new Map();
  panel(yearPicker()+select('base','基准',[['official','官方总票 · 前 48'],['light','全榜明票']],base),
    '<p>仅在所选范围内重排，其他票数不变。同票按原顺序，最低为 0 票。实际终榜不受影响。</p>'+
    '<div class="tools"><label>成员<select id="target">'+options(rows.map(r=>r.name),selected.name)+'</select></label>'+
    '<label>增减票数<input type="number" step="0.1" id="delta" value="0"></label><button id="apply" class="primary">应用调整</button><button id="reset">全部重置</button></div>'+
    '<div class="tools" id="quick"></div><div id="result" aria-live="polite"></div>');
  const target=$('#target'),input=$('#delta');
  function render(){
    const focus=rows.find(r=>r.name===target.value);
    const ranked=rows.map(r=>({...r,scoreAfter:r.score+(changes.get(r.name)||0)})).sort((a,b)=>b.scoreAfter-a.scoreAfter);
    const pos=ranked.findIndex(r=>r.name===focus.name),current=ranked[pos];
    const cuts=[7,16,32,48];
    const adjustment=changes.get(focus.name)||0;
    const presets=[['加 5,000',adjustment+50000],['减 5,000',adjustment-50000]];
    if(focus.dark!=null&&!light)presets.push(['扣除本人暗票',-Math.round(focus.dark*10)]);
    if(support(y,focus.name))for(const count of [1,3,10])presets.push(['扣明票前 '+count,-Math.round(removed(focus,count)*10)]);
    if(y===2026&&focus.name==='张倩')presets.push(['扣除霞姬',light?-19999:-42361]);
    $('#quick').innerHTML=presets.map(([title,v])=>'<button data-delta="'+v+'">'+title+'</button>').join('');
    const crossed=ranked.filter((r,i)=>r.name!==focus.name&&(r.initial<focus.initial)!==(i<pos));
    $('#result').innerHTML=metrics([[esc(focus.name)+' · 原排名',rank(focus.initial)],['模拟名次',rank(pos+1)+' '+diff(focus.initial-pos-1)],['模拟票数',fmt(current.scoreAfter/10)],['调整人数',changes.size]])+
      (crossed.length?'<p>名次交叉：'+crossed.map(r=>person(r.name)).join('、')+'</p>':'')+
      table('圈线|模拟门槛|变化|再加多少可超过',cuts.map(i=>[rank(i),fmt(ranked[i-1].scoreAfter/10),diff((ranked[i-1].scoreAfter-rows[i-1].score)/10),pos<i?'已入围':fmt((ranked[i-1].scoreAfter-current.scoreAfter+1)/10)]))+
      '<h2>模拟排名</h2>'+table('成员|模拟排名|原排名|升降|原票数|票数调整|模拟票数',ranked.map((r,i)=>[
        '<button data-target="'+esc(r.name)+'">'+esc(r.name)+'</button>',rank(i+1),rank(r.initial),diff(r.initial-i-1),fmt(r.score/10),diff((r.scoreAfter-r.score)/10),fmt(r.scoreAfter/10)]));
    const tr=$('#result').lastElementChild.querySelectorAll('tbody tr')[pos];
    tr.classList.add('focus');
    const box=$('#result').lastElementChild;
    box.scrollTop=tr.getBoundingClientRect().top-box.getBoundingClientRect().top-box.clientHeight/2;
  }
  function apply(v){
    const r=rows.find(x=>x.name===target.value);
    const d=Math.max(-r.score,v);
    if(d)changes.set(r.name,d);else changes.delete(r.name);
    input.value=d/10;
    render();
  }
  target.onchange=()=>{input.value=(changes.get(target.value)||0)/10;render()};
  $('#apply').onclick=()=>{if(input.reportValidity())apply(Math.round(input.valueAsNumber*10)||0)};
  input.onkeydown=e=>{if(e.key==='Enter')$('#apply').click()};
  $('#reset').onclick=()=>{changes.clear();apply(0)};
  $('#quick').onclick=e=>{if(e.target.dataset.delta)apply(+e.target.dataset.delta)};
  $('#result').onclick=e=>{if(e.target.dataset.target){target.value=e.target.dataset.target;target.onchange()}};
  const initial=Number(params.get('delta'));
  apply(Number.isFinite(initial)&&selected.name===name?Math.round(initial*10):0);
}
const log=giftLog.map(([member,sender,time,type])=>({member,sender,time,type,ms:Date.parse('2026-'+time.replace(' ','T')+'+08:00')}));
function gifts(){
  const type=val('type','999'),tab=val('tab','members'),windowM=Number(val('minutes',0));
  const unit=val('unit','day'),member=val('member',''),sender=val('sender','');
  const end=val('end','2026-08-08T18:00:16');
  const stop=Date.parse(end+(end.length===16?':00':'')+'+08:00');
  const pool=tab==='log'?log:log.filter(r=>r.type===type);
  const list=pool.filter(r=>(!member||member===r.member)&&(!sender||sender===r.sender)&&r.ms<=stop);
  const within=(r,m)=>r.ms>stop-m*60000;
  const data=list.filter(r=>!windowM||within(r,windowM));
  const choose=(k,l)=>select(k,l,[['','全部'],...[...new Set(pool.map(r=>r[k]).concat(val(k,'')).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-CN'))],val(k,''));
  const tabs=[['members','成员榜'],['senders','粉丝榜'],['time','时间分布'],['sprint','截止前冲刺'],['log','逐笔明细']];
  const go=(tab,opts,label)=>link('gifts',{...Object.fromEntries(params),tab,...opts},label);
  const by=(rows,key)=>[...Map.groupBy(rows,key)].sort((a,b)=>b[1].length-a[1].length);
  const controls=select('tab','视图',tabs,tab)+(tab==='log'?'':select('type','礼物',['999','9999'],type))+choose('member','成员')+choose('sender','粉丝')+
    '<a href="#gifts">重置</a>';
  let html='<div class="tools"><label>统计终点<input data-key="end" type="datetime-local" step="1" value="'+esc(end)+'"></label>'+
    (tab==='sprint'?'':select('minutes','时段',[[0,'全部'],[1,'最后 1 分钟'],[5,'最后 5 分钟'],[30,'最后 30 分钟'],[60,'最后 1 小时']],windowM))+
    (tab==='time'?select('unit','粒度',[['day','按日'],['hour','按小时'],['minute','按分钟']],unit):'')+'</div>';
  const shown=tab==='sprint'?list.filter(r=>within(r,60)):data;
  html+=metrics([['礼物记录',shown.length],['成员',new Set(shown.map(r=>r.member)).size],['粉丝昵称',new Set(shown.map(r=>r.sender)).size]])+
    '<p>2026 年接口存档 · 北京时间，默认终点为最后一笔记录，并非核定截止时刻。按笔数统计，同昵称汇总。'+
    (shown.length?'当前记录：'+shown.at(-1).time+' 至 '+shown[0].time:'')+'</p>';
  if(tab==='sprint'){
    const slots=[1,5,30,60];
    const counts=rows=>slots.map(m=>rows.filter(r=>within(r,m)).length);
    html+='<h2>截至终点的累计笔数</h2>'+table('成员|1 分钟|5 分钟|30 分钟|1 小时',[
      ['全部',...counts(shown)],...by(shown,r=>r.member).map(([n,rows])=>[go('log',{member:n,minutes:60},n),...counts(rows)])]);
  }else if(tab==='time'){
    const buckets=[...Map.groupBy(data,r=>r.time.slice(0,{day:5,hour:8,minute:11}[unit]||5))];
    const max=Math.max(...buckets.map(x=>x[1].length));
    html+=table('时间|次数|成员数|粉丝昵称数',buckets.map(([t,rows])=>[t+(unit==='hour'?' 时':''),rows.length+track(rows.length,max),new Set(rows.map(r=>r.member)).size,new Set(rows.map(r=>r.sender)).size]));
  }else if(tab==='log'){
    html+=table('成员|粉丝昵称|投出时间|礼物',data.map(r=>[membersLink(r.member),go('senders',{sender:r.sender,type:r.type},r.sender),r.time,r.type]),[1]);
  }else{
    const m=tab==='members',key=m?'member':'sender',other=m?'sender':'member';
    const groups=by(data,r=>r[key]);
    html+=table('排名|'+(m?'成员':'粉丝昵称')+'|次数|占比|'+(m?'粉丝昵称数':'成员数')+'|最近一笔|明细',
      groups.map(([n,rows],i)=>[i+1,go(m?'senders':'members',{[key]:n},n),rows.length+track(rows.length,groups[0][1].length),pct(rows.length,data.length),new Set(rows.map(r=>r[other])).size,rows[0].time,go('log',{[key]:n},'逐笔')]),[1]);
  }
  panel(controls,html);
}
const membersLink=n=>names.includes(n)?person(n):esc(n);
function search(){
  const q=norm(val('q',''));
  $('form input').value=val('q','');
  const hit=s=>norm(s).includes(q);
  const found=names.filter(n=>hit(n)||years.some(t=>hit(record(t,n)?.team)||hit(statuses.get(n)?.get(t))));
  const works=kings.filter(k=>[k.name,k.id,k.alias,k.song,k.team,crossByRecord.get(k)?.codes,crossByRecord.get(k)?.name].some(hit));
  const giftsFound=[...Map.groupBy(log.filter(r=>hit(r.sender)||hit(r.member)),r=>r.type+'|'+r.sender).values()];
  const fansFound=[];
  for(const t of years)for(const r of all(t)){
    const entries=support(t,r.name)||[];
    entries.forEach(([n,v],i)=>{if(hit(n))fansFound.push([link('fans',{year:t,name:r.name},n),t,person(r.name),i+1,fmt(v)])});
  }
  const pages={dashboard:'总选仪表盘',comparison:'三年总选对比',indicators:'量化指标',kings:'全团单推王',zq_3year:'张倩三年对比',zq_retention:'张倩粉丝留存分析',zq_s2_analysis:'张倩 × Team SII',zq_report:'张倩历年总选分析报告'};
  const hits=[...Object.entries(views).filter(([,s])=>hit(s)).map(([v,s])=>link(v,{},s)),...Object.entries(pages).filter(([,s])=>hit(s)).map(([v,s])=>'<a href="'+v+'.html">'+s+'</a>')];
  panel('',(hits.length?'<div class="tools">'+hits.join('')+'</div>':'')+
    '<h2>成员 · '+found.length+'</h2><div class="tools">'+found.map(person).join('')+'</div>'+
    '<h2>单推王与作品 · '+works.length+'</h2>'+table('成员|年份|队伍|作品|单推王',works.map(k=>[person(k.name),k.year,esc(k.team),esc(k.song),kingText(k)]),[3],[4])+
    '<h2>明票头部贡献 · '+fansFound.length+'</h2>'+table('昵称|年份|成员|明票榜|票数',fansFound,[0])+
    '<h2>礼物 · '+giftsFound.length+'</h2>'+table('礼物|粉丝昵称|笔数|成员',giftsFound.map(a=>[a[0].type,link('gifts',{sender:a[0].sender,type:a[0].type,tab:'log'},a[0].sender),a.length,[...new Set(a.map(r=>r.member))].map(membersLink).join('、')]),[1,3]));
}
const renderers={profile,pk,movement,sim,change,fans,gifts,search};
function draw(){
  const [route,query]=location.hash.slice(1).split('?');
  params=new URLSearchParams(route?query:location.search);
  view=Object.hasOwn(renderers,route)?route:params.get('q')?'search':'profile';
  name=names.includes(params.get('name'))?params.get('name'):'张倩';
  y=years.includes(+params.get('year'))?+params.get('year'):2026;
  $('#views').innerHTML=Object.entries(views).map(([v,label])=>'<a href="#'+v+'" '+(view===v?'aria-current="page"':'')+'>'+label+'</a>').join('');
  document.title=(views[view]||'搜索')+' · SNH48 总选';
  renderers[view]();
}
page.addEventListener('change',e=>{
  const key=e.target.dataset.key;
  if(!key)return;
  if(view==='profile'&&(key==='branch'||key==='unit')){
    const scope=profileScope(page.querySelector('[data-key=branch]').value,page.querySelector('[data-key=unit]').value);
    update({branch:scope.branch,unit:scope.unit,name:scope.list.includes(name)?name:scope.list[0]});
    return;
  }
  if(key==='type'||key==='year'||key==='base')for(const k of ['member','sender','delta'])params.delete(k);
  update({[key]:e.target.value});
});
window.addEventListener('hashchange',draw);
draw();
