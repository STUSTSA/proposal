// 成果冊 Word：從零組出 .docx（A4、標楷體），版面跟 PDF／預覽同一套新排版。
// ReportDocx.build(JSZip, data, { logo, onProgress }) -> Promise<Uint8Array>
// 會夾帶 report/data.json，之後可以匯入回來繼續改。
(function (root) {
  var L = root.ReportLayout;
  var PAGE_W = 11906, PAGE_H = 16838, MX = 907, MT = 1000;
  var CW = PAGE_W - 2 * MX;               // 內容寬（twip）
  var EMU = 635;                          // 1 twip = 635 EMU
  var NAVY = '0A2A4D', YEL = 'F0BC23', MUTE = '55606C', LINE = '9AA6B2', SOFT = 'C5CED8', TH = 'EEF2F6';
  var KAI = '標楷體';

  function x(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }

  // ---- 文字 ----
  function rpr(o) {
    o = o || {};
    var s = '';
    if (o.font) s += '<w:rFonts w:ascii="' + o.font + '" w:hAnsi="' + o.font + '" w:eastAsia="' + KAI + '"/>';
    if (o.b) s += '<w:b/><w:bCs/>';
    if (o.color) s += '<w:color w:val="' + o.color + '"/>';
    if (o.sp) s += '<w:spacing w:val="' + o.sp + '"/>';
    if (o.sz) s += '<w:sz w:val="' + o.sz + '"/><w:szCs w:val="' + o.sz + '"/>';
    if (o.shd) s += '<w:shd w:val="clear" w:color="auto" w:fill="' + o.shd + '"/>';
    return s ? '<w:rPr>' + s + '</w:rPr>' : '';
  }
  function R(text, o) {
    var parts = String(text == null ? '' : text).split('\n');
    return parts.map(function (t, i) { return '<w:r>' + rpr(o) + (i ? '<w:br/>' : '') + '<w:t xml:space="preserve">' + x(t) + '</w:t></w:r>'; }).join('');
  }
  function ppr(o) {
    o = o || {};
    var s = '';
    if (o.keepNext) s += '<w:keepNext/>';
    if (o.pageBreakBefore) s += '<w:pageBreakBefore/>';
    if (o.bdr) s += '<w:pBdr>' + o.bdr + '</w:pBdr>';
    s += '<w:spacing w:before="' + (o.before || 0) + '" w:after="' + (o.after == null ? 0 : o.after) + '" w:line="' + (o.line || 300) + '" w:lineRule="auto"/>';
    if (o.ind) s += '<w:ind ' + o.ind + '/>';
    if (o.jc) s += '<w:jc w:val="' + o.jc + '"/>';
    return '<w:pPr>' + s + '</w:pPr>';
  }
  function P(runs, o) { return '<w:p>' + ppr(o) + (runs || '') + '</w:p>'; }
  function pageBreak() { return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>'; }

  // ---- 表格 ----
  function border(tag, val, sz, color) { return '<w:' + tag + ' w:val="' + val + '" w:sz="' + sz + '" w:space="0" w:color="' + color + '"/>'; }
  function gridBorders(color, sz) { return ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (t) { return border(t, 'single', sz || 6, color || LINE); }).join(''); }
  function noBorders() { return ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (t) { return border(t, 'nil', 0, 'auto'); }).join(''); }
  // rows: [{ head, cells: [{ c: xml, w, span, shade, va, bdr, mar }] }]
  function T(widths, rows, o) {
    o = o || {};
    var total = widths.reduce(function (a, b) { return a + b; }, 0);
    var s = '<w:tbl><w:tblPr><w:tblW w:w="' + total + '" w:type="dxa"/>' + (o.jc ? '<w:jc w:val="' + o.jc + '"/>' : '') +
      '<w:tblBorders>' + (o.noBorder ? noBorders() : gridBorders(o.color, o.sz)) + '</w:tblBorders><w:tblLayout w:type="fixed"/>' +
      '<w:tblCellMar><w:top w:w="' + (o.padY == null ? 70 : o.padY) + '" w:type="dxa"/><w:left w:w="' + (o.padX == null ? 120 : o.padX) + '" w:type="dxa"/><w:bottom w:w="' + (o.padY == null ? 70 : o.padY) + '" w:type="dxa"/><w:right w:w="' + (o.padX == null ? 120 : o.padX) + '" w:type="dxa"/></w:tblCellMar></w:tblPr>';
    s += '<w:tblGrid>' + widths.map(function (w) { return '<w:gridCol w:w="' + w + '"/>'; }).join('') + '</w:tblGrid>';
    rows.forEach(function (row) {
      s += '<w:tr><w:trPr><w:cantSplit/>' + (row.head ? '<w:tblHeader/>' : '') + (row.h ? '<w:trHeight w:val="' + row.h + '"/>' : '') + '</w:trPr>';
      var ci = 0;
      row.cells.forEach(function (c) {
        var span = c.span || 1, w = 0;
        for (var k = 0; k < span; k++) w += widths[ci + k] || 0;
        ci += span;
        s += '<w:tc><w:tcPr><w:tcW w:w="' + w + '" w:type="dxa"/>' + (span > 1 ? '<w:gridSpan w:val="' + span + '"/>' : '') +
          (c.bdr ? '<w:tcBorders>' + c.bdr + '</w:tcBorders>' : '') +
          (c.shade ? '<w:shd w:val="clear" w:color="auto" w:fill="' + c.shade + '"/>' : '') +
          (c.mar ? '<w:tcMar>' + c.mar + '</w:tcMar>' : '') +
          '<w:vAlign w:val="' + (c.va || 'center') + '"/></w:tcPr>' + (c.c || P('')) + '</w:tc>';
      });
      s += '</w:tr>';
    });
    return s + '</w:tbl>';
  }
  function cellP(text, o) { o = o || {}; return P(R(text, { sz: o.sz || 22, b: o.b, color: o.color }), { jc: o.jc, line: 276 }); }
  function th(text, w) { return { c: cellP(text, { b: true, color: NAVY, jc: 'center' }), shade: TH }; }

  // ---- 圖片 ----
  function Media() { this.items = []; this.n = 0; }
  Media.prototype.add = function (dataUrl) {
    var m = /^data:image\/(png|jpe?g);base64,(.*)$/.exec(dataUrl || '');
    if (!m) return null;
    this.n += 1;
    var ext = m[1] === 'png' ? 'png' : 'jpeg';
    var it = { id: 'rIdM' + this.n, name: 'img' + this.n + '.' + ext, b64: m[2], ext: ext, n: this.n };
    this.items.push(it);
    return it;
  };
  var docPr = 100;
  function img(it, wTw, hTw) {
    if (!it) return '';
    var cx = Math.round(wTw * EMU), cy = Math.round(hTw * EMU), id = ++docPr;
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="圖片 ' + id + '"/>' +
      '<wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">' +
      '<pic:pic><pic:nvPicPr><pic:cNvPr id="' + id + '" name="' + it.name + '"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="' + it.id + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>' +
      '<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  function dims(dataUrl) {
    return new Promise(function (resolve) {
      if (!dataUrl) return resolve({ w: 1, h: 1 });
      var im = new Image();
      im.onload = function () { resolve({ w: im.naturalWidth || 1, h: im.naturalHeight || 1 }); };
      im.onerror = function () { resolve({ w: 1, h: 1 }); };
      im.src = dataUrl;
    });
  }

  function h1(text, first) { return P(R(text, { b: true, sz: 38, color: NAVY, sp: 40 }), { after: 60, pageBreakBefore: !first, keepNext: true }); }
  function sub(text) { return P(R(text, { sz: 20, color: MUTE }), { after: 200 }); }
  function h2(text, note) {
    return P(R(text, { b: true, sz: 26, color: NAVY }) + (note ? R('　' + note, { sz: 18, color: MUTE }) : ''),
      { before: 280, after: 120, keepNext: true, bdr: border('left', 'single', 36, YEL).replace('w:space="0"', 'w:space="6"'), ind: 'w:left="140"' });
  }
  function miss(text) { return P(R(text, { color: 'D8412F', sz: 22 })); }

  function build(JSZip, data, opts) {
    opts = opts || {};
    var prog = opts.onProgress || function () {};
    var f = data.f || {};
    var media = new Media();
    docPr = 100;
    var body = [];
    var logoIt = opts.logo ? media.add(opts.logo) : null;
    prog('layout');

    return Promise.all([dims(opts.logo)].concat((data.signPhotos || []).map(function (p) { return dims(p.src); })).concat((data.signin || []).map(function (r) { return dims(r.sign); }))).then(function (ds) {
      var logoD = ds[0], spD = ds.slice(1, 1 + (data.signPhotos || []).length), sgD = ds.slice(1 + (data.signPhotos || []).length);

      // ---------- 封面 ----------
      var leftW = Math.round(CW * 0.47), rightW = CW - leftW;
      var logoW = 269 * 15, logoH = Math.round(logoW * logoD.h / logoD.w);
      body.push(T([leftW, rightW], [{ cells: [
        { c: P(img(logoIt, logoW, logoH), { jc: 'center' }) },
        { shade: 'FFFFBB', c: P(R('南臺科技大學 學務處--課外活動組/06-253-3131#2211\n臺南市永康區南台街一號/ http：//www.stust.edu.tw/', { b: true, sz: 20 }), { after: 80, line: 260 }) +
          P(R('活動負責人 ' + (f.leader || '○○') + (f.phone ? ' / 電話' + f.phone : ''), { b: true, sz: 20, color: 'C45911' }), { line: 260 }) }
      ] }], { color: 'FBC415', sz: 12, padX: 100 }));
      var tp = function (t) { return P(R(t, { b: true, sz: 32 }), { jc: 'center', line: 360 }); };
      body.push(P('', { after: 120 }));
      body.push(tp('南臺科技大學' + (f.year || '○○○') + '學年度' + (f.term || '')));
      body.push(tp((f.org || '○○社') + '辦理「' + (f.name || '○○') + '」活動'));
      body.push(tp('活動名稱：『' + (f.name || '○○活動') + '』'));
      if (data.cover && data.cover.out) {
        body.push(P(img(media.add(data.cover.out), CW, Math.round(CW / 1.5)), { before: 240, jc: 'center' }));
      }
      var time = L.timeZh(f);
      var info = function (t, first) { return P(R(t, { b: true, sz: 26 }), { before: first ? (data.cover && data.cover.out ? 700 : 5600) : 0, line: 400 }); };
      body.push(info('指導單位：' + (f.guide || '學務處課外活動組'), true));
      body.push(info('主辦單位：' + (f.org || '○○')));
      body.push(info('活動時間：' + (time || '○○年○月○日○○時○○分至○○時○○分')));
      body.push(info('活動地點：' + (f.place || '○○')));
      prog('cover');

      // ---------- 成果報告表 ----------
      var Pp = L.people(f), bs = L.budgetSum(data.budget), fm = f.format || {};
      body.push(h1('成果報告表'));
      var c4 = [Math.round(CW * 0.15), Math.round(CW * 0.35), Math.round(CW * 0.15)]; c4.push(CW - c4[0] - c4[1] - c4[2]);
      var td = function (t, span) { return { c: cellP(t), span: span }; };
      var box = function (on, label) { return (on ? '☑' : '□') + ' ' + label; };
      body.push(T(c4, [
        { cells: [th('活動名稱'), td(f.name || '○○'), th('活動地點'), td(f.place || '○○')] },
        { cells: [th('活動日期'), td(L.rocDate(f.date, true) || '○○年○月○日'), th('活動時間'), td(f.start && f.end ? f.start + ' – ' + f.end : '○○:○○ – ○○:○○')] },
        { cells: [th('參與對象'), td(f.target || '○○'), th('活動場次'), td((f.sessions || '○') + ' 場次')] },
        { cells: [th('補助金額'), td(bs.sub ? '新臺幣 ' + L.money(bs.sub) + ' 元整' : '無', 3)] },
        { cells: [th('活動人次'), { span: 3, c: P(R('【工作人員】', { sz: 22 }) + R(String(Pp.staff), { b: true, sz: 26, color: NAVY }) + R(' 人（男 ' + Pp.sm + '・女 ' + Pp.sf + '）', { sz: 22 }), { line: 276 }) +
          P(R('【參與（受惠）人員】', { sz: 22 }) + R(String(Pp.part), { b: true, sz: 26, color: NAVY }) + R(' 人（男 ' + Pp.pm + '・女 ' + Pp.pf + '）', { sz: 22 }), { line: 276 }) +
          P(R('總人次 ', { sz: 22 }) + R(String(Pp.all), { b: true, sz: 26, color: NAVY }) + R(' 人', { sz: 22 }), { line: 276 }) }] },
        { cells: [th('成果報告'), td(box(fm.print, '印刷品') + '　　' + box(fm.digital, '電子檔') + '　　' + box(fm.other, '其他' + (fm.other && fm.otherText ? '：' + fm.otherText : '')), 3)] }
      ]));
      body.push(h2('執行成果與效益評估', L.textLen(f.outcome) + ' 字（200 字以上）'));
      var lines = String(f.outcome || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
      if (!lines.length) body.push(miss('（未填寫）'));
      else if (lines.length === 1) body.push(P(R(lines[0]), { jc: 'both', line: 320 }));
      else lines.forEach(function (s, i) { var m = s.match(/^(\d+)[.、．)]\s*(.*)$/); body.push(P(R((i + 1) + '. ', { color: NAVY }) + R(m ? m[2] : s), { jc: 'both', line: 320, after: 60, ind: 'w:left="360" w:hanging="360"' })); });
      var rv = (data.reviews || []).filter(function (r) { return r.issue || r.fix; });
      body.push(h2('檢討與建議', rv.reduce(function (a, r) { return a + L.textLen(r.issue) + L.textLen(r.fix); }, 0) + ' 字（200 字以上）'));
      if (!rv.length) body.push(miss('（未填寫）'));
      else {
        var c3 = [Math.round(CW * 0.07)]; c3.push(Math.round((CW - c3[0]) / 2)); c3.push(CW - c3[0] - c3[1]);
        body.push(T(c3, [{ head: true, cells: [th('#'), th('檢討內容'), th('改善建議')] }].concat(rv.map(function (r, i) {
          return { cells: [{ c: cellP(String(i + 1), { jc: 'center' }) }, { c: cellP(r.issue) }, { c: cellP(r.fix) }] };
        }))));
      }
      prog('report');

      // ---------- 活動剪影 ----------
      var ph = (data.photos || []).filter(function (p) { return p && p.out; });
      var per = 6, pn = Math.max(1, Math.ceil(ph.length / per)), gap = 280, colW = Math.round((CW - gap) / 2), imgW = colW - 40, imgH = Math.round(imgW / 1.5);
      for (var k = 0; k < pn; k++) {
        body.push(h1('活動記錄剪影'));
        body.push(sub('每頁 6 張・共 ' + ph.length + ' 張・第 ' + (k + 1) + ' 頁／共 ' + pn + ' 頁'));
        var chunk = ph.slice(k * per, k * per + per), rows = [];
        for (var j = 0; j < chunk.length; j += 2) {
          var cells = [];
          [chunk[j], chunk[j + 1]].forEach(function (p, q) {
            var i = k * per + j + q;
            if (q === 1) cells.push({ c: P('') });
            cells.push({ va: 'top', c: p ? P(img(media.add(p.out), imgW, imgH)) + P(R(' ' + (i < 9 ? '0' : '') + (i + 1) + ' ', { b: true, sz: 17, color: 'FFFFFF', shd: NAVY, font: 'Arial' }) + R('  ' + (p.cap || '內容說明'), { sz: 22 }), { before: 60, after: 200 }) : P('') });
          });
          rows.push({ cells: cells });
        }
        if (rows.length) body.push(T([colW, gap, CW - colW - gap], rows, { noBorder: true, padX: 0, padY: 0 }));
        else body.push(miss('（尚未上傳照片）'));
      }
      prog('photos');

      // ---------- 簽到表 ----------
      body.push(h1('簽到表'));
      var sg = (data.signin || []).map(function (r, i) { return { r: r, d: sgD[i] }; }).filter(function (o) { return o.r.sid || o.r.cls || o.r.name || o.r.sign; });
      var sp = (data.signPhotos || []).map(function (p, i) { return { p: p, d: spD[i] }; }).filter(function (o) { return o.p && o.p.src; });
      body.push(sub(sg.length ? '共 ' + sg.length + ' 人簽到' + (sp.length ? '・附簽到單照片 ' + sp.length + ' 張' : '') : (sp.length ? '簽到單照片 ' + sp.length + ' 張' : '')));
      if (sg.length) {
        var c5 = [0.09, 0.22, 0.22, 0.20].map(function (r) { return Math.round(CW * r); }); c5.push(CW - c5[0] - c5[1] - c5[2] - c5[3]);
        body.push(T(c5, [{ head: true, cells: [th('序號'), th('學號'), th('班級'), th('姓名'), th('簽名')] }].concat(sg.map(function (o, i) {
          var sigH = 400, sigW = o.r.sign ? Math.min(c5[4] - 240, Math.round(sigH * o.d.w / o.d.h)) : 0;
          if (sigW && sigW < Math.round(sigH * o.d.w / o.d.h)) sigH = Math.round(sigW * o.d.h / o.d.w);
          return { h: 520, cells: [{ c: cellP(String(i + 1), { jc: 'center' }) }, { c: cellP(o.r.sid, { jc: 'center' }) }, { c: cellP(o.r.cls, { jc: 'center' }) }, { c: cellP(o.r.name, { jc: 'center' }) },
            { c: P(o.r.sign ? img(media.add(o.r.sign), sigW, sigH) : '', { jc: 'center' }) }] };
        }))));
      }
      sp.forEach(function (o) {
        var maxH = 12600, w = CW, hh = Math.round(w * o.d.h / o.d.w);
        if (hh > maxH) { hh = maxH; w = Math.round(hh * o.d.w / o.d.h); }
        body.push(P(img(media.add(o.p.src), w, hh), { jc: 'center', before: 160, after: 160 }));
      });
      if (!sg.length && !sp.length) body.push(miss('（尚未輸入簽到名單或上傳簽到單照片）'));
      prog('signin');

      // ---------- 心得分享 ----------
      body.push(h1('心得分享'));
      body.push(sub('參與同學之心得與收穫（150 字以上）'));
      var fb = (data.feedback || []).filter(function (o) { return o.text; });
      if (!fb.length) body.push(miss('（未填寫）'));
      else {
        var fw = Math.round((CW - 280) / 2), cardB = border('top', 'single', 6, SOFT) + border('left', 'single', 36, YEL) + border('bottom', 'single', 6, SOFT) + border('right', 'single', 6, SOFT);
        var frows = [];
        for (var q = 0; q < fb.length; q += 2) {
          var cs = [];
          [fb[q], fb[q + 1]].forEach(function (o, z) {
            var i = q + z;
            if (z === 1) cs.push({ c: P(''), bdr: border('top', 'nil', 0, 'auto') + border('bottom', 'nil', 0, 'auto') });
            cs.push(o ? { va: 'top', bdr: cardB, c: P(R((i < 9 ? '0' : '') + (i + 1), { b: true, sz: 22, color: NAVY, font: 'Arial' }) + (o.role ? R('　' + o.role, { sz: 18, color: MUTE }) : ''), { after: 40 }) + P(R(o.text, { sz: 22 }), { jc: 'both', line: 300 }) } : { c: P(''), bdr: border('top', 'nil', 0, 'auto') + border('left', 'nil', 0, 'auto') + border('bottom', 'nil', 0, 'auto') + border('right', 'nil', 0, 'auto') });
          });
          frows.push({ cells: cs });
          frows.push({ h: 240, cells: [{ c: P(''), bdr: border('left', 'nil', 0, 'auto') + border('right', 'nil', 0, 'auto') }, { c: P('') }, { c: P(''), bdr: border('left', 'nil', 0, 'auto') + border('right', 'nil', 0, 'auto') }] });
        }
        body.push(T([fw, 280, CW - fw - 280], frows, { noBorder: true, padX: 160, padY: 100 }));
      }
      prog('feedback');

      // ---------- 經費結算表 ----------
      body.push(h1('經費結算表'));
      var brs = (data.budget || []).filter(function (r) { return r.item || r.budget || r.actual; });
      var rate = bs.budget ? Math.round(bs.actual / bs.budget * 100) + '%' : '—';
      var kw = Math.round((CW - 3 * 160) / 4);
      var kpi = function (v, label) { return { va: 'top', bdr: border('top', 'single', 24, NAVY) + border('left', 'single', 6, SOFT) + border('bottom', 'single', 6, SOFT) + border('right', 'single', 6, SOFT), c: P(R(v, { b: true, sz: 34, color: NAVY, font: 'Arial' })) + P(R(label, { sz: 18, color: MUTE })) }; };
      var gapC = { c: P(''), bdr: border('top', 'nil', 0, 'auto') + border('bottom', 'nil', 0, 'auto') };
      body.push(T([kw, 160, kw, 160, kw, 160, CW - 3 * kw - 480], [{ cells: [kpi(L.money(bs.budget), '預算（企劃書）'), gapC, kpi(L.money(bs.actual), '實際花費'), gapC, kpi(L.signed(bs.diff), '餘絀'), gapC, kpi(rate, '執行率')] }], { noBorder: true }));
      body.push(P('', { after: 160 }));
      var c6 = [0.07, 0.13, 0.13, 0.13, 0.10].map(function (r) { return Math.round(CW * r); }); c6.push(CW - c6.reduce(function (a, b) { return a + b; }, 0));
      var num = function (t, b) { return { c: P(R(t, { sz: 21, font: 'Arial', b: b }), { jc: 'right' }) }; };
      body.push(T(c6, [{ head: true, cells: [th('項次'), th('項目'), th('預算金額\n（企劃書）'), th('結算金額\n（實際花費）'), th('餘絀(±)'), th('說明')] }].concat(brs.map(function (r, i) {
        var nl = String(r.note || '').split(/\n+/).map(function (s) { return s.trim(); }).filter(Boolean);
        return { cells: [{ va: 'top', c: cellP(String(i + 1), { jc: 'center' }) }, { va: 'top', c: cellP(r.item || '○○', { jc: 'center' }) }, num(L.money(r.budget)), num(L.money(r.actual)), num(L.signed(L.num(r.actual) - L.num(r.budget))),
          { va: 'top', c: P(R(L.sourceName(r), { sz: 18, color: MUTE })) + nl.map(function (s) { return P(R('• ' + s.replace(/^\(\d+\)\s*/, ''), { sz: 21 }), { ind: 'w:left="200" w:hanging="200"', line: 276 }); }).join('') }] };
      })).concat([{ cells: [{ span: 2, shade: TH, c: cellP('合計', { b: true, jc: 'center' }) }, Object.assign(num(L.money(bs.budget), true), { shade: TH }), Object.assign(num(L.money(bs.actual), true), { shade: TH }), Object.assign(num(L.signed(bs.diff), true), { shade: TH }), { shade: TH }] }])));
      body.push(P('', { after: 200 }));
      var s4 = [0.22, 0.28, 0.22].map(function (r) { return Math.round(CW * r); }); s4.push(CW - s4[0] - s4[1] - s4[2]);
      body.push(T(s4, L.sourcePairs(bs).map(function (p) {
        return { cells: p.reduce(function (a, c) { return a.concat([th(c[0]), Object.assign(num(L.money(c[1]) + ' 元'), p.length === 1 ? { span: 3 } : {})]); }, []) };
      })));
      prog('budget');
      return assemble(JSZip, body.join(''), media, f, data, prog);
    });
  }

  function assemble(JSZip, bodyXml, media, f, data, prog) {
    var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
    var head = (f.year || '') + '學年度' + (f.term || '') + '｜' + (f.org || '') + '｜' + (f.name || '') + ' 活動成果冊';
    var sect = '<w:sectPr><w:headerReference w:type="default" r:id="rIdH1"/><w:headerReference w:type="first" r:id="rIdH0"/><w:footerReference w:type="default" r:id="rIdF1"/><w:footerReference w:type="first" r:id="rIdF1"/>' +
      '<w:pgSz w:w="' + PAGE_W + '" w:h="' + PAGE_H + '"/><w:pgMar w:top="' + MT + '" w:right="' + MX + '" w:bottom="' + MT + '" w:left="' + MX + '" w:header="500" w:footer="500" w:gutter="0"/><w:titlePg/></w:sectPr>';
    var doc = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document ' + NS + '><w:body>' + bodyXml + sect + '</w:body></w:document>';
    var hdr1 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ' + NS + '>' + P(R(head, { sz: 17, color: MUTE }), { bdr: border('bottom', 'single', 12, NAVY).replace('w:space="0"', 'w:space="4"') }) + '</w:hdr>';
    var hdr0 = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:hdr ' + NS + '>' + P('') + '</w:hdr>';
    var ftr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:ftr ' + NS + '><w:p>' + ppr({ jc: 'center' }) +
      '<w:r>' + rpr({ sz: 18, color: '7A8591', font: 'Arial' }) + '<w:fldChar w:fldCharType="begin"/></w:r><w:r>' + rpr({ sz: 18, color: '7A8591', font: 'Arial' }) + '<w:instrText xml:space="preserve"> PAGE </w:instrText></w:r><w:r>' + rpr({ sz: 18, color: '7A8591', font: 'Arial' }) + '<w:fldChar w:fldCharType="separate"/></w:r><w:r>' + rpr({ sz: 18, color: '7A8591', font: 'Arial' }) + '<w:t>1</w:t></w:r><w:r>' + rpr({ sz: 18 }) + '<w:fldChar w:fldCharType="end"/></w:r></w:p></w:ftr>';
    var styles = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">' +
      '<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + KAI + '" w:hAnsi="' + KAI + '" w:eastAsia="' + KAI + '" w:cs="' + KAI + '"/><w:color w:val="1A1A1A"/><w:kern w:val="2"/><w:sz w:val="23"/><w:szCs w:val="23"/><w:lang w:val="en-US" w:eastAsia="zh-TW"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="0" w:line="300" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="a"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      '<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblInd w:w="0" w:type="dxa"/><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
    var settings = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:settings xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:defaultTabStop w:val="480"/><w:characterSpacingControl w:val="compressPunctuation"/><w:compat><w:compatSetting w:name="compatibilityMode" w:uri="http://schemas.microsoft.com/office/word" w:val="15"/></w:compat></w:settings>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
      '<Relationship Id="rIdS" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      '<Relationship Id="rIdT" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>' +
      '<Relationship Id="rIdH1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>' +
      '<Relationship Id="rIdH0" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header0.xml"/>' +
      '<Relationship Id="rIdF1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>' +
      media.items.map(function (it) { return '<Relationship Id="' + it.id + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/' + it.name + '"/>'; }).join('') +
      '</Relationships>';
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
      '<Default Extension="png" ContentType="image/png"/><Default Extension="jpeg" ContentType="image/jpeg"/><Default Extension="json" ContentType="application/json"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>' +
      '<Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>' +
      '<Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' +
      '<Override PartName="/word/header0.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>' +
      '<Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>';
    var core = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>' + x((f.name || '') + ' 活動成果冊') + '</dc:title><dc:creator>Noah 成果冊</dc:creator></cp:coreProperties>';
    var zip = new JSZip();
    zip.file('[Content_Types].xml', ct);
    zip.file('_rels/.rels', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>');
    zip.file('docProps/core.xml', core);
    zip.file('word/document.xml', doc);
    zip.file('word/styles.xml', styles);
    zip.file('word/settings.xml', settings);
    zip.file('word/header1.xml', hdr1);
    zip.file('word/header0.xml', hdr0);
    zip.file('word/footer1.xml', ftr);
    zip.file('word/_rels/document.xml.rels', rels);
    media.items.forEach(function (it) { zip.file('word/media/' + it.name, it.b64, { base64: true }); });
    // 夾帶填寫資料（照片放原圖與裁切位置，不放裁好的圖），匯入時完整還原
    zip.file('report/data.json', JSON.stringify({ v: 1, kind: 'report', data: stripOut(data) }));
    prog('pack');
    return zip.generateAsync({ type: 'uint8array', compression: 'DEFLATE', mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }

  function stripOut(data) {
    var d = JSON.parse(JSON.stringify(data));
    (d.photos || []).forEach(function (p) { delete p.out; });
    if (d.cover) delete d.cover.out;
    return d;
  }

  root.ReportDocx = { build: build };
})(window);
