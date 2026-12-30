function chartError(error) {
  console.error(error);
  const box = document.getElementById('loading') || document.createElement('div');
  box.textContent = '图表加载失败：' + error.message;
  box.style.cssText = 'background:#ffe8e8;color:#841919;text-align:center;padding:12px';
  document.body.prepend(box);
}

window.addEventListener('DOMContentLoaded', () => {
  if (!window.echarts) {
    chartError(new Error('缺少图表库，请保留网站的 vendor 文件夹'));
    return;
  }
  const observer = new ResizeObserver(entries => {
    for (const {target} of entries) echarts.getInstanceByDom(target)?.resize();
  });
  const watch = () => {
    document.querySelectorAll('[_echarts_instance_]').forEach(node => observer.observe(node));
  };
  watch();
  new MutationObserver(watch).observe(document.body, {subtree:true, attributes:true, attributeFilter:['_echarts_instance_']});
});

async function loadVotes(mode) {
  const status = document.getElementById('source');
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  async function api(name, options) {
    const res = await fetch('https://xox48.top/Api/' + name, {...options, signal:controller.signal});
    if (!res.ok) throw new Error(name);
    return (await res.json()).data;
  }
  try {
    const {list:members} = await api('vote2024');
    if (!(members.length >= 48)) throw new Error('成员榜不完整');
    members.sort((a,b) => b.vote - a.vote);
    const result = {members};
    if (mode === 'zq') {
      const target = members.find(m => m.nickname === '张倩');
      result.detail = await api('votefans', {
        method:'POST', body:new URLSearchParams({user_id:target.cy_id})
      });
      if (!result.detail.list?.length || !result.detail.gift?.length) throw new Error('贡献榜不完整');
    } else {
      const [fans, gifts] = await Promise.all([api('fansrank'), api('vote999')]);
      if (!fans.list?.length || !gifts.list?.length) throw new Error('榜单不完整');
      result.fans = fans.list.sort((a,b) => b.vote - a.vote);
      result.vote999 = gifts.list;
    }
    status.textContent = 'xox48.top · 接口读取时间 ' + new Date().toLocaleString();
    return result;
  } catch (error) {
    console.warn('使用存档', error);
    status.textContent = '接口不可用 · 显示存档 ' + voteArchive.date;
    // The archived 999 list stores names only. Its first 50 match the final API sample.
    const giftWindow = voteArchive.date === '2026-12-30 01:08'
      ? {start:'08-08 17:58:05',end:'08-08 18:00:16'} : null;
    return {...voteArchive, giftWindow, vote999:voteArchive.vote999.map(cy_name => ({cy_name}))};
  } finally {
    clearTimeout(timer);
  }
}
