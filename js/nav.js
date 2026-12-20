/* 左側功能選單（像 Google Keep）：切換「企劃書／成果冊」。
   電腦（≥900px）：固定在左邊，左上漢堡鈕切換「展開（圖示＋文字）／收合（只有圖示）」，記在這台裝置。
   手機：收成抽屜，按頁首左上的漢堡鈕（data-nav-open）從左邊滑出，點外面、按返回鍵或選了功能就關。
   選單放在 DC 模板外面（直接掛在 body），樣式寫在這支檔案裡，不會被 morphdom 改寫，也不怕 CSS 快取跟 JS 版本對不上。 */
(function () {
  var ITEMS = [
    { id: 'proposal', href: 'index.html', label: '企劃書', en: 'PROPOSAL',
      ico: '<path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z"/><path d="M14 3.5V8h4.5"/><path d="M9 12.5h6M9 16h4"/>' },
    { id: 'report', href: 'report.html', label: '成果冊', en: 'REPORT',
      ico: '<path d="M4.5 5.5c2.6-.9 5.1-.6 7.5 1v13c-2.4-1.6-4.9-1.9-7.5-1z"/><path d="M19.5 5.5c-2.6-.9-5.1-.6-7.5 1v13c2.4-1.6 4.9-1.9 7.5-1z"/>' }
  ];
  var cur = /report\.html$/i.test(location.pathname) ? 'report' : 'proposal';
  var root = document.documentElement;
  function get(k, d) { try { return localStorage.getItem('proposal-' + k) || d; } catch (e) { return d; } }
  function put(k, v) { try { localStorage.setItem('proposal-' + k, v); } catch (e) {} }

  var css = [
    /* 讓出左側空間（只有電腦） */
    '@media (min-width:900px){body{padding-left:calc(var(--nav-w) + var(--sa-left,0px));transition:padding-left .32s cubic-bezier(.2,.8,.2,1)}}',
    ':root{--nav-w:84px}:root.nav-wide{--nav-w:256px}',
    '.snav{position:fixed;left:0;top:0;bottom:0;z-index:70;display:flex;flex-direction:column;gap:4px;width:calc(var(--nav-w) + var(--sa-left,0px));padding:calc(18px + var(--sa-top,0px)) 0 calc(18px + var(--sa-bottom,0px)) var(--sa-left,0px);background:var(--bg);color:var(--ink);font:15px/1.6 "Jost","Noto Sans TC",system-ui,"PingFang TC","Microsoft JhengHei",sans-serif;overflow:hidden;transition:width .32s cubic-bezier(.2,.8,.2,1),transform .36s cubic-bezier(.2,.9,.25,1),background-color .2s;-webkit-user-select:none;user-select:none}',
    '.snav-top{display:flex;align-items:center;gap:14px;height:48px;padding-left:18px;margin-bottom:14px;white-space:nowrap}',
    '.snav-burger{flex:none;width:48px;height:48px;padding:0;border:0;border-radius:50%;background:transparent;color:var(--ink);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;transition:background-color .2s,transform .3s cubic-bezier(.34,1.56,.64,1)}',
    '.snav-burger:active{transform:scale(.92)}',
    '@media (hover:hover){.snav-burger:hover{background:var(--blk2)}}',
    '.snav-brand{display:flex;flex-direction:column;line-height:1.15;transition:opacity .2s}',
        '.snav-brand b{font-size:22px;font-weight:500;letter-spacing:.04em}',
    '.snav-list{display:flex;flex-direction:column;gap:4px;margin:0;padding:0;list-style:none}',
    '.snav-item{position:relative;display:flex;align-items:center;gap:22px;height:52px;margin-right:14px;padding:0 0 0 30px;border-radius:0 999px 999px 0;color:var(--ink);text-decoration:none;white-space:nowrap;font-size:15.5px;font-weight:500;letter-spacing:.08em;transition:background-color .2s,color .2s,margin .32s cubic-bezier(.2,.8,.2,1),border-radius .32s,padding .32s cubic-bezier(.2,.8,.2,1)}',
    '.snav-item svg{flex:none;width:24px;height:24px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;transition:transform .3s cubic-bezier(.34,1.56,.64,1)}',
    '.snav-item .lbl{transition:opacity .2s}',
    '@media (hover:hover){.snav-item:hover{background:var(--blk2)}.snav-item:hover svg{transform:scale(1.08)}}',
    '.snav-item:active svg{transform:scale(.9)}',
    '.snav-item[aria-current="page"]{background:var(--acc);color:var(--acc-ink)}',
    '.snav-item[aria-current="page"] svg{stroke-width:2}',
    '.snav-item:focus-visible,.snav-burger:focus-visible{outline:2px solid var(--ink);outline-offset:-2px}',
    /* 電腦收合：只留圖示，選中變成圓角膠囊 */
    '@media (min-width:900px){',
    '  :root:not(.nav-wide) .snav-brand,:root:not(.nav-wide) .snav-item .lbl{opacity:0;pointer-events:none}',
    '  :root:not(.nav-wide) .snav-item{margin:0 14px;padding-left:16px;border-radius:999px}',
    '  .snav-scrim,[data-nav-open]{display:none}',
    '}',
    /* 手機：抽屜 */
    '@media (max-width:899px){',
    '  .snav{width:min(300px,84vw);padding-left:var(--sa-left,0px);background:var(--blk);box-shadow:0 0 0 1px var(--hair),0 24px 48px -12px rgba(0,0,0,.35);border-radius:0 24px 24px 0;transform:translateX(-104%);visibility:hidden;transition:transform .36s cubic-bezier(.2,.9,.25,1),visibility 0s .36s}',
    '  :root.nav-open .snav{transform:none;visibility:visible;transition:transform .42s cubic-bezier(.2,.9,.25,1),visibility 0s}',
    '  .snav-item{padding-left:26px}',
    '  .snav-scrim{position:fixed;inset:0;z-index:69;background:color-mix(in srgb,var(--bg) 72%,transparent);opacity:0;pointer-events:none;transition:opacity .3s}',
    '  :root.nav-open .snav-scrim{opacity:1;pointer-events:auto}',
    '}',
    ':root[data-motion="off"] .snav,:root[data-motion="off"] .snav *,:root[data-motion="off"] body{transition:none}',
    '@media (prefers-reduced-motion:reduce){.snav,.snav *,body{transition:none}}',
    '@media print{.snav,.snav-scrim{display:none}body{padding-left:0}}'
  ].join('\n');

  var st = document.createElement('style');
  st.textContent = css;
  document.head.appendChild(st);

  var wide = get('nav', innerWidth >= 1400 ? 'wide' : 'narrow') === 'wide';
  root.classList.toggle('nav-wide', wide);

  var BURGER = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
  var nav = document.createElement('nav');
  nav.className = 'snav';
  nav.id = 'snav';
  nav.setAttribute('aria-label', '功能');
  nav.innerHTML =
    '<div class="snav-top"><button type="button" class="snav-burger" aria-controls="snav">' + BURGER + '</button>' +
    '<div class="snav-brand"><b>Noah</b></div></div>' +
    '<ul class="snav-list">' + ITEMS.map(function (it) {
      return '<li><a class="snav-item" href="' + it.href + '" data-id="' + it.id + '" aria-label="' + it.label + '"' +
        (it.id === cur ? ' aria-current="page"' : '') + '>' +
        '<svg viewBox="0 0 24 24" aria-hidden="true">' + it.ico + '</svg><span class="lbl">' + it.label + '</span></a></li>';
    }).join('') + '</ul>';
  var scrim = document.createElement('div');
  scrim.className = 'snav-scrim';
  document.body.appendChild(scrim);
  document.body.appendChild(nav);

  var burger = nav.querySelector('.snav-burger');
  var mq = matchMedia('(min-width:900px)');
  function sync() {
    var open = root.classList.contains('nav-open');
    burger.setAttribute('aria-label', mq.matches ? (root.classList.contains('nav-wide') ? '收合選單' : '展開選單') : '關閉選單');
    burger.setAttribute('aria-expanded', String(mq.matches ? root.classList.contains('nav-wide') : open));
  }
  function setOpen(v) { root.classList.toggle('nav-open', v); sync(); }
  sync();
  mq.addEventListener('change', function () { setOpen(false); });

  burger.addEventListener('click', function () {
    if (mq.matches) {
      var w = !root.classList.contains('nav-wide');
      root.classList.toggle('nav-wide', w);
      put('nav', w ? 'wide' : 'narrow');
      sync();
    } else setOpen(false);
  });
  scrim.addEventListener('click', function () { setOpen(false); });
  /* 頁首的漢堡鈕在 DC 模板裡，會被重畫，所以用事件委派 */
  document.addEventListener('click', function (e) {
    if (e.target.closest && e.target.closest('[data-nav-open]')) setOpen(true);
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('nav-open')) setOpen(false); });

  /* 換功能：同一頁就只關抽屜；不同頁用 replace，不會在返回鍵堆一串歷史 */
  nav.addEventListener('click', function (e) {
    var a = e.target.closest('.snav-item');
    if (!a || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    if (a.getAttribute('data-id') === cur) return setOpen(false);
    nav.querySelectorAll('.snav-item').forEach(function (x) { x.removeAttribute('aria-current'); });
    a.setAttribute('aria-current', 'page');
    var go = function () { location.replace(a.getAttribute('href')); };
    var dc = document.getElementById('dc-root');
    if (dc && root.getAttribute('data-motion') !== 'off' && dc.animate) {
      dc.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: 'forwards' }).onfinish = go;
      setTimeout(go, 400);
    } else go();
  });

  /* 安卓返回鍵：抽屜開著就先關抽屜，其他交給原本的處理
     （頁面自己的 __appBack 可能比這支晚設，所以攔截設定，永遠包在外層） */
  var pageBack = window.__appBack;
  function navBack() {
    if (root.classList.contains('nav-open')) { setOpen(false); return true; }
    return pageBack ? pageBack() : false;
  }
  Object.defineProperty(window, '__appBack', {
    configurable: true,
    get: function () { return navBack; },
    set: function (fn) { pageBack = fn; }
  });
})();
