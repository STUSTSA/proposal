// 成果冊排版：把資料排成 A4 頁面（794 × 1123 px），預覽和 PDF 共用同一套。
// ReportLayout.build(data, { logo, host }) -> { pages: [{ el, sec }], host }
// 樣式由這支 JS 自己插入（不靠 css 檔），避免網站快取讓新 JS 配到舊 CSS。
(function (root) {
  var W = 794, H = 1123, MX = 60, MT = 52, MB = 64;
  var CW = W - 2 * MX;
  var FONT = "DFKai-SB,'標楷體',BiauKai,'BiauKai TC','LXGW WenKai TC','AR PL UKai TW',serif";
  var NUMF = "Arial,'Helvetica Neue',sans-serif";
  var NAVY = '#0a2a4d', YEL = '#f0bc23', MUTE = '#55606c', LINE = '#9aa6b2', SOFT = '#c5ced8', TH = '#eef2f6', RED = '#d8412f';
  var DOW = ['日', '一', '二', '三', '四', '五', '六'];

  var CSS = [
    '.rbp{position:relative;width:' + W + 'px;height:' + H + 'px;background:#fff;overflow:hidden;font-family:' + FONT + ';color:#1a1a1a;box-sizing:border-box;font-size:15px;line-height:1.6;text-align:left}',
    '.rbp *{box-sizing:border-box}',
    '.rbp .rb-body{position:absolute;left:' + MX + 'px;top:' + MT + 'px;width:' + CW + 'px}',
    '.rbp .rb-hd{display:flex;align-items:center;gap:10px;border-bottom:1.5px solid ' + NAVY + ';padding-bottom:6px;margin-bottom:26px;font-size:11px;color:' + MUTE + ';line-height:1.3}',
    '.rbp .rb-hd img{height:22px;width:auto;display:block}',
    '.rbp .rb-ft{position:absolute;left:0;right:0;bottom:30px;text-align:center;font:12px ' + NUMF + ';color:#7a8591}',
    '.rbp h1{display:block;font-size:25px;margin:0 0 4px;letter-spacing:.12em;color:' + NAVY + ';font-weight:700;line-height:1.35}',
    '.rbp .rb-sub{font-size:13px;color:' + MUTE + ';margin:0 0 16px}',
    '.rbp h2{font-size:17px;margin:20px 0 8px;color:' + NAVY + ';display:flex;flex-wrap:nowrap;align-items:center;gap:9px;line-height:1.4;font-weight:700;letter-spacing:0;flex:none;min-width:0}',
    '.rbp h2:before{content:"";width:5px;height:18px;background:' + YEL + ';border-radius:2px;flex:none}',
    '.rbp h2 small{font-size:12px;color:' + MUTE + ';font-weight:400;margin-left:auto}',
    '.rbp table{border-collapse:collapse;width:100%;table-layout:fixed}',
    '.rbp td,.rbp th{border:1px solid ' + LINE + ';padding:6px 9px;vertical-align:middle;font-size:14px;line-height:1.5;word-break:break-word}',
    '.rbp th{background:' + TH + ';color:' + NAVY + ';font-weight:700;text-align:center}',
    '.rbp .c{text-align:center}.rbp .r{text-align:right;font-family:' + NUMF + ';font-size:13.5px}',
    '.rbp .miss{color:' + RED + '}',
    '.rbp .ppl{display:flex;gap:8px}.rbp .ppl>div{flex:1;line-height:1.3}',
    '.rbp .ppl b{display:block;font:700 22px ' + NUMF + ';color:' + NAVY + '}.rbp .ppl span{font-size:13px}.rbp .ppl i{display:block;font-style:normal;font-size:12px;color:' + MUTE + '}',
    '.rbp .txt{margin:0;padding:0;list-style:none}.rbp .txt li{display:flex;gap:6px;margin-bottom:4px;text-align:justify;font-size:14.5px}.rbp .txt li>span:first-child{flex:none;min-width:1.4em;color:' + NAVY + ';font-family:' + NUMF + ';font-size:13px;padding-top:2px}',
    '.rbp .para{white-space:pre-wrap;text-align:justify;font-size:14.5px;margin:0}',
    '.rbp .photos{display:grid;grid-template-columns:1fr 1fr;gap:20px 22px}',
    '.rbp figure{margin:0}',
    '.rbp .ph{position:relative;width:100%;aspect-ratio:3/2;overflow:hidden;background:#eef0f3;outline:1px solid ' + SOFT + '}',
    '.rbp .ph img{position:absolute;display:block;max-width:none}',
    '.rbp figcaption{font-size:14px;margin-top:6px;display:flex;gap:8px;align-items:baseline;line-height:1.45}',
    '.rbp figcaption b{font:700 11px ' + NUMF + ';color:#fff;background:' + NAVY + ';border-radius:3px;padding:1px 6px;flex:none}',
    '.rbp .kpis{display:flex;gap:10px;margin:4px 0 16px}',
    '.rbp .kpis>div{flex:1;border:1px solid ' + SOFT + ';border-top:3px solid ' + NAVY + ';padding:8px 12px;line-height:1.25}',
    '.rbp .kpis b{display:block;font:700 23px ' + NUMF + ';color:' + NAVY + '}.rbp .kpis span{font-size:12.5px;color:' + MUTE + '}',
    '.rbp .fb{display:grid;grid-template-columns:1fr 1fr;gap:16px 18px;align-items:start}',
    '.rbp .rb-card{border:1px solid ' + SOFT + ';border-left:4px solid ' + YEL + ';padding:8px 12px}',
    '.rbp .rb-card .n{display:flex;gap:8px;align-items:center;font:700 14px ' + NUMF + ';color:' + NAVY + '}',
    '.rbp .rb-card .n span{font:12px ' + FONT + ';color:' + MUTE + ';border:1px solid ' + SOFT + ';border-radius:10px;padding:0 8px}',
    '.rbp .rb-card p{margin:4px 0 0;font-size:14px;text-align:justify;line-height:1.6;white-space:pre-wrap}',
    '.rbp .bud td{vertical-align:top}.rbp .bud ul{margin:0;padding-left:1.1em}.rbp .bud li{margin:0;font-size:13.5px}',
    '.rbp .src{font-size:12px;color:' + MUTE + '}',
    '.rbp .tot td{font-weight:700;background:' + TH + '}',
    '.rbp .sg td{height:34px;padding:3px 8px}.rbp .sg img{height:28px;max-width:100%;object-fit:contain;display:block;margin:0 auto}',
    '.rbp .sphoto{border:1px solid ' + SOFT + ';padding:6px;text-align:center;margin-bottom:12px}.rbp .sphoto img{max-width:100%;max-height:820px;display:block;margin:0 auto}',
    '.rbp .empty{border:1.5px dashed ' + SOFT + ';color:' + MUTE + ';text-align:center;padding:40px 10px;font-size:14px}',
    // 封面
    '.rbp .cv-hd{position:absolute;left:' + (MX - 2) + 'px;top:' + (MT - 2) + 'px;width:' + (CW + 4) + 'px;display:grid;grid-template-columns:47% 53%;border:2px solid #FBC415;font-weight:700;font-size:13px;line-height:1.35}',
    '.rbp .cv-hd>div:first-child{border-right:1px solid #FFD454;display:flex;align-items:center;justify-content:center;padding:4px 8px}',
    '.rbp .cv-hd>div:last-child{background:#FFFFBB;display:flex;flex-direction:column}',
    '.rbp .cv-hd>div:last-child>div{padding:5px 8px}.rbp .cv-hd>div:last-child>div:first-child{border-bottom:1px solid #FFD454}',
    '.rbp .cv-t{position:absolute;left:' + MX + 'px;width:' + CW + 'px;text-align:center;font-weight:700;font-size:21px;line-height:1.55}',
    '.rbp .cv-img{position:absolute;left:' + MX + 'px;width:' + CW + 'px}',
    '.rbp .cv-info{position:absolute;left:' + MX + 'px;width:' + CW + 'px;bottom:110px;font-weight:700;font-size:17px;line-height:1.75}'
  ].join('\n');

  function ensureCss() {
    if (document.getElementById('rb-layout-css')) return;
    var st = document.createElement('style'); st.id = 'rb-layout-css'; st.textContent = CSS;
    document.head.appendChild(st);
  }

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function num(x) { var n = Number(x); return isFinite(n) ? n : 0; }
  function money(n) { return Math.round(num(n)).toLocaleString('en-US'); }
  function signed(n) { n = Math.round(num(n)); return n === 0 ? '0' : (n > 0 ? '+' : '−') + Math.abs(n).toLocaleString('en-US'); }
  function or(v, fb) { return v ? esc(v) : '<span class="miss">' + esc(fb) + '</span>'; }
  function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  // 日期：2026-11-23 -> 115年11月23日(一)
  function rocDate(d, withDow) {
    if (!d) return '';
    var p = String(d).split('-'), y = Number(p[0]), m = Number(p[1]), dd = Number(p[2]);
    if (!y || !m || !dd) return '';
    var s = (y - 1911) + '年' + m + '月' + dd + '日';
    if (withDow) s += '(' + DOW[new Date(y, m - 1, dd).getDay()] + ')';
    return s;
  }
  function hm(t, style) {
    if (!t) return '';
    var p = String(t).split(':');
    return style === 'zh' ? p[0] + '時' + p[1] + '分' : p[0] + ':' + p[1];
  }
  function timeZh(f) {
    var d = rocDate(f.date, true);
    if (!d || !f.start || !f.end) return '';
    return d + hm(f.start, 'zh') + '至' + hm(f.end, 'zh');
  }
  function people(f) {
    var sm = num(f.staffM), sf = num(f.staffF), pm = num(f.partM), pf = num(f.partF);
    return { sm: sm, sf: sf, pm: pm, pf: pf, staff: sm + sf, part: pm + pf, all: sm + sf + pm + pf };
  }
  function budgetSum(rows) {
    var o = { budget: 0, actual: 0 };
    rows = (rows || []).filter(function (r) { return r.item || r.budget || r.actual; });
    rows.forEach(function (r) {
      o.budget += num(r.budget); o.actual += num(r.actual);
    });
    // 補助只算學輔支應；自訂來源另外列在 others
    var g = window.BudgetSource.sums(rows, function (r) { return num(r.actual); });
    o.sub = g[0].total; o.self = g[1].total; o.others = g.slice(2);
    o.diff = o.actual - o.budget;
    return o;
  }
  // 結算表說明欄用的來源全名
  function sourceName(r) {
    var B = window.BudgetSource, n = B.label(r);
    return n === B.SELF ? '社團（系學會）自籌' : n === B.SUB ? '學輔經費補助款支應' : n;
  }
  // 結算表下方的來源小計，兩個一列
  function sourcePairs(bs) {
    var a = [['課外組補助', bs.sub], ['社團（系學會）自籌', bs.self]].concat(bs.others.map(function (g) { return [g.name, g.total]; })), out = [];
    for (var i = 0; i < a.length; i += 2) out.push(a.slice(i, i + 2));
    return out;
  }
  function textLen(s) { return String(s || '').replace(/\s/g, '').length; }

  // ---- 照片裁切：照片放進 3:2 的框；s = 放大倍率（1 = 剛好填滿），cx/cy = 框中心對到照片的位置（0–1） ----
  var RATIO = 3 / 2;
  function cropBox(p) {
    var r = (num(p.w) || 1) / (num(p.h) || 1) / RATIO, s = Math.max(1, num(p.s) || 1);
    var iw = r >= 1 ? 100 * s * r : 100 * s, ih = r >= 1 ? 100 * s : 100 * s / r;
    var cx = clampC(p.cx == null ? 0.5 : num(p.cx), iw), cy = clampC(p.cy == null ? 0.5 : num(p.cy), ih);
    return { w: iw, h: ih, l: 50 - cx * iw, t: 50 - cy * ih, cx: cx, cy: cy };
  }
  function clampC(c, size) { var half = 50 / size; return Math.min(1 - half, Math.max(half, c)); }
  function cropStyle(p) {
    var b = cropBox(p);
    return 'width:' + b.w.toFixed(3) + '%;height:' + b.h.toFixed(3) + '%;left:' + b.l.toFixed(3) + '%;top:' + b.t.toFixed(3) + '%';
  }
  // 裁好的 JPEG（匯出用）
  function cropToDataUrl(p, outW) {
    return new Promise(function (resolve, reject) {
      var im = new Image();
      im.onload = function () {
        var b = cropBox(p), ow = outW || 1200, oh = Math.round(ow / RATIO);
        var cv = document.createElement('canvas'); cv.width = ow; cv.height = oh;
        var cx = cv.getContext('2d');
        cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, ow, oh);
        cx.imageSmoothingQuality = 'high';
        cx.drawImage(im, b.l / 100 * ow, b.t / 100 * oh, b.w / 100 * ow, b.h / 100 * oh);
        resolve(cv.toDataURL('image/jpeg', 0.88));
      };
      im.onerror = function () { reject(new Error('照片讀取失敗')); };
      im.src = p.src;
    });
  }
  function photoHtml(p) {
    if (p && p.out) return '<div class="ph"><img src="' + p.out + '" style="width:100%;height:100%;left:0;top:0" alt=""></div>';
    if (p && p.src) return '<div class="ph"><img src="' + p.src + '" style="' + cropStyle(p) + '" alt=""></div>';
    return '<div class="ph"></div>';
  }

  function headTitle(f) {
    return esc((f.year || '') + '學年度' + (f.term || '') + '｜' + (f.org || '') + '｜' + (f.name || '') + ' 活動成果冊');
  }

  function build(data, opts) {
    ensureCss();
    opts = opts || {};
    var f = data.f || {}, logo = opts.logo;
    var host = opts.host || h('div');
    if (!opts.host) { host.style.cssText = 'position:fixed;left:-20000px;top:0;width:' + W + 'px;pointer-events:none'; host.setAttribute('aria-hidden', 'true'); document.body.appendChild(host); }
    var pages = [];

    function newPage(sec, numbered) {
      var pg = h('div', 'rbp');
      var body = h('div', 'rb-body');
      pg.appendChild(body);
      pg.appendChild(h('div', 'rb-ft', String(pages.length + 1)));
      host.appendChild(pg);
      pages.push({ el: pg, sec: sec });
      return body;
    }
    function running(body) {
      body.appendChild(h('div', 'rb-hd', (logo ? '<img src="' + logo + '" alt="">' : '') + '<span>' + headTitle(f) + '</span>'));
    }
    // 一個章節：標題 + 區塊依序放，放不下就換頁（表格換頁時重複表頭）
    function section(sec, title, sub, blocks) {
      var body = newPage(sec), tb = null, cont = false;
      function top() {
        running(body);
        body.appendChild(h('h1', '', esc(title) + (cont ? '<span style="font-size:15px;color:' + MUTE + ';letter-spacing:0;margin-left:10px;font-weight:400">（續）</span>' : '')));
        if (sub && !cont) body.appendChild(h('div', 'rb-sub', esc(sub)));
      }
      function tableEl(html) { var t = h('table', tb.cls || ''); t.innerHTML = '<colgroup>' + tb.cols + '</colgroup>' + html; return t; }
      top();
      var limit = H - MB - MT;
      blocks.forEach(function (b) {
        if (b.endTable) { tb = null; return; }
        var el;
        if (b.thead) { tb = { head: b.thead, cols: b.cols, cls: b.cls }; el = tableEl(b.thead); }
        else if (b.row) el = tableEl(b.row);
        else el = b.el;
        body.appendChild(el);
        if (body.offsetHeight > limit && body.childNodes.length > 3) {
          body.removeChild(el);
          cont = true; body = newPage(sec); top();
          if (b.row && tb) body.appendChild(tableEl(tb.head));
          body.appendChild(el);
        }
      });
    }
    function block(html, tag) { return { el: h(tag || 'div', '', html) }; }

    // ---------- 封面 ----------
    (function () {
      var body = newPage('cover'), pg = pages[0].el;
      body.style.display = 'none';
      var hd = h('div', 'cv-hd',
        '<div>' + (logo ? '<img src="' + logo + '" style="width:269px;height:70px;display:block" alt="">' : '南臺科技大學') + '</div>' +
        '<div><div>南臺科技大學 學務處--課外活動組/06-253-3131#2211<br>臺南市永康區南台街一號/ http：//www.stust.edu.tw/</div>' +
        '<div style="color:#C45911">活動負責人 ' + or(f.leader, '○○') + (f.phone ? ' / 電話' + esc(f.phone) : '') + '</div></div>');
      pg.appendChild(hd);
      var t = h('div', 'cv-t',
        '<div>南臺科技大學' + or(f.year, '○○○') + '學年度' + esc(f.term || '') + '</div>' +
        '<div>' + or(f.org, '○○社') + '辦理「' + or(f.name, '○○') + '」活動</div>' +
        '<div>活動名稱：『' + or(f.name, '○○活動') + '』</div>');
      pg.appendChild(t);
      var top = hd.offsetTop + hd.offsetHeight + 16;
      t.style.top = top + 'px';
      var im = h('div', 'cv-img', data.cover && data.cover.src ? photoHtml(data.cover) : '<div class="empty" style="aspect-ratio:3/2;display:flex;align-items:center;justify-content:center">封面照片（第 1 步上傳）</div>');
      im.style.top = (top + t.offsetHeight + 18) + 'px';
      pg.appendChild(im);
      var time = timeZh(f);
      pg.appendChild(h('div', 'cv-info',
        '<div>指導單位：' + or(f.guide, '學務處課外活動組') + '</div>' +
        '<div>主辦單位：' + or(f.org, '○○') + '</div>' +
        '<div>活動時間：' + (time ? esc(time) : '<span class="miss">○○年○月○日○○時○○分至○○時○○分</span>') + '</div>' +
        '<div>活動地點：' + or(f.place, '○○') + '</div>'));
    })();

    // ---------- 成果報告表 ----------
    (function () {
      var P = people(f), bs = budgetSum(data.budget);
      var fm = f.format || {};
      var box = function (on, label) { return (on ? '☑' : '□') + ' ' + label; };
      var sessions = f.sessions ? esc(f.sessions) + ' 場次' : '<span class="miss">○ 場次</span>';
      var kv = '<colgroup><col style="width:15%"><col style="width:35%"><col style="width:15%"><col style="width:35%"></colgroup>' +
        '<tr><th>活動名稱</th><td>' + or(f.name, '○○') + '</td><th>活動地點</th><td>' + or(f.place, '○○') + '</td></tr>' +
        '<tr><th>活動日期</th><td>' + (rocDate(f.date, true) ? esc(rocDate(f.date, true)) : '<span class="miss">○○年○月○日</span>') + '</td><th>活動時間</th><td>' + (f.start && f.end ? esc(hm(f.start) + ' – ' + hm(f.end)) : '<span class="miss">○○:○○ – ○○:○○</span>') + '</td></tr>' +
        '<tr><th>參與對象</th><td>' + or(f.target, '○○') + '</td><th>活動場次</th><td>' + sessions + '</td></tr>' +
        '<tr><th>補助金額</th><td colspan="3">' + (bs.sub ? '新臺幣 ' + money(bs.sub) + ' 元整' : '無') + '</td></tr>' +
        '<tr><th>活動人次</th><td colspan="3"><div class="ppl">' +
          '<div><b>' + P.staff + '</b><span>工作人員</span><i>男 ' + P.sm + '・女 ' + P.sf + '</i></div>' +
          '<div><b>' + P.part + '</b><span>參與（受惠）人員</span><i>男 ' + P.pm + '・女 ' + P.pf + '</i></div>' +
          '<div><b>' + P.all + '</b><span>總人次</span><i>&nbsp;</i></div></div></td></tr>' +
        '<tr><th>成果報告</th><td colspan="3">' + box(fm.print, '印刷品') + '　　' + box(fm.digital, '電子檔') + '　　' + box(fm.other, '其他' + (fm.other && fm.otherText ? '：' + esc(fm.otherText) : '')) + '</td></tr>';
      var blocks = [block(kv, 'table')];
      blocks.push(block('執行成果與效益評估<small>' + textLen(f.outcome) + ' 字（200 字以上）</small>', 'h2'));
      var lines = String(f.outcome || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) blocks.push(block('<span class="miss">請在第 2 步填寫執行成果與效益評估（200 字以上）</span>', 'p'));
      else if (lines.length === 1) blocks.push(block(esc(lines[0]), 'p'));
      else lines.forEach(function (s, i) { var m = s.match(/^(\d+)[.、．)]\s*(.*)$/); blocks.push(block('<li><span>' + (i + 1) + '.</span><span>' + esc(m ? m[2] : s) + '</span></li>', 'ul')); });
      blocks.forEach(function (b) { if (b.el.tagName === 'P' || b.el.tagName === 'UL') b.el.className = b.el.tagName === 'P' ? 'para' : 'txt'; });
      var rv = (data.reviews || []).filter(function (r) { return r.issue || r.fix; });
      var rvLen = rv.reduce(function (a, r) { return a + textLen(r.issue) + textLen(r.fix); }, 0);
      blocks.push(block('檢討與建議<small>' + rvLen + ' 字（200 字以上）</small>', 'h2'));
      var cols = '<col style="width:7%"><col style="width:46.5%"><col style="width:46.5%">';
      var thead = '<tr><th>#</th><th>檢討內容</th><th>改善建議</th></tr>';
      if (!rv.length) blocks.push(block('<span class="miss">請在第 2 步填寫檢討與建議</span>', 'p'));
      else {
        blocks.push({ thead: thead, cols: cols });
        rv.forEach(function (r, i) { blocks.push({ row: '<tr><td class="c">' + (i + 1) + '</td><td>' + esc(r.issue) + '</td><td>' + esc(r.fix) + '</td></tr>' }); });
        blocks.push({ endTable: true });
      }
      section('report', '成果報告表', '', blocks);
    })();

    // ---------- 活動剪影 ----------
    (function () {
      var ph = (data.photos || []).filter(function (p) { return p && p.src; });
      var per = 6, n = Math.max(1, Math.ceil(ph.length / per));
      for (var k = 0; k < n; k++) {
        var body = newPage('photos');
        running(body);
        body.appendChild(h('h1', '', '活動記錄剪影'));
        body.appendChild(h('div', 'rb-sub', '每頁 6 張・共 ' + ph.length + ' 張・第 ' + (k + 1) + ' 頁／共 ' + n + ' 頁'));
        if (!ph.length) { body.appendChild(h('div', 'empty', '第 3 步上傳活動照片，每頁排 6 張')); continue; }
        var grid = h('div', 'photos');
        ph.slice(k * per, k * per + per).forEach(function (p, j) {
          var i = k * per + j;
          grid.appendChild(h('figure', '', photoHtml(p) + '<figcaption><b>' + (i < 9 ? '0' : '') + (i + 1) + '</b><span>' + (p.cap ? esc(p.cap) : '<span class="miss">內容說明</span>') + '</span></figcaption>'));
        });
        body.appendChild(grid);
      }
    })();

    // ---------- 簽到表 ----------
    (function () {
      var rows = (data.signin || []).filter(function (r) { return r.sid || r.cls || r.name || r.sign; });
      var sp = (data.signPhotos || []).filter(function (p) { return p && p.src; });
      var blocks = [];
      var cols = '<col style="width:9%"><col style="width:22%"><col style="width:22%"><col style="width:20%"><col style="width:27%">';
      var thead = '<tr><th>序號</th><th>學號</th><th>班級</th><th>姓名</th><th>簽名</th></tr>';
      if (rows.length) {
        blocks.push({ thead: thead, cols: cols, cls: 'sg' });
        rows.forEach(function (r, i) {
          blocks.push({ row: '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + esc(r.sid) + '</td><td class="c">' + esc(r.cls) + '</td><td class="c">' + esc(r.name) + '</td><td>' + (r.sign ? '<img src="' + r.sign + '" alt="">' : '') + '</td></tr>' });
        });
        blocks.push({ endTable: true });
      }
      sp.forEach(function (p, i) { blocks.push(block('<img src="' + p.src + '" alt="簽到單照片 ' + (i + 1) + '">')); blocks[blocks.length - 1].el.className = 'sphoto'; });
      if (!blocks.length) { blocks.push(block('第 4 步輸入簽到名單，或上傳紙本簽到單照片')); blocks[0].el.className = 'empty'; }
      section('signin', '簽到表', rows.length ? '共 ' + rows.length + ' 人簽到' + (sp.length ? '・附簽到單照片 ' + sp.length + ' 張' : '') : (sp.length ? '簽到單照片 ' + sp.length + ' 張' : ''), blocks);
    })();

    // ---------- 心得分享 ----------
    (function () {
      var fb = (data.feedback || []).filter(function (x) { return x.text; });
      var body = newPage('feedback'), cont = false;
      function top() { running(body); body.appendChild(h('h1', '', '心得分享' + (cont ? '<span style="font-size:15px;color:' + MUTE + ';letter-spacing:0;margin-left:10px;font-weight:400">（續）</span>' : ''))); if (!cont) body.appendChild(h('div', 'rb-sub', '參與同學之心得與收穫（150 字以上）')); }
      top();
      if (!fb.length) { body.appendChild(h('div', 'empty', '第 5 步填寫參與者心得')); return; }
      var grid = h('div', 'fb'); body.appendChild(grid);
      var limit = H - MB - MT;
      fb.forEach(function (x, i) {
        var c = h('div', 'rb-card', '<div class="n">' + (i < 9 ? '0' : '') + (i + 1) + (x.role ? '<span>' + esc(x.role) + '</span>' : '') + '</div><p>' + esc(x.text) + '</p>');
        grid.appendChild(c);
        if (body.offsetHeight > limit && grid.childNodes.length > 1) {
          grid.removeChild(c);
          cont = true; body = newPage('feedback'); top();
          grid = h('div', 'fb'); body.appendChild(grid); grid.appendChild(c);
        }
      });
    })();

    // ---------- 經費結算表 ----------
    (function () {
      var rows = (data.budget || []).filter(function (r) { return r.item || r.budget || r.actual; });
      var bs = budgetSum(rows);
      var rate = bs.budget ? Math.round(bs.actual / bs.budget * 100) + '%' : '—';
      var blocks = [block('<div><b>' + money(bs.budget) + '</b><span>預算（企劃書）</span></div><div><b>' + money(bs.actual) + '</b><span>實際花費</span></div><div><b>' + signed(bs.diff) + '</b><span>餘絀</span></div><div><b>' + rate + '</b><span>執行率</span></div>')];
      blocks[0].el.className = 'kpis';
      var cols = '<col style="width:7%"><col style="width:13%"><col style="width:13%"><col style="width:13%"><col style="width:10%"><col style="width:44%">';
      var thead = '<tr><th>項次</th><th>項目</th><th>預算金額<br><span style="font-size:11px;font-weight:400">（企劃書）</span></th><th>結算金額<br><span style="font-size:11px;font-weight:400">（實際花費）</span></th><th>餘絀(±)</th><th>說明</th></tr>';
      blocks.push({ thead: thead, cols: cols, cls: 'bud' });
      rows.forEach(function (r, i) {
        var lines = String(r.note || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
        var note = '<div class="src">' + esc(sourceName(r)) + '</div>' + (lines.length ? '<ul>' + lines.map(function (s) { return '<li>' + esc(s.replace(/^\(\d+\)\s*/, '')) + '</li>'; }).join('') + '</ul>' : '');
        blocks.push({ row: '<tr><td class="c">' + (i + 1) + '</td><td class="c">' + or(r.item, '○○') + '</td><td class="r">' + money(r.budget) + '</td><td class="r">' + money(r.actual) + '</td><td class="r">' + signed(num(r.actual) - num(r.budget)) + '</td><td>' + note + '</td></tr>' });
      });
      blocks.push({ row: '<tr class="tot"><td colspan="2" class="c">合計</td><td class="r">' + money(bs.budget) + '</td><td class="r">' + money(bs.actual) + '</td><td class="r">' + signed(bs.diff) + '</td><td></td></tr>' });
      blocks.push({ endTable: true });
      var src = block('<colgroup><col style="width:22%"><col style="width:28%"><col style="width:22%"><col style="width:28%"></colgroup>' + sourcePairs(bs).map(function (p) {
        return '<tr>' + p.map(function (c) { return '<th>' + esc(c[0]) + '</th><td class="r"' + (p.length === 1 ? ' colspan="3"' : '') + '>' + money(c[1]) + ' 元</td>'; }).join('') + '</tr>';
      }).join(''), 'table');
      src.el.style.marginTop = '14px';
      blocks.push(src);
      section('budget', '經費結算表', '', blocks);
    })();

    return { pages: pages, host: host };
  }

  root.ReportLayout = {
    W: W, H: H, build: build,
    cropBox: cropBox, cropStyle: cropStyle, cropToDataUrl: cropToDataUrl,
    rocDate: rocDate, timeZh: timeZh, people: people, budgetSum: budgetSum, sourceName: sourceName, sourcePairs: sourcePairs, textLen: textLen, money: money, signed: signed, num: num,
    SECTIONS: [['cover', '封面'], ['report', '成果報告表'], ['photos', '活動剪影'], ['signin', '簽到表'], ['feedback', '心得分享'], ['budget', '經費結算']]
  };
})(window);
