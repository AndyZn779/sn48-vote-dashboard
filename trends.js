(() => {
  const years = ['2024','2025','2026'];
  const annual = years.map(y=>annualVotes[y]);
  const members = annual.map(a=>a.members);
  const report = document.title.includes('报告');
  const ink = report?'#344464':'#c4d2ee';
  const colors = ['#439ae2','#ef9a42','#c781e5','#39b99a'];
  const total = a => +a.reduce((s,n)=>s+n,0).toFixed(1);
  const fmt = n => n.toLocaleString('zh-CN',{maximumFractionDigits:2});
  const money = n => '¥'+(n*35).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2});
  const label = n => n>=100000?(n/10000).toFixed(2)+'万':fmt(n);
  const round = n => +n.toFixed(2);
  const byId = i => document.getElementById('c'+i);
  const series = (name,data,type='bar')=>({name,type,data});
  const gini = votes => votes.reduce((s,x,i)=>s+(votes.length-1-2*i)*x,0)/votes.length/total(votes);
  function plot(i, categories, lines, unit='票', axis={}, horizontal=false){
    const node=byId(i);
    if(!node)return;
    const cat={type:'category',data:categories,axisLabel:{color:ink,interval:horizontal?0:'auto',width:105,overflow:'truncate'}};
    const value={type:'value',axisLabel:{color:ink,formatter:label,hideOverlap:true},splitLine:{lineStyle:{color:'#8294b333'}},...axis};
    const labels=categories.length<=20 && (lines.length===1 || (categories.length===3 && lines.every(s=>s.type==='line')));
    echarts.init(node).setOption({
      color:colors,legend:{show:lines.length>1,textStyle:{color:ink},type:'scroll',pageTextStyle:{color:ink}},
      tooltip:{trigger:'axis',confine:true,renderMode:'richText',valueFormatter:n=>n==null?'-':fmt(n)+unit+(unit==='票'?' / '+money(n):'')},
      grid:{left:6,right:horizontal?70:25,top:44,bottom:15,containLabel:true},
      xAxis:horizontal?value:cat,yAxis:horizontal?cat:value,
      series:lines.map((s,j)=>({barMaxWidth:64,symbolSize:7,labelLayout:{hideOverlap:true},label:{show:labels,position:lines.length>1&&j%2?'bottom':horizontal?'right':'top',color:ink,formatter:p=>unit===''?String(p.value):label(p.value)+(unit==='%'?'%':'')},...s}))
    });
  }
  function group(){
    const finalists=years.map(y=>[...finalRanks[y].values()].filter(r=>r.total!=null));
    const votes=finalists.map(a=>a.map(r=>r.total));
    const totals=votes.map(total);
    const top=[1,7,16,32,48];
    const share=votes.map((a,i)=>top.map(k=>round(total(a.slice(0,k))/totals[i]*100)));
    const groups=[...new Set(finalists.flat().map(r=>r.team.split("/")[0]))];
    const mult=(fn,type)=>years.map((y,j)=>series(y,fn(j),type));
    plot(1,years,[series('前 48 名官方总票',totals)]);
    plot(2,years,[series('冠军官方总票',votes.map(a=>a[0]))]);
    plot(3,years,[series('基尼系数',votes.map(v=>+gini(v).toFixed(4)),'line')],'',{scale:true,axisLabel:{color:ink}});
    plot(4,years,top.map((n,j)=>series('前'+n,share.map(a=>a[j]),'line')),'%');
    plot(5,top.slice(1).map(n=>'第'+n+'名'),mult(i=>top.slice(1).map(n=>votes[i][n-1])));
    const bins=[0,1000,5000,10000,20000,50000,100000,Infinity];
    plot(6,['<1千','1千起','5千起','1万起','2万起','5万起','10万起'],mult(i=>bins.slice(1).map((v,j)=>votes[i].filter(x=>x>=bins[j]&&x<v).length)),'人');
    echarts.init(byId(7)).setOption({color:colors,tooltip:{confine:true},legend:{data:years,textStyle:{color:ink}},radar:{radius:'58%',center:['50%','55%'],indicator:top.map(n=>({name:'前'+n+'名',max:100})),axisName:{color:ink}},series:[{type:'radar',data:share.map((value,i)=>({value,name:years[i]}))}]});
    plot(8,groups,mult(i=>groups.map(g=>total(finalists[i].filter(r=>r.team.startsWith(g+'/')).map(r=>r.total)))));
    plot(9,Array.from({length:48},(_,i)=>i+1),mult(i=>votes[i],'line'));
    const changes=finalists[2].filter(r=>years.every(y=>finalRanks[y].has(r.name)))
      .map(r=>[r.name,finalRanks[2024].get(r.name).rank,r.rank])
      .sort((a,b)=>Math.abs(b[1]-b[2])-Math.abs(a[1]-a[2])).slice(0,12).reverse();
    byId(10).style.height='420px';
    plot(10,changes.map(m=>m[0]),[series('2024 至 2026 提升',changes.map(m=>m[1]-m[2]))],'位',{},true);
  }
  function comparisons(light){
    // Keep the original account ranking, including secondary accounts.
    const thresholds=years.map(y=>electionFinals[y][47][4]/10);
    const gaps=years.map((y,i)=>{const z=finalRanks[y].get('张倩');return z.total==null?null:round(z.total-thresholds[i]);});
    const scale=Math.max(1,...gaps.map(Math.abs));
    const outside=annual.map((a,i)=>round(light[i]-total(a.top.map(f=>f[1]))));
    const half=annual.map((a,i)=>{
      let sum=0;
      const at=a.top.findIndex(([,v])=>(sum+=Math.round(v*10))*2>=Math.round(light[i]*10));
      return at<0?null:{count:at+1,votes:sum/10};
    });
    const ticks=Math.max(...half.map(h=>h?.count??0));
    function row(id,y,title,amount,bar,caption){
      byId(id).insertAdjacentHTML('beforeend',`<section><header><time>${y}</time><strong>${title}</strong><span>${amount}</span></header><div class="rail">${bar}</div>${caption}</section>`);
    }
    years.forEach((y,i)=>{
      const gap=gaps[i],width=50*Math.abs(gap)/scale;
      if(gap==null) row(11,y,'总票未公布','票差未知','','第 48 名：'+fmt(thresholds[i])+' 票');
      else row(11,y,(gap<0?'落后 ':gap>0?'领先 ':'持平 ')+fmt(Math.abs(gap))+' 票',money(Math.abs(gap)),
        `<i style="left:${gap<0?50-width:50}%;width:${width}%;background:${gap<0?'#fa8792':'#42cbb4'}"></i>`,
        '第 48 名：'+fmt(thresholds[i])+' 票');
      row(12,y,fmt(outside[i])+' 票',money(outside[i]),
        `<i style="width:${100*outside[i]/Math.max(...outside)}%;background:#56aff0"></i>`,
        '占当年明票 '+(100*outside[i]/light[i]).toFixed(2)+'%');
      const h=half[i];
      row(13,y,h?'前 '+h.count+' 个账号':'超过 20 个账号',h?money(h.votes):'',
        Array.from({length:ticks},(_,k)=>k<h?.count?'<i class="on"></i>':'<i></i>').join(''),
        h?fmt(h.votes)+' 票 · 占 '+(100*h.votes/light[i]).toFixed(2)+'%':'未达到一半');
    });
  }
  function personal(){
    const light=members.map(a=>a.find(m=>m[0]==='张倩')[1]);
    if(byId(11)) comparisons(light);
    const official=years.map(y=>electionFinals[y]?.find(m=>m[0]==='张倩'));
    const rank=members.map(a=>a.findIndex(m=>m[0]==='张倩')+1);
    const percent=k=>annual.map((a,i)=>round(total(a.top.slice(0,k).map(f=>f[1]))*100/light[i]));
    const sum=document.getElementById('sumCards');
    if(sum)sum.innerHTML=years.map((y,i)=>y+' 明票 #'+rank[i]+' · '+fmt(light[i])+' 票 · '+money(light[i])+' · '+annual[i].count+' 人').join('<br>');
    plot(1,years,[series('明票',rank,'line'),series('官方',official.map((r,i)=>r?electionFinals[years[i]].indexOf(r)+1:null),'line')],'名',{inverse:true,min:30,max:72});
    byId(2).style.height='330px';
    const lightLabel={show:true,position:'inside',color:'#fff',fontWeight:'bold',fontSize:11,formatter:p=>'明票\n'+fmt(p.value)};
    const darkLabel={show:true,position:'top',distance:5,fontSize:11,
      rich:{sum:{fontWeight:'bold',color:ink,fontSize:11,lineHeight:17},gap:{color:report?'#a84600':'#ffbd6c',fontSize:11}},
      formatter:p=>p.value==null?'':'{sum|总 '+fmt(official[p.dataIndex][4]/10)+'}\n{gap|暗 +'+fmt(p.value)+'}'};
    plot(2,years,[{...series('明票',light),stack:'scores',label:lightLabel},{...series('暗票差额',official.map(r=>r?.[4]!=null?(r[4]-r[1])/10:null)),stack:'scores',label:darkLabel,itemStyle:{color:'rgba(245,157,48,.12)',borderColor:'#e68a20',borderType:'dashed',borderWidth:1.5,decal:{symbol:'rect',dashArrayX:[1,0],dashArrayY:[2,4],rotation:-0.8,color:'#e68a20'}}}],'票',{max:28000});
    plot(3,years,[series('粉丝数',annual.map(a=>a.count))],'人');
    plot(4,years,[1,5,10,20].map(k=>({
      ...series('前'+k,percent(k),'line'),
      label:{show:true,color:ink,fontSize:11,distance:1,position:k===20?'top':'bottom',formatter:'{c}%'}
    })),'%',{min:0,max:100,interval:20});
    plot(5,years,[series('头号粉丝',annual.map(a=>a.top[0][1]))]);
    plot(6,years,[series('基尼系数',annual.map(a=>a.gini),'line')],'',{min:.8,max:1});
    if(byId(7)){
      const rows=zqSupport.rows;
      const max=Math.max(...rows.flatMap(r=>Object.values(r.byYear).map(zqSupport.known)));
      const add=(parent,tag,text='')=>{
        const node=document.createElement(tag);
        node.textContent=text;
        parent.append(node);
        return node;
      };
      rows.forEach((r,i)=>{
        const section=add(byId(7),'section');
        const header=add(section,'header');
        add(header,'b',(i+1)+'. '+r.name);
        add(header,'span',fmt(r.total/10)+' 票 · '+money(r.total/10));
        years.forEach((year,j)=>{
          const line=add(section,'div');
          line.className='fanYear';
          add(line,'time',year).style.color=colors[j];
          const ids=add(line,'span');
          const entry=r.byYear[year];
          if(!entry){ids.textContent='未匹配';return;}
          for(const a of entry.accounts){
            const rank=a.rank?'#'+a.rank:'榜外';
            add(ids,'small',a.raw+' · '+rank+(entry.accounts.length>1?' · '+fmt(a.votes/10)+' 票':''));
          }
          const track=add(line,'i');
          const fill=add(track,'em');
          fill.style.background=entry.dark?'#439ae2':colors[j];
          fill.style.width=(100*entry.votes/max)+'%';
          if(entry.dark){
            const dark=add(track,'em');
            dark.className='darkPart';
            dark.style.width=(100*entry.dark/max)+'%';
            add(ids,'small','明票 '+fmt(entry.votes/10)+' 票 · '+money(entry.votes/10));
            add(ids,'small','暗票 +'+fmt(entry.dark/10)+' 票 · '+money(entry.dark/10)).className='darkText';
          }
          const value=zqSupport.known(entry)/10;
          add(line,'strong',fmt(value)+' 票');
          add(line,'b',money(value));
        });
      });
    }
    const gifts=[...new Set(annual.flatMap(a=>a.gifts.map(g=>g[0])))];
    plot(8,years,gifts.map(n=>({...series(n+' 票礼物',annual.map(a=>a.gifts.find(g=>g[0]===n)?.[1]??0)),stack:'gift'})));
    plot(9,years,[series('人均明票',annual.map((a,i)=>round(light[i]/a.count)))]);
    plot(10,years,[series('头号粉丝占比',percent(1),'line')],'%');
  }
  if(document.currentScript.dataset.group)group();else personal();
})();
