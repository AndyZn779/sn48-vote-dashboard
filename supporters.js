const years=[2024,2025,2026];
const members=Map.groupBy(kings,r=>r.name);
// Keep absence reasons separate from supporter records and repeat counts.
const statuses=new Map();
function recordStatus(names,years,label){
  for(const name of names.split(' ')){
    if(!statuses.has(name))statuses.set(name,new Map());
    for(const y of years)statuses.get(name).set(y,label);
  }
}
recordStatus('蒋夏羽 盛乐 张雷雷 黄紫怡 钟亚男 陈俞希 龚晨美 康楚翊 覃柯蒙 阙佳慧 金泓言 李子忻 杨秋野 王佳琪 朱玥彤 郭依晨 谢珊珊 李嘉怡 王禹诺 郝茹馨',[2024],'未入团');
recordStatus('沈馨 蒋欣洳 李继醇 曾昕妍 刘思雨 王天娇 葛俊言 张宸 刘诗彤 李婷 黄孟浠 柳雨呈 曹可甜 刘婧阳 徐佳琳 陈嘉仪 应籽言 郑柯炜 钟郭菲杨 丁小凡 韩云伊 何绮多 黄子珊 黄子欣 吉雅楠 李沁洁 刘钇霏 秦箐忆 杨宝君 臧文萱 曾雪婷',[2024,2025],'未入团');
recordStatus('黄怡慈 陈雨孜 卢天惠 陈蓁蓁 梁娇 林芝 郑照暄 梁乔 冯思佳 孙语姗 尤可莹 梁怀方 王思予 吴睿莎 张羽多 谢珊珊 李嘉怡 王禹诺 郝茹馨',[2026],'已退团');
recordStatus('王奕 周诗雨 郑丹妮 费沁源 张润 杨若惜 黄恩茹 马玉灵 彭嘉敏 邵雪聪 朱涵佳 张睿婕 郭爽 郝婧怡 张月铭 何阳青青 王依柳 谢天依 左婧媛 陈真允一 卢晨昕 罗颍宸 王紫澍 温冰冰 吴欣怡 夏奕欣 张曼妮 马蕴珊 吴羽霏 庄雅雯',[2025,2026],'已退团');
recordStatus('袁一琦',[2025,2026],'升堂');
recordStatus('刘力菲 唐莉佳 曾艾佳 沈小爱',[2025,2026],'2025 年毕业');
recordStatus('韩家乐 赵天杨 刘洁',[2025],'未参选（2026 年毕业）');
recordStatus('刘增艳 田姝丽 韩家乐 赵天杨 刘洁',[2026],'2026 年毕业');
recordStatus('宋昕冉 柏欣妤 青钰雯 金莹玥',[2026],'未参选（2027 年毕业）');
// Confirmed years are scoped to a member, never to all uses of a nickname.
const confirmedYears=new Map([
  ['郑照暄',[2024,2025]],
  ['丁子钦',[2024,2025]],
  ['陈珊玲',[2025,2026]],
  ['马欣宇',[2024,2025,2026]],
  ['张琼予',[2024,2025]],
  ...['杨冰怡','王语晨','杨心渝','唐程成'].map(name=>[name,[2025,2026]]),
  ...['王秭歆','杨宇馨','方琪','潘瑛琪'].map(name=>[name,[2024,2026]])
]);
function same(r,y){
  const confirmed=confirmedYears.get(r.name);
  return members.get(r.name).find(x=>x.year===y&&
    (x.id===r.id||(confirmed?.includes(r.year)&&confirmed.includes(y))));
}
// Cross-member identity requires an explicit member and year, not a nickname match.
const crossFans=[
  {name:'有病的乌龟',codes:'K07 / K14 / K20',entries:[[2024,'黄宣绮','夏奕欣','马蕴珊','丁子钦'],[2025,'郭晓盈','王佳琪','丁子钦']]},
  {name:'布衣崽',codes:'K13',entries:[[2025,'周童玥'],[2026,'葛俊言']]},
  {name:'小晴天丶',codes:'K24',entries:[[2024,'王思予'],[2025,'谢珊珊']]}
];
const crossByRecord=new Map();
for(const fan of crossFans){
  fan.rows=fan.entries.flatMap(([y,...names])=>names.map(n=>members.get(n).find(r=>r.year===y)));
  fan.memberCount=new Set(fan.rows.map(r=>r.name)).size;
  for(const r of fan.rows)crossByRecord.set(r,fan);
}
