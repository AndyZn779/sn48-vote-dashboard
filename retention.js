// XOX48 matched cohorts: bits denote positive votes in 2024, 2025, 2026.
// Values stay in tenths until formatted. Only selected leaders need names.
const groups = {
  "100": {"count":196,"votes":[25431,0,0]},
  "101": {"count":5,"votes":[440,0,173]},
  "110": {"count":31,"votes":[8166,9192,0]},
  "111": {"count":26,"votes":[50560,80031,69996]},
  "011": {"count":42,"votes":[0,57869,58268]},
  "010": {"count":209,"votes":[0,15844,0]},
  "001": {"count":206,"votes":[0,0,64434]}
};
// Per transition: increase, decrease, unchanged, first seen, returning, unmatched.
const periods = [
  [
    {"count":34,"before":43212,"after":82825,"top":[["霞姬",1780,21311],["顺顺",23080,32140],["张倩应援会",11970,14780],["交杂陨石",12,1470],["夏日烦恼风",10,1000],["冰美式",100,1060]]},
    {"count":17,"before":15443,"after":6327,"top":[["橘夏里的星星沙",6440,2000],["忆白不白",2530,560],["豆猫",1490,390],["十二月的尾巴",3280,2850],["淞凌",370,20],["宜宾人不吃辣椒",250,10]]},
    {"count":6,"before":71,"after":71,"top":[]},
    {"count":251,"before":0,"after":73713,"top":[["轩可y",0,23600],["🐑🐑🐑",0,10010],["TianTian",0,7030],["蓝蓝",0,6250],["跳跳",0,2848],["希望睡个好觉",0,2380]]},
    {"count":0,"before":0,"after":0,"top":[]},
    {"count":201,"before":25871,"after":0,"top":[]}
  ],
  [
    {"count":29,"before":15060,"after":49029,"top":[["蓝蓝",6250,15250],["杼熠",30,6800],["万里星芒",10,6050],["冰美式",1060,3420],["大鲨鱼",80,2260],["忆白不白",560,2341]]},
    {"count":30,"before":122638,"after":79033,"top":[["轩可y",23600,10280],["顺顺",32140,25360],["张倩应援会",14780,9210],["🐑🐑🐑",10010,5210],["橘夏里的星星沙",2000,100],["司辰",1960,100],["希望睡个好觉",2380,770],["霞姬",21311,19999]]},
    {"count":9,"before":202,"after":202,"top":[]},
    {"count":206,"before":0,"after":64434,"top":[["Potato",0,9860],["Woooo",0,7170],["从涵意",0,4161],["香蕉学姐",0,3020],["小生活",0,2869],["MKS",0,2530]]},
    {"count":5,"before":0,"after":173,"top":[]},
    {"count":240,"before":25036,"after":0,"top":[]}
  ]
];
const el=id=>document.getElementById(id);
const fmt=(n,d=1)=>n.toLocaleString('zh-CN',{minimumFractionDigits:d,maximumFractionDigits:d});
const pct=(n,d)=>fmt(n/d*100,2)+'%';
const votes=n=>fmt(n/10)+' 票';
const money=n=>'¥'+fmt(n*3.5,2);
const both=n=>votes(n)+' · '+money(n);
const average=(v,n)=>fmt(v/10/n,2)+' 票 · '+money(v/n);
const delta=r=>r.after-r.before;
const signed=(n,fn)=>(n>0?'+':n<0?'−':'')+fn(Math.abs(n));
const bar=(a,b,color='teal')=>`<div class="track"><i style="width:${100*a/b}%;background:var(--${color})"></i></div>`;
const metric=(label,val)=>`<div class="entry"><div class="row"><span>${label}</span><b>${val}</b></div></div>`;
const share=(name,a,b,color)=>`<div class="row"><span>${name}</span><b>${pct(a,b)}</b></div>${bar(a,b,color)}`;
const annual=[0,1,2].map(i=>{
  const matching=Object.values(groups).filter(g=>g.votes[i]);
  return {count:matching.reduce((s,g)=>s+g.count,0),votes:matching.reduce((s,g)=>s+g.votes[i],0)};
});
const max=Math.max(...annual.map(a=>a.votes));
el('annual').innerHTML=annual.map((a,i)=>{
  const prev=annual[i-1];
  return `<article><div class="row"><b>${2024+i} 年</b><span>${a.count} 组有效投票</span></div>
  <strong>${votes(a.votes)}</strong>　<b class="pos">${money(a.votes)}</b>
  ${bar(a.votes,max)}<small>人均 ${average(a.votes,a.count)}</small><br>
  <small>${i?'明票 +'+pct(a.votes-prev.votes,prev.votes)+' · 人数 '+signed((a.count-prev.count)/prev.count,n=>pct(n,1)):'对比基年'}</small><p>当年 Top20 占比 <b>${pct([76771,140439,147012][i],a.votes)}</b></p></article>`;
}).join('');

