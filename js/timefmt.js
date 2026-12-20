// 活動時間：單日、連續多天、多個時段，三種寫法共用的格式化與解析（畫面預覽、Word、PDF 都用這一份）
// f.timeMode：'single'（預設）｜'range'｜'multi'
//   single：f.date + f.start ~ f.end
//   range ：f.date ~ f.endDate；f.rangeKind = 'daily'（每天同一時段，預設）｜'through'（從第一天開始時間連續到最後一天結束時間）
//   multi ：times = [{ date, start, end }, ...]
(function (root) {
  function roc(d) { if (!d) return '○○年○月○日'; var p = d.split('-'); return (Number(p[0]) - 1911) + '年' + Number(p[1]) + '月' + Number(p[2]) + '日'; }
  function md(d) { if (!d) return '○月○日'; var p = d.split('-'); return Number(p[1]) + '月' + Number(p[2]) + '日'; }
  function yr(d) { return d ? d.split('-')[0] : ''; }
  function hm(t) { if (!t) return '○○時○○分'; var p = t.split(':'); return p[0] + '時' + p[1] + '分'; }
  // 同一年的第二個日期省略年份
  function dateAfter(prev, d) { return prev && d && yr(prev) === yr(d) ? md(d) : roc(d); }

  function mode(f) { return f && (f.timeMode === 'range' || f.timeMode === 'multi') ? f.timeMode : 'single'; }

  function cleanTimes(times) {
    return (times || []).filter(function (r) { return r && (r.date || r.start || r.end); })
      .map(function (r) { return { date: r.date || '', start: r.start || '', end: r.end || '' }; });
  }

  // 依日期、開始時間排序的時段（multi 以外回傳一筆或依日期展開的區間）
  function sessions(f, times) {
    var m = mode(f);
    if (m === 'multi') {
      return cleanTimes(times).slice().sort(function (a, b) {
        if (!a.date || !b.date) return a.date ? -1 : b.date ? 1 : 0;
        return (a.date + a.start).localeCompare(b.date + b.start);
      });
    }
    return [{ date: f.date || '', start: f.start || '', end: f.end || '' }];
  }

  // 第一天、最後一天（給流程表的「場地佈置／場復」等用）
  function firstLast(f, times) {
    var m = mode(f);
    if (m === 'range') return { first: f.date || '', last: f.endDate || f.date || '' };
    var ss = sessions(f, times).filter(function (s) { return s.date; });
    if (!ss.length) return { first: '', last: '' };
    return { first: ss[0].date, last: ss[ss.length - 1].date };
  }

  function ok(f, times) {
    var m = mode(f);
    if (m === 'single') return !!(f.date && f.start && f.end);
    if (m === 'range') return !!(f.date && f.endDate && f.endDate >= f.date && f.start && f.end);
    var ss = cleanTimes(times);
    return ss.length > 0 && ss.every(function (s) { return s.date && s.start && s.end; });
  }

  // opts.brief：封面用，時段很多時只寫起訖日期與時段數
  function text(f, times, opts) {
    f = f || {}; opts = opts || {};
    var m = mode(f);
    if (m === 'range') {
      var end = f.endDate || '';
      var span = roc(f.date) + '至' + (f.date && end ? dateAfter(f.date, end) : roc(end));
      if (f.rangeKind === 'through') return roc(f.date) + hm(f.start) + '至' + (f.date && end ? dateAfter(f.date, end) : roc(end)) + hm(f.end);
      return span + '，每日' + hm(f.start) + '至' + hm(f.end);
    }
    if (m === 'multi') {
      var ss = sessions(f, times);
      if (!ss.length) return '○○年○月○日○○時○○分至○○時○○分';
      if (opts.brief && ss.length > 2) {
        var fl = firstLast(f, times);
        return roc(fl.first) + '至' + (fl.first && fl.last ? dateAfter(fl.first, fl.last) : roc(fl.last)) + '，共' + ss.length + '個時段（詳見內文）';
      }
      var prev = '';
      return ss.map(function (s) {
        var d = dateAfter(prev, s.date); if (s.date) prev = s.date;
        return d + hm(s.start) + '至' + hm(s.end);
      }).join('、');
    }
    return roc(f.date) + hm(f.start) + '至' + hm(f.end);
  }

  // 從 Word 內文「活動時間：」後面的字還原（只認本工具寫出去的三種格式）
  function parse(s) {
    s = String(s || '').replace(/。$/, '').trim();
    var p2 = function (n) { return ('0' + n).slice(-2); };
    var iso = function (y, mo, d) { return (Number(y) + 1911) + '-' + p2(mo) + '-' + p2(d); };
    var t = function (h, mi) { return p2(h) + ':' + p2(mi); };
    var m;
    // 連續多天，每日同時段
    if ((m = s.match(/^(\d+)年(\d+)月(\d+)日至(?:(\d+)年)?(\d+)月(\d+)日，每日(\d+)時(\d+)分至(\d+)時(\d+)分$/))) {
      return { f: { timeMode: 'range', rangeKind: 'daily', date: iso(m[1], m[2], m[3]), endDate: iso(m[4] || m[1], m[5], m[6]), start: t(m[7], m[8]), end: t(m[9], m[10]) }, times: [] };
    }
    // 連續進行（跨夜）
    if ((m = s.match(/^(\d+)年(\d+)月(\d+)日(\d+)時(\d+)分至(?:(\d+)年)?(\d+)月(\d+)日(\d+)時(\d+)分$/))) {
      return { f: { timeMode: 'range', rangeKind: 'through', date: iso(m[1], m[2], m[3]), endDate: iso(m[6] || m[1], m[7], m[8]), start: t(m[4], m[5]), end: t(m[9], m[10]) }, times: [] };
    }
    // 單日
    if ((m = s.match(/^(\d+)年(\d+)月(\d+)日(\d+)時(\d+)分至(\d+)時(\d+)分$/))) {
      return { f: { timeMode: 'single', date: iso(m[1], m[2], m[3]), start: t(m[4], m[5]), end: t(m[6], m[7]) }, times: [] };
    }
    // 多個時段
    var parts = s.split('、'), y = null, out = [];
    for (var i = 0; i < parts.length; i++) {
      m = parts[i].match(/^(?:(\d+)年)?(\d+)月(\d+)日(\d+)時(\d+)分至(\d+)時(\d+)分$/);
      if (!m) return null;
      if (m[1]) y = m[1];
      if (!y) return null;
      out.push({ date: iso(y, m[2], m[3]), start: t(m[4], m[5]), end: t(m[6], m[7]) });
    }
    if (out.length > 1) return { f: { timeMode: 'multi', date: out[0].date, start: out[0].start, end: out[0].end }, times: out };
    return null;
  }

  var api = { mode: mode, sessions: sessions, firstLast: firstLast, ok: ok, text: text, parse: parse, roc: roc, hm: hm };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ProposalTime = api;
})(typeof window !== 'undefined' ? window : this);
