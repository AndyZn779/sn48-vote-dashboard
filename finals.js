const zqSupport = (() => {
  const key = '张倩应援会';
  const aliases = new Map([
    ["顺 顺","顺顺"],
    ["SNH48-张倩西米露补给站","张倩应援会"],
    ["橘夏里的星星沙O_o","橘夏里的星星沙"],
    ["忆白不白（lsoavgeo）","忆白不白"],
    ["我将在热烈的夏季","霞姬"],
    ["豆猫(倩宝单推)","豆猫"],
    ["淞凌（退休版","淞凌"],
    ["张倩的冬日部防卫队","张倩应援会"],
    ["白嫖使小肥🐑快乐","🐑🐑🐑"],
    ["蓝酱每天睡饱饱","蓝蓝"],
    ["JumpJump跳跳大直男","跳跳"],
    ["橙前咲面🐈","橙前咲面"],
    ["453（只爱张倩版","453"],
    ["冰奶茶不要钱☕","冰美式"],
    ["松耸送嵩顺顺大王来送大鸡腿了","顺顺"],
    ["用大鸡腿守护我的Angel👛","霞姬"],
    ["蓝蓝每天睡饱饱","蓝蓝"],
    ["轩可y👛","轩可y"],
    ["宇宙无敌爆炸忙碌就是本豆姐👛","Potato"],
    ["张倩的冬日部防卫队👛","张倩应援会"],
    ["TTTiantian","TianTian"],
    ["🐑🐑🐑～","🐑🐑🐑"],
    ["草原之王🐏🐏🐏","🐑🐑🐑"],
    ["从涵意👛","从涵意"],
    ["冰美式不要钱👛（冰姐版）","冰美式"],
    ["香蕉学姐窝爱泥👛","香蕉学姐"],
    ["小生活-帅气萌神之母zq亲起版","小生活"],
    ["MKS⏳","MKS"],
    ["忆白不白（最喜欢张倩💖👛）","忆白不白"],
    ["给我一块钱👛","给我一块钱"],
    ["上海倩姐鲨鲨鲨谁是我的大鲨鱼","大鲨鱼"],
    ["冰美式是本体(低头赶路版)","冰美式"],
    ["淞凌（已老实","淞凌"],
    ["杂交陨石👛","交杂陨石"],
    ["橙前咲面👛","橙前咲面"],
    ["白鹄hú💓👛","白鹄hú"],
    ["Navis","navis"],
    ["是鲨鱼哟","大鲨鱼"]
  ]);
  const label = n => aliases.get(n) ?? n;
  // Confirmed matches outside the annual top 20, in tenths of a vote.
  const extra = {
    2024: [["冰美式是本体(低头赶路版)",100],["交杂陨石",12],["夏日烦恼风",10]],
    2025: [["撒豆不球洞",610],["忆白不白（lsoavgeo）",560],["豆猫(倩宝单推)",390],["是花花呀",170],["是鲨鱼哟",80],["杼熠",30],["淞凌（已老实",20],["万里星芒",10]],
    2026: [["夏日烦恼风",2260],["草原之王🐏🐏🐏",1314,29],["杂交陨石👛",1010],["希望睡个好觉",770],["453（只爱张倩版",380],["橙前咲面👛",360],["司辰",100],["橘夏里的星星沙O_o",100],["白鹄hú💓👛",50],["Navis",10]]
  };
  const fans = new Map();
  const years = [2024,2025,2026];
  for (const year of years) {
    const top = annualVotes[year].top.map(([n,v])=>[n,Math.round(v*10)]);
    [...top,...extra[year]].forEach(([raw,v,rank],i)=>{
      const name = label(raw);
      if (!fans.has(name)) fans.set(name,{name,total:0,byYear:{}});
      const fan = fans.get(name);
      const entry = fan.byYear[year] ??= {votes:0,accounts:[]};
      entry.accounts.push({raw,votes:v,rank:i<20?i+1:rank});
      entry.votes += v;
      fan.total += v;
    });
  }
  // Attribute only the gap: these votes already count toward the official score.
  const club = fans.get(key);
  const confirmations = [[2025,club,33275],[2026,fans.get('霞姬'),42361]].map(([year,fan,total])=>{
    const entry=fan.byYear[year];
    entry.dark=total-entry.votes;
    fan.total+=entry.dark;
    return {year,fan,entry};
  });
  const known = entry => entry ? entry.votes + (entry.dark ?? 0) : 0;
  const rows = [...fans.values()].sort((a,b)=>b.total-a.total);
  return {key,label,years,rows,known,club,confirmations};
})();