const maxDelta=Math.max(...periods.flat().map(r=>Math.abs(delta(r))));
function movement(label,r){
  const d=delta(r), w=59*Math.abs(d)/maxDelta;
  const style=d?'width:'+w+'%;'+(d>0?'left:40%;background:var(--teal)':'right:60%;background:var(--red)'):'display:none';
  return `<div class="flow"><div><b>${label}</b> <small>${r.count} 组</small></div>
    <div class="track"><i style="${style}"></i></div>
    <div class="num ${d<0?'neg':d?'pos':''}">${signed(d,votes)}<small>${signed(d,money)}</small></div></div>`;
}
periods.forEach((parts,i)=>{
  const [up,down,flat,fresh,back,lost]=parts;
  const retained=up.count+down.count+flat.count;
  const prev=annual[i],curr=annual[i+1],gain=curr.votes-prev.votes;
  const oldBefore=prev.votes-lost.before,oldAfter=curr.votes-fresh.after-back.after;
  const net=oldAfter-oldBefore;
  const heading=`<h3>${2024+i} → ${2025+i}</h3>`;
  el('flows').innerHTML+=`<article>${heading}
    ${parts.map((r,j)=>r.count?movement(['老粉加投','老粉减投','持平','新粉','回归','流失'][j],r):'<div class="flow"><b>回归</b><div></div><div class="num">无更早记录<small>无法判断</small></div></div>').join('')}
    <div class="row total"><b>净增长</b><b class="pos">+${votes(gain)} · +${money(gain)}</b></div>
    <p>留存老粉净变化：${signed(net,votes)}（${signed(net,money)}），占净增长 ${pct(net,gain)}。</p>
    <p>新增和回归扣除流失后：+${both(gain-net)}，占净增长 ${pct(gain-net,gain)}。</p>
    <div class="note">${i?'老粉减投超过加投。仅看上年投过票的粉丝，今年少了 ':'老粉加投抵消了减投和流失。仅看上年投过票的粉丝，今年仍多了 '}${both(Math.abs(oldAfter-prev.votes))}（${signed((oldAfter-prev.votes)/prev.votes,x=>pct(x,1))}）。</div>
  </article>`;
  el('people').innerHTML+=`<article>${heading}
    ${share('上年 '+prev.count+' 组中留存 '+retained+' 组',retained,prev.count)}
    ${share('流失 '+lost.count+' 组',lost.count,prev.count,'red')}
    ${share('留存者上年贡献 '+votes(oldBefore),oldBefore,prev.votes,'blue')}
    <small>上年折合 ${money(oldBefore)}</small>
    ${metric('首次出现',fresh.count+' 组 · 占当年 '+pct(fresh.count,curr.count))}
    <div class="row"><span>回归 ${i?back.count+' 组':'无更早记录'}</span><b>有效投票对象净变化 ${signed(curr.count-prev.count,String)} 组</b></div>
  </article>`;
  const avg=oldAfter/retained,newAvg=fresh.after/fresh.count;
  el('mix').innerHTML+=`<article>${heading}
    ${share('留存 '+retained+' 组',oldAfter,curr.votes)}
    <b>${both(oldAfter)}</b><p>人均 ${average(oldAfter,retained)}</p>
    ${share('新增及回归 '+(curr.count-retained)+' 组',curr.votes-oldAfter,curr.votes,'blue')}
    <b>${both(curr.votes-oldAfter)}</b><p>新粉人均 ${average(fresh.after,fresh.count)}</p>
    <p class="note">留存老粉人均贡献为新粉的 ${fmt(avg/newAvg,2)} 倍。${i?'新粉均值不含 5 组回归粉。':''}</p>
  </article>`;
});
const core=groups['111'].votes;
const coreTotal=core.reduce((s,v)=>s+v,0);
el('core').innerHTML=core.map((v,i)=>`<article>${share((2024+i)+' 年 · 占明票',v,annual[i].votes)}<b>${both(v)}</b></article>`).join('');
el('coreNote').textContent='三年共 '+both(coreTotal)+'，占三年明票的 '+pct(coreTotal,annual.reduce((s,a)=>s+a.votes,0))+'。这批粉丝在 2026 年减投 '+both(core[1]-core[2])+'。';
const repeat=groups['011'], first=periods[0][3];
el('repeat').innerHTML=`<article>${share('次年继续投票 '+repeat.count+' 组',repeat.count,first.count)}
  ${share('这批人占上年新粉票数的比例',repeat.votes[1],first.after,'blue')}
  <p>其余 ${first.count-repeat.count} 组在 2026 年未匹配到投票记录。</p></article>
  <article><h3>同一批 42 组粉丝</h3>
  ${metric('2025 年',both(repeat.votes[1]))}${metric('2026 年',both(repeat.votes[2]))}
  <b class="pos">同比增加 ${both(repeat.votes[2]-repeat.votes[1])}</b></article>`;

