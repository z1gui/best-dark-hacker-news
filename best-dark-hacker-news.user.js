// ==UserScript==
// @name         Best Dark Hacker News
// @name:zh-CN   Hacker News 深色主题与阅读增强
// @namespace    https://github.com/z1gui
// @version      1.5.1
// @description  Dark theme for Hacker News with improved readability, visited story indicators and responsive layout.
// @description:zh-CN 为 Hacker News 提供深色主题、已读标记、阅读体验优化及移动端适配。
// @author       z1gui
// @match        https://news.ycombinator.com/*
// @icon         https://news.ycombinator.com/y18.svg
// @homepageURL  https://github.com/z1gui/best-dark-hacker-news
// @supportURL   https://github.com/z1gui/best-dark-hacker-news/issues
// @grant        none
// @run-at       document-end
// ==/UserScript==


(() => {
  'use strict';
  // 仅处理 HN 的 HTML 页面，保留原生导航、投票及评论折叠事件。
  if (document.contentType !== 'text/html') return;
  const style = document.createElement('style');
  style.id = 'better-hn-dark';
  style.textContent = `
    :root { color-scheme: dark; --muted:#adb4be; --accent:#ffad70; }
    body { margin:0; padding:12px; background:#1a1a1a; }
    body, td, body font { color:#d8dadd; }
    body a:any-link { color:#d8dadd; }
    #hnmain { width:94%; max-width:1000px; min-width:0; margin:auto; background:#232323; }
    /* 用实际包含新闻行的表定位列表，避免把页脚也拉宽。 */
    #hnmain :is(.hn-list,.itemlist,.fatitem,.comment-tree,.comtr > td > table) {
      width:100%; border-collapse:collapse;
    }
    #hnmain td:has(> table .pagetop) { background:#292929; padding:7px; border-top:3px solid #ff803e; }
    /* 覆盖 HN 给已访问菜单链接指定的黑色，包含右侧用户名。 */
    #hnmain .pagetop { line-height:1.6; color:#afb4bb; }
    #hnmain .pagetop a:any-link { color:#e5e7eb; }
    #hnmain .pagetop :is(.hnname,.topsel) a, #hnmain .pagetop a.topsel { color:var(--accent); }
    #hnmain .pagetop a:any-link:hover { color:#ffba89; }

    /* 标题与副标题共享一条背景，鼠标和键盘均可高亮整条新闻。 */
    .hn-list tr.spacer { display:none; }
    .hn-list tr.hn-even, .hn-list tr.hn-even + tr { background:#1a1a1a; }
    .hn-list tr.athing > td { padding-top:10px; vertical-align:top; }
    .hn-list .athing > td:first-child { width:32px; padding-left:6px; }
    #hnmain .rank { font-size:13px; line-height:24px; color:#92a7bb; }
    #hnmain .votelinks { width:24px; padding-top:4px; }
    #hnmain .hn-list .athing > .votelinks { padding-top:14px; }
    #hnmain .votearrow { filter:brightness(1.5); }
    #hnmain .titleline > a { font-size:17px; line-height:1.45; color:#eee; overflow-wrap:anywhere; }
    /* 保留浏览器历史配色，本机点击记录同时标记整行，兼容双语标题。 */
    #hnmain .titleline > a:visited, #hnmain .hn-read .titleline > a { color:#96b5aa; }
    .hn-list .hn-read > td:first-child, .hn-list .hn-read + tr > td:first-child {
      box-shadow:inset 3px 0 #58c894;
    }
    .hn-list .hn-read .rank { position:relative; }
    .hn-list .hn-read .rank::after {
      content:"✓"; position:absolute; top:20px; right:0; color:#58e6a5;
      font:bold 16px/18px system-ui; pointer-events:none; user-select:none;
    }
    .hn-list .hn-read td:first-child { overflow:visible; }
    #hnmain :is(.subtext,.comhead,.subtext a,.comhead a,.yclinks,.yclinks a) {
      color:var(--muted); font-size:12px; line-height:1.65;
    }
    #hnmain .subtext { padding:2px 6px 10px 0; }
    #hnmain :is(.subline,.subtext) > a[href^="item?id="]:last-child,
    #hnmain .comhead a[href^="user?"], #hnmain .morelink { color:var(--accent); }
    @media (hover:hover) {
      .hn-list tr.athing:hover, .hn-list tr.athing:hover + tr,
      .hn-list tr.athing:has(+ tr:hover), .hn-list tr.athing + tr:hover { background:#34302c; }
    }
    #hnmain a:any-link:hover { color:#ffba89; text-decoration:underline; }
    :focus-visible { outline:2px solid var(--accent); outline-offset:2px; }
    .hn-list tr.athing:focus-within, .hn-list tr.athing:focus-within + tr,
    .hn-list tr.athing:has(+ tr:focus-within), .hn-list tr.athing + tr:focus-within { background:#34302c; }

    /* 评论不套用新闻序号列和条纹，保留 HN 的回复缩进。 */
    #hnmain .comment-tree td.default { width:100%; }
    #hnmain .comtr > td { padding:8px 6px; border-top:1px solid #373737; }
    #hnmain .comment { max-width:none; overflow:visible; }
    #hnmain :is(.commtext,.toptext) { font-size:15px; line-height:1.6; overflow-wrap:anywhere; color:#b2b2b2; }
    #hnmain :is(.commtext,.toptext).c00, #hnmain .toptext { color:#ddd; }
    #hnmain :is(.commtext,.toptext) a { color:#97c8fa; text-decoration:underline; }
    #hnmain pre { padding:10px; background:#181818; border-radius:4px; }
    input,textarea,select { box-sizing:border-box; max-width:100%; background:#191919; color:#eee;
      border:1px solid #616161; border-radius:4px; padding:6px 8px; }
    input[type=submit] { cursor:pointer; background:#373737; }
    input[type=submit]:hover { border-color:var(--accent); }
    #hnmain textarea { width:100%; min-width:0; resize:vertical; line-height:1.5; }
    @media (max-width:800px) {
      body { padding:0; margin:0; }
      #hnmain { width:100%; }
      #hnmain .titleline > a { font-size:16px; }
      .hn-list .athing > td:first-child { width:23px; padding-left:2px; }
      #hnmain .hn-list td.title:last-child { padding-right:6px; }
      #hnmain .ind img { max-width:25vw; }
      #hnmain textarea { width:100%; field-sizing:content; min-height:7em; }
      #hnmain .comment a { display:inline; white-space:normal; overflow-wrap:anywhere; }
    }
  `;
  document.head.append(style);

  // 仅给新闻列表分组，保留原始 spacer 节点和详情页内容。
  const rows = [...document.querySelectorAll('#hnmain tr.athing.submission')]
    .filter(row => !row.closest('.fatitem'));
  // 只记录最近 2000 个文章编号，不收集标题、网址或账号。
  const readKey = 'better-hn.read.v1';
  function readHistory() {
    try {
      const ids = JSON.parse(localStorage.getItem(readKey) || '[]');
      return new Set(Array.isArray(ids) ? ids : []);
    } catch (error) {
      console.warn('[Better HN] 无法读取已读记录', error);
      return new Set();
    }
  }
  function markRead(event) {
    if (event.type === 'auxclick' && event.button !== 1) return;
    const row = event.currentTarget.closest('tr.submission');
    if (!row || !/^\d+$/.test(row.id)) return;
    row.classList.add('hn-read');
    const ids = readHistory();
    ids.delete(row.id);
    ids.add(row.id);
    try {
      localStorage.setItem(readKey, JSON.stringify([...ids].slice(-2000)));
    } catch (error) {
      console.warn('[Better HN] 已读标记仅本页有效', error);
    }
  }
  const historyIds = readHistory();
  rows.forEach((row, index) => {
    row.closest('table').classList.add('hn-list');
    row.classList.toggle('hn-even', index % 2 === 1);
    row.classList.toggle('hn-read', historyIds.has(row.id));
    const title = row.querySelector('.titleline > a');
    title?.addEventListener('click', markRead);
    title?.addEventListener('auxclick', markRead);
  });
  // 同步其他标签页的阅读状态及浏览器后退缓存。
  function refreshRead() {
    const ids = readHistory();
    rows.forEach(row => row.classList.toggle('hn-read', ids.has(row.id)));
  }
  window.addEventListener('storage', event => {
    if (event.key === readKey || event.key === null) refreshRead();
  });
  window.addEventListener('pageshow', event => { if (event.persisted) refreshRead(); });
  // 仅外部文章新开标签，Ask HN、评论和翻页保持站内导航。
  let external = 0;
  document.querySelectorAll('#hnmain .titleline > a[href]:not([target])').forEach(link => {
    if (!/^https?:$/.test(link.protocol) || link.origin === location.origin) return;
    link.target = '_blank';
    link.relList.add('noopener');
    external++;
  });
  console.debug('[Better HN 1.5.1] 样式已加载', { page: location.pathname, stories: rows.length, external });
})();