(() => {
  const page = document.currentScript.dataset.page;
  const personal = page.startsWith('zq');
  const data = {};
  for (const [year, entries] of Object.entries(electionFinals)) {
    const byName=new Map(kings.filter(k=>k.year===+year).map(k=>[k.name,k]));
    data[year] = entries.map(([name, light, original, team, final, song], i) =>
      ({name, light, original, team, final, king:byName.get(name), song:song||byName.get(name)?.song, rank:i+1, dark:final==null?null:final-light, share:final==null?null:(final-light)/final}));
  }
  const fmt = n => (n/10).toLocaleString('zh-CN',{minimumFractionDigits:1,maximumFractionDigits:1});
  // Final rows store tenths of votes. Convert only at the display boundary.
  const money = n => '¥'+(n*35/10).toLocaleString('zh-CN',{minimumFractionDigits:2, maximumFractionDigits:2});
  const cell = n => n==null?"未公布":fmt(n)+'<small>'+money(n)+'</small>';
  const escapeName = name => String(name || '未标注').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  function breakdown(rows,year,z){
    const teams=[...new Set(rows.map(r=>r.team))].map(team=>{
      const group=rows.filter(r=>r.team===team);
      return {team,count:group.length,final:sum(group,'final'),light:sum(group,'light')};
    }).sort((a,b)=>b.final-a.final);
    const annual=annualVotes[year];
    const fans=annual.top.map(([n,v])=>[zqSupport.label(n),Math.round(v*10)]);
    const top=fans.reduce((s,r)=>s+r[1],0);
    const total=annual.members.reduce((s,m)=>s+Math.round(m[1]*10),0);
    const details=(title,head,body)=>`<details><summary>${title}</summary><div class="scroll"><table><thead><tr>${head.map(h=>'<th>'+h+'</th>').join('')}</tr></thead><tbody>${body.join('')}</tbody></table></div></details>`;
    const {rows:cohort,years,known,club,confirmations}=zqSupport;
    const split=entry=>entry.dark
      ? bar(entry.votes,known(entry))+'<small class="light">明票 '+fmt(entry.votes)+'</small><small class="dark">暗票 +'+fmt(entry.dark)+' · '+money(entry.dark)+'</small>'
      : '';
    const support=years.map(y=>{
      const e=club.byYear[y];
      return `<tr><td>${y}</td><td class="light">${cell(e.votes)}</td><td class="dark">${e.dark?cell(e.dark):'未确认'}</td><td>${cell(known(e))}${e.dark?bar(e.votes,known(e)):''}</td></tr>`;
    });
    const combined=sum(cohort,'total');
    const history=cohort.map(({name,byYear,total},i)=>{
      const cells=years.map(y=>{
        const entry=byYear[y];
        if(!entry)return '<td>未匹配</td>';
        const ids=entry.accounts.map(a=>`<small class="light">${a.rank?'#'+a.rank:'榜外'} · ${escapeName(a.raw)}${entry.accounts.length>1?' · '+fmt(a.votes)+' 票':''}</small>`).join('');
        return `<td class="account">${cell(known(entry))}${split(entry)}${ids}</td>`;
      });
      return `<tr><td>${i+1}. ${escapeName(name)}</td>${cells.join('')}<td class="official">${cell(total)}</td></tr>`;
    });
    const totals=years.map(y=>cohort.reduce((n,r)=>n+known(r.byYear[y]),0));
    history.unshift(`<tr class="z"><td>合计</td>${totals.map(v=>'<td>'+cell(v)+'</td>').join('')}<td>${cell(combined)}</td></tr>`);
    return `<p class="note">每票折合 35 元，含小数票。金额为等值估算，不代表实际消费或收入。蓝色实心为明票，橙色虚线斜纹为暗票。XOX48 核对时间：${annualVotes.date}。</p>
    <p>${personal?`张倩明票人均折合 <b>${money(z.light/annual.count)}</b>，前 20 名粉丝合计 <b>${money(top)}</b>，其余 ${annual.count-20} 人合计 ${money(z.light-top)}。${z.final==null?"官方票差未知。":`距前一名差 ${money(rows[z.rank-2].final-z.final)}，距第 32 名差 ${money(rows[31].final-z.final)}。`}`:
    `全榜 ${annual.members.length} 人明票折合 <b>${money(total)}</b>。官方前 48 名人均折合 ${money(sum(rows,'final')/48)}，其中冠军折合 ${money(rows[0].final)}。全榜明票与官方前 48 名有重叠，不能相加。`}</p>`+
    details('入圈门槛与张倩票差折算',['名次','官方计分','折合金额','张倩领先 / 落后'],[7,16,32,48].map(i=>{
      const n=rows[i-1].final,d=z.final-n;
      return `<tr><td>#${i}</td><td>${fmt(n)}</td><td>${money(n)}</td><td>${z.final==null?"未知":d<0?'落后 ':d>0?'领先 ':'持平 '}${money(Math.abs(d))}</td></tr>`;
    }))+
    details('队伍金额排行 · 仅计官方前 48 名',['队伍','席位','官方折合','明票折合','暗票折合'],teams.map(t=>`<tr class="${t.team==='SNH/S2'?'z':''}"><td>${t.team}</td><td>${t.count}</td><td>${money(t.final)}${bar(t.light,t.final)}</td><td class="light">${money(t.light)}</td><td class="dark">${money(t.final-t.light)}</td></tr>`))+
    details('张倩应援会 · 三年已知 '+fmt(club.total)+' 票 · '+money(club.total),['年度','明票','已确认暗票','已知投入'],support)+
    confirmations.map(({year,fan,entry})=>`<p class="note">${year} ${escapeName(fan.name)}：明票 ${fmt(entry.votes)} + 暗票 <b class="dark">${fmt(entry.dark)}（${money(entry.dark)}）</b> = ${fmt(known(entry))} 票（${money(known(entry))}）。张倩当年另有 ${fmt(zq(year).dark-entry.dark)} 票暗票未归属。</p>`).join('')+
    details('张倩 · 明票榜前 20 名（不含暗票）',['粉丝','明票','折合金额','占明票'],fans.map(([n,v],i)=>`<tr><td class="fan">${i+1}. ${escapeName(n)}</td><td>${fmt(v)}</td><td>${money(v)}</td><td>${pct(v/z.light)}</td></tr>`))+
    details('历年 Top20 粉丝对比 · 含榜外及已确认暗票 · '+cohort.length+' 组 · '+fmt(combined)+' 票 · '+money(combined),['简称',...years,'累计'],history)+
    details('张倩 · 计票礼物折算',['面值','数量','明票','折合金额'],annual.gifts.map(([n,v,q])=>`<tr><td>${escapeName(n)}</td><td>${q}</td><td>${fmt(v*10)}</td><td>${money(v*10)}</td></tr>`));
  }
  const pct = x => (100*x).toFixed(2)+'%';
  const sum = (rows,key) => rows.reduce((v,r)=>v+r[key],0);
  const host = document.createElement('div');
  const responsive = document.createElement('style');
  responsive.textContent = '.grid>.card,.g>.cd{min-width:0;overflow-x:auto}.chart,.ch,.ch-sm,.ch-lg{contain:inline-size;overflow:hidden}';
  document.head.append(responsive);
  host.id = 'finals';
  document.currentScript.before(host);
  const root = host.attachShadow({mode:'open'});
  const archive = ['comparison','zq_3year','zq_report'].includes(page);
  root.innerHTML = `
    <style>
      :host{display:block;background:#fff;color:#192b42;font:14px/1.65 "Microsoft YaHei",sans-serif;font-variant-numeric:tabular-nums;text-align:left}
      *{box-sizing:border-box}section{max-width:1180px;margin:auto;padding:20px 4%}
      h2{font-size:20px;margin:0}p{margin:8px 0;color:#455772}
      .row{display:flex;justify-content:space-between;gap:10px;align-items:center;flex-wrap:wrap}
      .light{color:#1264b6}.dark{color:#af4805}.official{color:#04705d}
      .bar{height:9px;display:flex;background:#fff;margin:5px 0 9px;border-radius:2px;overflow:hidden}
      .bar i{display:block;background:#3284d6;height:100%}
      .bar em{flex:1;min-width:0;border:1px dashed #ac5000;background:repeating-linear-gradient(125deg,#fff5e6 0 3px,#ffba69 3px 5px)}
      small{display:block;font-size:13px;font-weight:600}
      td.supporter{min-width:130px;max-width:190px;white-space:normal;overflow-wrap:anywhere;text-align:right}
      td.fan{max-width:140px;white-space:normal;overflow-wrap:anywhere}
      td.account{min-width:150px;max-width:215px;white-space:normal;overflow-wrap:anywhere}
      .trend{display:grid;grid-template-columns:44px 1fr;align-items:center;gap:4px 8px}
      .trend .bar{height:15px;margin:0}
      .stats{display:grid;grid-template-columns:repeat(4,1fr);gap:12px;margin:12px 0}
      .stats b{display:block;font-size:21px}
      .scroll{overflow:auto;max-height:450px;margin-top:8px}
      table{border-collapse:collapse;width:100%;white-space:nowrap;font-size:14px}
      th,td{text-align:right;padding:7px 10px;border-bottom:1px solid #e3e9ef}
      th{position:sticky;top:0;background:#eef4fa;z-index:1}
      td:first-child,th:first-child{text-align:left;position:sticky;left:0;background:#f5f8fb}
      th:first-child{z-index:2}tr.z td{background:#fff2d5;font-weight:bold}
      summary{cursor:pointer;color:#095a93;font-weight:bold;padding:8px 0}
      input,select{border:1px solid #afc1d1;background:white;color:#1c3451;padding:7px;border-radius:5px;font:inherit;max-width:100%}
      .tools{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
      input{width:140px}.note{font-size:13px;color:#56697d}
      .divider{padding:10px 4%;text-align:center;background:#e1edfb;color:#214d80;font-weight:bold}
      @media(max-width:650px){.stats{grid-template-columns:1fr 1fr}.stats b{font-size:18px}th,td{padding:6px;font-size:12px}h2{font-size:17px}}
    </style>
    <section>
      <div class="row"><h2>${personal?'张倩 · 三届终榜':'官方前 48 名 · 明暗票对照'}</h2>
      <select id="year" aria-label="终榜年份"><option>2026</option><option>2025</option><option>2024</option></select></div>
      <div id="summary"></div>
      <div id="amounts"></div>
      <p class="note">来源：三届官方终榜海报与 XOX48 同年同名成员存档。<b class="dark">暗票差额</b>＝<b class="official">官方计分</b>－<b class="light">明票</b>，占比以官方计分为分母。粉丝已知投入含 2025 年张倩应援会和 2026 年霞姬的已确认暗票，官方总票不重复累加。</p>
      <p><a style="color:inherit" href="kings.html?v=clubdetail20270102">全团单推王 · 三年伯乐贡献对照 →</a></p><details id="board"><summary>成员明细 · 官方总榜</summary>
      <div class="tools"><input type="search" placeholder="成员、作品或单推王" aria-label="搜索成员">
      <select id="scope" aria-label="成员范围"><option value="all">全部成员</option><option value="near">张倩前后 5 名内</option><option value="team">Team SII</option></select>
      <select id="order" aria-label="排序"><option value="rank">官方名次</option><option value="dark">暗票从高到低</option><option value="share">暗票占比从高到低</option><option value="light">明票从高到低</option></select></div>
      <div id="list"></div></details>
      <details><summary>全榜明票金额与官方总票 · 按终榜排序</summary>
      <div class="tools"><select id="allYear" aria-label="全榜年份"><option>2026</option><option>2025</option><option>2024</option></select>
      <input id="allSearch" type="search" placeholder="成员或团体" aria-label="全榜搜索"></div>
      <div id="allAmounts"></div></details>
      <details><summary>其他官方名单 · 不重复计票</summary><div id="extra"></div></details>
    </section>
    <div class="divider">${archive?'2024 至 2026 年 · 终榜与明票对比':'2026 年 · 成员名次及总票以官方终榜为准，明票来自 XOX48'}</div>`;
  const get = id => root.getElementById(id);
  const bar = (light,final) => final==null?`<div class="bar" title="明票 ${fmt(light)}，暗票未知"><i style="width:100%"></i></div>`:`<div class="bar" title="明票 ${fmt(light)}，暗票 ${fmt(final-light)}"><i style="width:${100*light/final}%"></i><em></em></div>`;
  const table = rows => `<div class="scroll"><table><thead><tr><th>官方名次</th><th class="official">官方票</th><th class="light">明票</th><th class="dark">暗票</th><th>暗票占比</th><th>明票排名</th><th>队伍</th><th>作品</th><th>单推王</th></tr></thead><tbody>${rows.map(r=>`
    <tr class="${r.name==='张倩'?'z':''}"><td>#${r.rank} <a style="color:inherit;text-decoration:underline" href="explore.html?v=clubdetail20270102#profile?name=${encodeURIComponent(r.name)}">${escapeName(r.name)}</a></td><td class="official">${cell(r.final)}</td><td class="light">${cell(r.light)}</td><td class="dark">${cell(r.dark)}</td><td>${r.share==null?"未知":pct(r.share)}${bar(r.light,r.final)}</td><td>#${r.original}</td><td>${r.team}</td><td>${escapeName(r.song)}</td><td class="supporter">${r.king?(r.king.alias?escapeName(r.king.alias)+`<small>${escapeName(r.king.id)}</small>`:escapeName(r.king.id)):"未收录"}</td></tr>`).join('')}</tbody></table></div>`;
  const zq = year => data[year].find(r=>r.name==='张倩');
  const search = root.querySelector('input');
  function allAmounts(){
    const y=get('allYear').value;
    const query=get('allSearch').value.trim().toUpperCase();
    const matched=annualVotes[y].members.map(([name,vote,group],i)=>({
      name,group,rank:i+1,light:Math.round(vote*10),
      result:finalRanks[y].get(name)
    })).filter(r=>(r.name+r.group).toUpperCase().includes(query)).sort((a,b)=>(a.result?.rank??Infinity)-(b.result?.rank??Infinity)||a.rank-b.rank);
    const scored=matched.filter(r=>r.result?.total!=null);
    const official=scored.reduce((sum,r)=>sum+Math.round(r.result.total*10),0);
    get('allAmounts').innerHTML=`<p>${matched.length} 人 · 明票 ${fmt(sum(matched,'light'))} 票（${money(sum(matched,'light'))}）。${scored.length} 人已公布官方总票，合计 ${fmt(official)} 票（${money(official)}）。未收录终榜名次者按明票排名列后。</p>
      <div class="scroll"><table><thead><tr><th>终榜 / 成员</th><th>官方总票</th><th>明票</th><th>暗票</th><th>明票名次</th><th>团体</th></tr></thead><tbody>${matched.map(r=>
      `<tr class="${r.name==='张倩'?'z':''}"><td>${r.result?'#'+r.result.rank:'未收录'} <a style="color:inherit;text-decoration:underline" href="explore.html?v=clubdetail20270102#profile?name=${encodeURIComponent(r.name)}">${escapeName(r.name)}</a></td><td class="official">${r.result?.total!=null?cell(Math.round(r.result.total*10)):'未公布'}</td><td class="light">${cell(r.light)}</td><td class="dark">${r.result?.dark!=null?cell(Math.round(r.result.dark*10)):'未知'}</td><td>#${r.rank}</td><td>${escapeName(r.group)}</td></tr>`).join('')}</tbody></table></div>`;
  }
  get('allYear').onchange=get('allSearch').oninput=allAmounts;
  if(page==='zq_s2_analysis') get('scope').value='near';
  function list(){
    const year=get('year').value, scope=get('scope').value, key=get('order').value;
    const rows=data[year].filter(r=>[r.name,r.song,r.king?.alias,r.king?.id].some(v=>v?.toLowerCase().includes(search.value.trim().toLowerCase())) &&
      (scope==='all'||(scope==='team'?r.team==='SNH/S2':Math.abs(r.rank-zq(year).rank)<=5)));
    if(key!=='rank') rows.sort((a,b)=>(b[key]??-1)-(a[key]??-1));
    get('list').innerHTML=rows.length?table(rows):'<p>该范围内没有匹配成员。</p>';
  }
  function draw(){
    const year=get('year').value, rows=data[year].slice(0,48), z=zq(year);
    get('allYear').value=year;
    allAmounts();
    const team=rows.filter(r=>r.team==='SNH/S2');
    const subset=personal?[z]:rows;
    const final=sum(subset,'final'), light=sum(subset,'light');
    const previous=zq(2025), current=zq(2026);
    const leader=[...rows].sort((a,b)=>b.dark-a.dark)[0];
    get('amounts').innerHTML=breakdown(rows,year,z);
    const years=[2024,2025,2026];
    const groupFor=y=>personal?[zq(y)]:data[y].slice(0,48);
    const unscored=personal && z.final==null;
    get('summary').innerHTML=`${unscored?`<div class="stats"><div>官方总榜<b>第 66 名</b><small>潜力新人第 6 名</small></div><div class="light">明票 #${z.original}<b>${fmt(light)}</b><small>${money(light)}</small></div><div class="official">官方计分<b>未公布</b></div><div class="dark">暗票及金额<b>未知</b></div></div>`:`
      <div class="stats">
        <div class="official">官方${personal?' #'+z.rank:'前 48 合计'}<b>${fmt(final)}</b><small>${money(final)}</small></div>
        <div class="light">XOX48 明票${personal?' #'+z.original:''}<b>${fmt(light)}</b><small>${money(light)}</small></div>
        <div class="dark">暗票差额<b>+${fmt(final-light)}</b><small>${money(final-light)}</small></div>
        <div>暗票占比<b>${pct((final-light)/final)}</b><small>¥35.00 / 票</small></div>
      </div>
      `}
      <div class="trend">${years.map(y=>{
        const group=groupFor(y);
        const max=Math.max(...years.map(k=>personal?(zq(k).final??zq(k).light):sum(groupFor(k),'final')));
        const f=group[0].final==null?null:sum(group,'final');
        return `<strong>${y}</strong><div style="width:${100*(f??group[0].light)/max}%">${bar(sum(group,'light'),f)}</div>`;
      }).join('')}</div>
      ${unscored?`<p>张倩《${z.song}》总榜第 66 名，潜力新人第 6 名。第 49 至 66 名未公布计分，图中仅显示明票，无法计算官方折合金额与票差。</p>`:personal?`<p>张倩距第 32 名差 ${fmt(rows[31].final-final)} 票，${z.rank===48?'正好位于第 48 名': '高于第 48 名 '+fmt(final-rows[47].final)+' 票'}。前一名${rows[z.rank-2].name}领先 ${fmt(rows[z.rank-2].final-final)} 票。${rows[z.rank]?'领先后一名'+rows[z.rank].name+' '+fmt(final-rows[z.rank].final)+' 票。':''}</p>
      <p>Team SII 在官方前 48 名中占 ${team.length} 席，张倩排队内第 ${team.indexOf(z)+1}。这 ${team.length} 人合计 ${fmt(sum(team,'final'))} 票，其中暗票 ${fmt(sum(team,'dark'))} 票。</p>
      <p>2024 至 2026 年官方排名：66 → 48 → 38。2025 至 2026 年，增加 ${fmt(current.final-previous.final)} 票，其中明票增加 ${fmt(current.light-previous.light)} 票，暗票增加 ${fmt(current.dark-previous.dark)} 票。</p>`
      :`<p>按官方入榜的同一批成员汇总，不代表全团总票。暗票最多的是${leader.name}（${fmt(leader.dark)} 票）。第 16、32、48 名官方门槛分别为 ${[15,31,47].map(i=>fmt(rows[i].final)).join('、')} 票。</p>`}
      <div class="scroll"><table><thead><tr><th>${personal?'张倩':'前 48 名'}</th><th class="official">官方票</th><th class="light">明票</th><th class="dark">暗票</th><th>暗票占比</th></tr></thead><tbody>
      ${years.map(y=>{
        const a=groupFor(y), f=a[0].final==null?null:sum(a,'final'), l=sum(a,'light');
        return `<tr><td>${y}${personal?' #'+zq(y).rank:''}</td><td class="official">${cell(f)}</td><td class="light">${cell(l)}</td><td class="dark">${f==null?"未知":cell(f-l)}</td><td>${f==null?"未知":pct((f-l)/f)}</td></tr>`;
      }).join('')}</tbody></table></div>`;
    const rookie=year==='2025'?'谢珊珊 王佳琪 阙佳慧 朱玥彤 郝茹馨 郭依晨 罗婕桢 包楹 钟亚男 张雷雷 朱丽娜 龚晨美 卓思佳 康楚翊 鲍雨欣 杨秋野':'沈馨 蒋欣洳 李继醇 曾昕妍 刘思雨 王天娇 葛俊言 张宸 刘诗彤 李婷 黄孟浠 柳雨呈 徐佳琳 曾雪婷 钟郭菲杨 陈嘉仪';
    const names=(s,start)=>s.split(' ').map((n,i)=>'#'+(start+i)+' '+n).join('　');
    get('extra').innerHTML=year==='2024'?`<p>潜力新人 TOP16 · 仅名次</p>${rookies24.map(([n,t,w],i)=>`<p><b>#${i+1} ${n}</b> · ${t} · 《${w}》</p>`).join('')}<p>总榜第 49 至 66 名（未公布计分）<br>${names(data[year].slice(48).map(r=>r.name).join(' '),49)}</p>`:'<p>年度潜力新人（仅名次）<br>'+names(rookie,1)+'</p>'+
      (year==='2025'?'<p>第 49 至 66 名（海报未列票数，暗票未知）<br>'+names(unscored25.join(' '),49)+'</p>':'');
    list();
  }
  get('year').onchange=draw;
  get('scope').onchange=get('order').onchange=search.oninput=list;
  get('board').open=['dashboard','zq_s2_analysis'].includes(page);
  draw();
})();
