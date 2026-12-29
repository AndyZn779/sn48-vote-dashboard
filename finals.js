(() => {
  const page = document.currentScript.dataset.page;
  const personal = page.startsWith('zq');
  const data = {};
  for (const [year, entries] of Object.entries(electionFinals)) {
    data[year] = entries.map(([name, light, original, team, final], i) =>
      ({name, light, original, team, final, rank:i+1, dark:final-light, share:(final-light)/final}));
  }
  const fmt = n => (n/10).toLocaleString('zh-CN',{minimumFractionDigits:1,maximumFractionDigits:1});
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
      .bar{height:9px;background:#ed882d;margin:5px 0 9px;border-radius:2px;overflow:hidden}
      .bar i{display:block;background:#3284d6;height:100%}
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
      <div class="row"><h2>${personal?'张倩 · 两届终榜':'官方前 48 名 · 明暗票对照'}</h2>
      <select id="year" aria-label="终榜年份"><option>2026</option><option>2025</option></select></div>
      <div id="summary"></div>
      <p class="note">来源：两届官方终榜海报与 XOX48 同年同名成员存档。<b class="dark">暗票差额</b>＝<b class="official">官方计分</b>－<b class="light">明票</b>，占比以官方计分为分母。差额不分配给任何粉丝。</p>
      <details id="board"><summary>成员明细 · 官方前 48 名</summary>
      <div class="tools"><input type="search" placeholder="搜索成员" aria-label="搜索成员">
      <select id="scope" aria-label="成员范围"><option value="all">全部成员</option><option value="near">张倩前后 5 名内</option><option value="team">Team SII</option></select>
      <select id="order" aria-label="排序"><option value="rank">官方名次</option><option value="dark">暗票从高到低</option><option value="share">暗票占比从高到低</option><option value="light">明票从高到低</option></select></div>
      <div id="list"></div></details>
      <details><summary>其他官方名单 · 不重复计票</summary><div id="extra"></div></details>
    </section>
    <div class="divider">${archive?'原版 XOX48 阶段存档 · 2026 年为 7 月数据，不作终榜或暗票基数':'下方为 XOX48 明票榜及衍生指标 · 不含暗票，非官方排名'}</div>`;
  const get = id => root.getElementById(id);
  const bar = (light,final) => `<div class="bar" title="明票 ${fmt(light)}，暗票 ${fmt(final-light)}"><i style="width:${100*light/final}%"></i></div>`;
  const table = rows => `<div class="scroll"><table><thead><tr><th>官方名次</th><th class="official">官方票</th><th class="light">明票</th><th class="dark">暗票</th><th>暗票占比</th><th>明票排名</th><th>队伍</th></tr></thead><tbody>${rows.map(r=>`
    <tr class="${r.name==='张倩'?'z':''}"><td>#${r.rank} ${r.name}</td><td class="official">${fmt(r.final)}</td><td class="light">${fmt(r.light)}</td><td class="dark">${fmt(r.dark)}</td><td>${pct(r.share)}${bar(r.light,r.final)}</td><td>#${r.original}</td><td>${r.team}</td></tr>`).join('')}</tbody></table></div>`;
  const zq = year => data[year].find(r=>r.name==='张倩');
  const search = root.querySelector('input');
  if(page==='zq_s2_analysis') get('scope').value='near';
  function list(){
    const year=get('year').value, scope=get('scope').value, key=get('order').value;
    const rows=data[year].filter(r=>r.name.includes(search.value.trim()) &&
      (scope==='all'||(scope==='team'?r.team==='SNH/S2':Math.abs(r.rank-zq(year).rank)<=5)));
    if(key!=='rank') rows.sort((a,b)=>b[key]-a[key]);
    get('list').innerHTML=rows.length?table(rows):'<p>该范围内没有匹配成员。</p>';
  }
  function draw(){
    const year=get('year').value, rows=data[year], z=zq(year);
    const team=rows.filter(r=>r.team==='SNH/S2');
    const subset=personal?[z]:rows;
    const final=sum(subset,'final'), light=sum(subset,'light');
    const previous=zq(2025), current=zq(2026);
    const leader=[...rows].sort((a,b)=>b.dark-a.dark)[0];
    get('summary').innerHTML=`
      <div class="stats">
        <div class="official">官方${personal?' #'+z.rank:'前 48 合计'}<b>${fmt(final)}</b></div>
        <div class="light">XOX48 明票${personal?' #'+z.original:''}<b>${fmt(light)}</b></div>
        <div class="dark">暗票差额<b>+${fmt(final-light)}</b></div>
        <div>暗票占比<b>${pct((final-light)/final)}</b></div>
      </div>
      <div class="trend">${[2025,2026].map(y=>{
        const group=personal?[zq(y)]:data[y];
        const max=Math.max(...[2025,2026].map(k=>personal?zq(k).final:sum(data[k],'final')));
        const f=sum(group,'final');
        return `<strong>${y}</strong><div style="width:${100*f/max}%">${bar(sum(group,'light'),f)}</div>`;
      }).join('')}</div>
      ${personal?`<p>张倩距第 32 名差 ${fmt(rows[31].final-final)} 票，${z.rank===48?'正好位于第 48 名': '高于第 48 名 '+fmt(final-rows[47].final)+' 票'}。前一名${rows[z.rank-2].name}领先 ${fmt(rows[z.rank-2].final-final)} 票。${rows[z.rank]?'领先后一名'+rows[z.rank].name+' '+fmt(final-rows[z.rank].final)+' 票。':''}</p>
      <p>Team SII 在官方前 48 名中占 ${team.length} 席，张倩排队内第 ${team.indexOf(z)+1}。这 ${team.length} 人合计 ${fmt(sum(team,'final'))} 票，其中暗票 ${fmt(sum(team,'dark'))} 票。</p>
      <p>2025 → 2026：官方排名从第 48 升至第 38，增加 ${fmt(current.final-previous.final)} 票，其中明票增加 ${fmt(current.light-previous.light)} 票，暗票增加 ${fmt(current.dark-previous.dark)} 票。</p>`
      :`<p>按官方入榜的同一批成员汇总，不代表全团总票。暗票最多的是${leader.name}（${fmt(leader.dark)} 票）。第 16、32、48 名官方门槛分别为 ${[15,31,47].map(i=>fmt(rows[i].final)).join('、')} 票。</p>`}
      <div class="scroll"><table><thead><tr><th>${personal?'张倩':'前 48 名'}</th><th class="official">官方票</th><th class="light">明票</th><th class="dark">暗票</th><th>暗票占比</th></tr></thead><tbody>
      ${[2025,2026].map(y=>{
        const a=personal?[zq(y)]:data[y], f=sum(a,'final'), l=sum(a,'light');
        return `<tr><td>${y}${personal?' #'+zq(y).rank:''}</td><td class="official">${fmt(f)}</td><td class="light">${fmt(l)}</td><td class="dark">${fmt(f-l)}</td><td>${pct((f-l)/f)}</td></tr>`;
      }).join('')}</tbody></table></div>`;
    const rookie=year==='2025'?'谢珊珊 王佳琪 阙佳慧 朱玥彤 郝茹馨 郭依晨 罗婕桢 包楹 钟亚男 张雷雷 朱丽娜 龚晨美 卓思佳 康楚翊 鲍雨欣 杨秋野':'沈馨 蒋欣洳 李继醇 曾昕妍 刘思雨 王天娇 葛俊言 张宸 刘诗彤 李婷 黄孟浠 柳雨呈 徐佳琳 曾雪婷 钟郭菲杨 陈嘉仪';
    const names=(s,start)=>s.split(' ').map((n,i)=>'#'+(start+i)+' '+n).join('　');
    get('extra').innerHTML='<p>年度潜力新人（仅名次）<br>'+names(rookie,1)+'</p>'+
      (year==='2025'?'<p>第 49 至 66 名（海报未列票数，暗票未知）<br>'+names('温若其 陈珊玲 杨可璐 吕思琪 杨心渝 王佳琪 马昕玥 吴睿莎 王嘉瑜 阙佳慧 梁怀方 张羽多 朱玥彤 郝茹馨 张梦慧 郭依晨 许雅兰 唐程成',49)+'</p>':'');
    list();
  }
  get('year').onchange=draw;
  get('scope').onchange=get('order').onchange=search.oninput=list;
  get('board').open=['dashboard','zq_s2_analysis'].includes(page);
  draw();
})();
