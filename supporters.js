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
recordStatus('沈馨 蒋欣洳 李继醇 曾昕妍 刘思雨 王天娇 葛俊言 张宸 刘诗彤 李婷 黄孟浠 柳雨呈 曹可甜 刘婧阳 徐佳琳 陈嘉仪 应籽言 郑柯炜 钟郭菲杨 丁小凡 韩云伊 何绮多 黄子珊 黄子欣 吉雅楠 李沁洁 刘钇霏 秦箐忆 杨宝君 臧文萱 曾雪婷',[2024],'未入团');
recordStatus('沈馨 李继醇 曾昕妍 王天娇 张宸 刘诗彤 李婷 黄孟浠 柳雨呈 曹可甜 刘婧阳 徐佳琳 陈嘉仪 应籽言 丁小凡 韩云伊 何绮多 黄子珊 吉雅楠 李沁洁 刘钇霏 杨宝君 臧文萱',[2025],'未入团');
recordStatus('蒋欣洳 刘思雨 郑柯炜 钟郭菲杨 黄子欣 秦箐忆 曾雪婷',[2025],'总选后入团');
recordStatus('葛俊言',[2025],'未参选');
recordStatus('孔渊',[2024],'未参选');
recordStatus('孔渊 邓惠恩',[2026],'已退团');
recordStatus('黄怡慈 陈雨孜 卢天惠 陈蓁蓁 梁娇 林芝 郑照暄 梁乔 冯思佳 孙语姗 尤可莹 梁怀方 王思予 吴睿莎 张羽多 谢珊珊 李嘉怡 王禹诺 郝茹馨',[2026],'已退团');
recordStatus('王奕 周诗雨 郑丹妮 费沁源 张润 杨若惜 黄恩茹 马玉灵 彭嘉敏 邵雪聪 朱涵佳 张睿婕 郭爽 郝婧怡 张月铭 何阳青青 王依柳 谢天依 左婧媛 陈真允一 卢晨昕 罗颍宸 王紫澍 温冰冰 吴欣怡 夏奕欣 张曼妮 马蕴珊 吴羽霏 庄雅雯',[2025,2026],'已退团');
recordStatus('袁一琦',[2025,2026],'升堂');
recordStatus('刘力菲 唐莉佳 曾艾佳 沈小爱',[2025,2026],'2025 年毕业');
recordStatus('韩家乐 赵天杨 刘洁',[2025],'未参选（2026 年毕业）');
recordStatus('刘增艳 田姝丽 韩家乐 赵天杨 刘洁',[2026],'2026 年毕业');
recordStatus('宋昕冉 柏欣妤 青钰雯 金莹玥',[2026],'未参选（2027 年毕业）');
recordStatus('鲍雨欣 雷瑞妍 唐果 白佳媛 王阙蝶舞 徐郑子滢 许泳怡 包楹 金宛莹 单子涵 马明萱 朱文露 徐沁楠 卓思佳 刘思田 陈子悦 刘艾萌 罗婕桢 刘莹莹 秦晓芸 朱怡霖',[2024],'总选后入团');
recordStatus('杨添淩',[2024],'暂休');
recordStatus('陈诗莹 谢林容 万芳源 张佳仪 朱丽娜 曾雨思 韩梓轩 刘柳茜 魏诗绮 王紫萱 王紫媛 韩鑫缘 孔美迪 李想 张臻 赵子涵 乔诗然 张婷婷 朱语凝 张雅童 郑依依 郭庆恩 温舒涵 应立婷 郝冰圆 何诗雨 廖雨涵 王振楠 余茜果 周雨涵 黄蔚 许恩乔 胡琪涵 程怡雯 张伶 耿钰嘉 王相懿 李嘉琪 王靖雨 王艺淇 熊玊清 郑佳男 张于馨 吴曦芮 张慈柔 赵汇妤 张雁婷',[2024],'未入团');
recordStatus('许涵婧 赵文凤 姚锦杰 袁希璨 李秋月',[2024],'未参选');
recordStatus('张幼柠',[2025],'2025 年毕业');
recordStatus('王芊诺 冼燊楠 张书瑀',[2025],'不再统计');
recordStatus('骆羽庭 石梦湲 张钰叶 彭夕株 马可悦 蒙晓丽 王永祺 张咏琪 何梦迪 任烨彦 吴云 张芷欣',[2025],'已退团');
recordStatus('洪静雯',[2025],'已退团（2025 年退团）');
recordStatus('曾雨思 韩梓轩 刘柳茜 魏诗绮 王紫萱 王紫媛 朱语凝 张雅童 何诗雨 廖雨涵 王振楠 余茜果 周雨涵 李嘉琪 王靖雨 王艺淇 熊玊清 郑佳男 张于馨 张婷婷',[2025],'总选后入团');
recordStatus('杨添淩',[2025],'暂休');
recordStatus('韩鑫缘 孔美迪 李想 张臻 赵子涵 郑依依 郭庆恩 温舒涵 应立婷 吴曦芮 张慈柔 赵汇妤 张雁婷',[2025],'未入团');
recordStatus('郝冰圆',[2025],'未参选');
recordStatus('龙亦瑞',[2025],'未参选（2026 年毕业）');
recordStatus('张幼柠',[2026],'2025 年毕业');
recordStatus('罗寒月 龙亦瑞',[2026],'2026 年毕业');
recordStatus('王芊诺 冼燊楠 张书瑀',[2026],'不再统计');
recordStatus('黄汝彤 陆靖婷 陈艺 王祉依 张宸祎 高志娴 王思奕 马明萱 付美善 骆羽庭 石梦湲 陈韵佳 姬梦真 张钰叶 彭夕株 徐沁楠 卓思佳 刘艾萌 罗婕桢 刘思田 秦晓芸 朱怡霖 马可悦 蒙晓丽 邱刘佳 王永祺 徐钰清 张咏琪 何梦迪 雷薪梦 任烨彦 吴云 张芷欣 许恩乔 胡琪涵 程怡雯 王相懿',[2026],'已退团');
recordStatus('符冰冰 洪静雯 王阙蝶舞',[2026],'已退团（2025 年退团）');
recordStatus('林恩同 陈诗莹',[2026],'已退团（2026 年退团）');
recordStatus('朱一柠 阿丽米热 黄逸 雷相菊 谭勇航',[2026],'总选中途退团，无单推王');
recordStatus('杨媛媛',[2026],'未参选（2027 年毕业）');
// Confirmed years are scoped to a member, never to all uses of a nickname.
const confirmedYears=new Map([
  ['郑照暄',[2024,2025]],
  ['丁子钦',[2024,2025]],
  ['陈珊玲',[2025,2026]],
  ['马欣宇',[2024,2025,2026]],
  ['张琼予',[2024,2025]],
  ...['杨冰怡','王语晨','杨心渝','唐程成'].map(name=>[name,[2025,2026]]),
  ...['王秭歆','杨宇馨','方琪','潘瑛琪','马昕玥'].map(name=>[name,[2024,2026]])
]);
function same(r,y){
  const confirmed=confirmedYears.get(r.name);
  return members.get(r.name).find(x=>x.year===y&&
    (x.id===r.id||(confirmed?.includes(r.year)&&confirmed.includes(y))));
}
// Cross-member identity requires an explicit member and year, not a nickname match.
function kingNote(r){
  const k21=r.year===2025 && r.name==='邓惠恩' && r.id==='notsu';
  const k44=r.year===2024 && r.id==='AppleTreetree' && (r.name==='梅思华'||r.name==='袁艺洁');
  return k21||k44 ? '疑似暗票获得单推王' : '';
}
const crossFans=[
  {name:'江沪',codes:'K01',entries:[[2025,'陈琳'],[2026,'刘思雨','曾雪婷']]},
  {name:'烟若梦醉',codes:'K02',entries:[[2024,'郑照暄'],[2025,'郑照暄'],[2026,'吴志越']]},
  {name:'垃圾堆的小垃圾',codes:'K03',entries:[[2025,'由淼'],[2026,'蒋夏羽']]},
  {name:'夏天的小萝卜',codes:'K04 / K36',entries:[[2024,'赵天杨'],[2026,'郑柯炜','胡丹']]},
  {name:'我的呆毛呢',codes:'K05',entries:[[2025,'刘欣媛'],[2026,'龚晨美']]},
  {name:'👑xxx_Leon、♥',codes:'K06',entries:[[2025,'熊紫轶'],[2026,'黄子欣']]},
  {name:'有病的乌龟',codes:'K07 / K14 / K20',entries:[[2024,'黄宣绮','夏奕欣','马蕴珊','丁子钦'],[2025,'郭晓盈','王佳琪','丁子钦']]},
  {name:'讲不来话',codes:'K08',entries:[[2024,'梁娇','梁乔']]},
  {name:'地狱凤凰-火炎焱燚(490))',codes:'K09',entries:[[2024,'张睿婕','熊紫轶']]},
  {name:'是财财呀',codes:'K10',entries:[[2026,'蒋欣洳','阙佳慧']]},
  {name:'记忆力堪比成年海豹',codes:'K11',entries:[[2026,'由淼','周湘']]},
  {name:'二狗哥（淡河版）',codes:'K12',entries:[[2026,'钟郭菲杨','秦箐忆']]},
  {name:'布衣崽',codes:'K13',entries:[[2025,'周童玥'],[2026,'葛俊言']]},
  {name:'notsu',codes:'K21',entries:[[2024,'邓惠恩','叶溁语'],[2025,'邓惠恩']]},
  {name:'甜心小浪🌊',codes:'K22',entries:[[2024,'谢晓倩'],[2026,'芦馨怡']]},
  {name:'小晴天丶',codes:'K24 / K37',entries:[[2024,'王思予'],[2025,'谢珊珊','焦玥']]},
  {name:'Eric_0118',codes:'K35',entries:[[2025,'孔渊','林奕希','叶溁语']]},
  {name:'卡哇伊骆驼酱（已有闺）',codes:'K38',entries:[[2024,"孙嘉馥"],[2025,"付美善","孙嘉馥"]]},
  {name:'快乐小吗喽',codes:'K39',entries:[[2024,"张羽多"],[2025,"黄蔚"],[2026,"黄蔚"]]},
  {name:'小郑殿下',codes:'K40',entries:[[2024,"孙语姗"],[2025,"程妤涵"]]},
  {name:'北大',codes:'K41',entries:[[2025,"张佳仪","黄怡慈"]]},
  {name:'生煎（期待BEJ重生计划公演',codes:'K42',entries:[[2026,"袁涵","张宸"]]},
  {name:'E=nBSω',codes:'K43',entries:[[2024,"项宇婧","何梦迪"]]},
  {name:'AppleTreetree',codes:'K44',entries:[[2024,"梅思华","袁艺洁"]]},
  {name:'洪玉米',codes:'K45',entries:[[2024,"张咏琪","徐钰涵"]]},
  {name:'落日风暴',codes:'K46',entries:[[2024,"王祉依"],[2026,"温舒涵"]]},
  {name:'李居丽qri🌠',codes:'K47',entries:[[2025,"陈淑钰"],[2026,"张婷婷"]]},
  {name:'夜蝶',codes:'K48',entries:[[2025,"包楹","卓思佳"]]},
  {name:'什么队友，熟吗？（渝爷版）',codes:'K49',entries:[[2025,"张伶","梅思华"]]},
  {name:'拆拆拆啊拆（拆到cgt',codes:'K50',entries:[[2025,"王相懿","袁艺洁"]]},
  {name:'杨枝甘鹿',codes:'K51',entries:[[2026,"许泳怡","魏诗绮"]]},
  {name:'rubyponsibility',codes:'K52',entries:[[2026,"齐灵泉","张雁婷"]]},
  {name:'0xwhy',codes:'K53',entries:[[2026,"王依","张伶"]]},
  {name:'一引清梦音',codes:'K54',entries:[[2024,"张伟依"],[2025,"陆靖婷"]]},
  {name:'吉米吉米',codes:'K55',entries:[[2026,"卢美廷","杨可璐"]]}
];
const crossByRecord=new Map();
for(const fan of crossFans){
  fan.rows=fan.entries.flatMap(([y,...names])=>names.map(n=>members.get(n).find(r=>r.year===y)));
  fan.memberCount=new Set(fan.rows.map(r=>r.name)).size;
  for(const r of fan.rows)crossByRecord.set(r,fan);
}