let year=1,kind=0;
function leaders(){
  const list=periods[year][[0,1,3][kind]].top;
  const largest=Math.abs(list[0][2]-list[0][1]);
  const change=kind===2?'新粉贡献':'同比变化';
  el('leaders').innerHTML=`<table><thead><tr><th>简称</th><th>${2024+year}</th><th>${2025+year}</th><th>${change}</th></tr></thead>
  <tbody>${list.map(([name,x,y])=>`<tr><td>${name}${bar(Math.abs(y-x),largest,kind===1?'red':'teal')}</td>
    <td>${x?votes(x)+'<small>'+money(x)+'</small>':'未匹配'}</td><td>${votes(y)}<small>${money(y)}</small></td>
    <td class="${y>x?'pos':'neg'}">${signed(y-x,votes)}<small>${signed(y-x,money)}</small></td></tr>`).join('')}</tbody></table>
    <p>按${change}绝对值列出前 ${list.length} 组。${[
      ['霞姬和顺顺合计加投 2,859.1 票，折合 ¥100,068.50。','橘夏里的星星沙减投 444 票，折合 ¥15,540.00。','轩可y 和 🐑🐑🐑 合计贡献 3,361 票，折合 ¥117,635.00。'],
      ['蓝蓝、杼熠和万里星芒合计加投 2,181 票，折合 ¥76,335.00。','前四组合计减投 3,047 票，折合 ¥106,645.00，超过全年净增长金额。','Potato 和 Woooo 合计贡献 1,703 票，折合 ¥59,605.00。']
    ][year][kind]}</p>`;
}
for(const id of ['period','kind']){
  const buttons=[...el(id).children];
  buttons.forEach((btn,i)=>btn.onclick=()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===btn)));
    if(id==='period')year=i;else kind=i;
    leaders();
  });
}
leaders();
