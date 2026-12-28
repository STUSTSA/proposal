// Noah 成果冊：活動成果冊產生器（跟企劃書共用外觀、主題、匯出方式）
var RL = window.ReportLayout;

class Report extends DCLogic {
  constructor(props) {
    super(props);
    this.state = Object.assign(this.blank(), { dlStatus: 'browser', libsOk: false, intro: true, draft: null });
  }

  blank() {
    return {
      step: 0, toast: '', busy: null, dl: null, job: null, pvSec: null, pvStep: -1, zoom: false, imgBusy: null, paste: '',
      f: { year: '115', term: '第一學期', org: '', guide: '學務處課外活動組', name: '', leader: '', phone: '',
        date: '', start: '', end: '', place: '', target: '', sessions: '1',
        staffM: '', staffF: '', partM: '', partF: '', format: { print: false, digital: true, other: false, otherText: '' },
        outcome: '', fileName: '' },
      reviews: [{ issue: '', fix: '' }, { issue: '', fix: '' }],
      cover: null,
      photos: [],
      signin: [],
      signPhotos: [],
      feedback: [{ role: '參與同學', text: '' }],
      budget: [{ item: '', budget: '', actual: '', source: '學輔支應', note: '' }]
    };
  }

  data() {
    var s = this.state;
    return { f: s.f, reviews: s.reviews, cover: s.cover, photos: s.photos, signin: s.signin, signPhotos: s.signPhotos, feedback: s.feedback, budget: s.budget };
  }

  sample() {
    var s = this.blank();
    s.f = Object.assign(s.f, { org: '第二十七屆學生會', name: '師生座談會', leader: '霍奇駿', date: '2026-11-23', start: '14:00', end: '22:00',
      place: 'N 棟文炳館音樂廳、N0007', target: '本校師生', sessions: '1', staffM: '13', staffF: '17', partM: '159', partF: '201',
      outcome: '1. 活動前，我們先透過問卷與訪談蒐集同學對校務、課程與生活的意見，彙整成座談議題，從中學習到如何妥善整理大家的回饋事務。\n2. 部分議題討論超出預定時間時，工作人員即時調整流程，培養了臨機應變的能力。\n3. 活動結束時全體人員迅速完成場地復原，並召開檢討會，整理出資料可再提早多確認、預留動線等反思。\n4. 本次活動師長也更了解學生的實際需求。工作人員在籌備過程中提升了溝通協調、活動規劃與分工合作的能力。\n5. 藉由提供師生面對面溝通的管道，讓同學的意見被聽見，同學對校務的參與意識與對學校的向心力也隨之增強。\n6. 透過邀請師生共同參與講座，帶給大家不同角度的觀點，提升學生對於校內各議題的認識。' });
    s.reviews = [
      { issue: '入口工作人員密集，影響動線。', fix: '發資料與帶位的工作人員分開站，並在入口兩側各設一個動線指引。' },
      { issue: '名牌名字有誤、底色太淺難以裁切。', fix: '事前多次確認名單，底色加深或加框識別，印製前由兩人交叉校對。' },
      { issue: '實際器材與器材單數量不一。', fix: '活動前確實清點倉庫器材數量，如有出入在器材單備註並回報器材組。' },
      { issue: '座位圖的師長職稱太小。', fix: '重新排版放大職稱字級，事前列印一份確認是否容易識別。' },
      { issue: '全校信未如期寄出。', fix: '照原有程序再多找一次計網中心，並提前一週確認寄送時間。' }];
    s.feedback = [
      { role: '參與同學', text: '透過這次活動，了解學校的注意事項，也了解現階段學校對處事的方式，很多事情其實我們根本不知道，透過組長詳細說明了解。' },
      { role: '參與同學', text: '這是我第一次參與師生座談會，會議中不管是學生提出的建議或對於某些地方的不滿，校方都認真的回覆提出問題的學生們。' },
      { role: '工作人員', text: '這次師生座談會是擔任工作人員的角色，認為這次座談會很有意義，以學生的角度來說可以發表自己的想法，學校也能傾聽意見做改變。' }];
    s.budget = [
      { item: '印刷費', budget: '8500', actual: '8500', source: '學輔支應', note: '日間部會議資料 17元×300份＝5,100元\n夜間部會議資料 17元×160份＝2,720元\n三角座位牌 5元×110張＝550元\n其他桌牌、工作證、簽到 QR＝130元' },
      { item: '膳食費', budget: '49000', actual: '49000', source: '學輔支應', note: '日間部學生餐盒 100元×260人＝26,000元\n夜間部學生及師長餐盒 100元×140人＝14,000元\n日間師長及工作人員便當 100元×90人＝9,000元' },
      { item: '材料費', budget: '2500', actual: '2500', source: '學輔支應', note: 'A4 壓克力立牌 220元×10個＝2,200元\n白板筆 50元×6支＝300元' }];
    s.signin = [{ sid: '4B1G0001', cls: '資工三甲', name: '王小明', sign: null }, { sid: '4B1G0002', cls: '資工三甲', name: '陳小華', sign: null }];
    s.step = 1;
    return s;
  }

  componentDidMount() {
    var self = this;
    window.__appBack = function () {
      if (window.__closeSheet && window.__closeSheet()) return true;
      if (self._pad) { self._pad.close(); return true; }
      if (self.state.zoom) { self.setState({ zoom: false }); return true; }
      if (self.state.step > 0) { self.setState({ step: self.state.step - 1 }); return true; }
      return false;
    };
    this._it = setTimeout(function () { self.setState({ intro: false }); }, 1400);
    this.setState({ dlStatus: window.ProposalApp ? 'app' : 'browser' });
    var tries = 0;
    var check = function () {
      tries += 1;
      var ok = self.libsReady();
      if (ok !== self.state.libsOk) self.setState({ libsOk: ok });
      if (!ok && tries < 60) self._lt = setTimeout(check, 500);
    };
    check();
    Draft.load().then(function (d) { if (d && d.data && d.data.f) self.setState({ draft: d }); });
    this.bindCrop();
    window.addEventListener('resize', function () { self.fitPreview(); });
  }

  libsReady() {
    return !!(window.JSZip && window.ReportLayout && window.ReportDocx && window.html2canvas && window.jspdf && window.STUST_ASSETS);
  }

  // 每次重繪後：更新預覽、存草稿
  componentDidUpdate() {
    var self = this;
    var sig = this.sig();
    if (sig !== this._sig) {
      this._sig = sig;
      clearTimeout(this._pvT);
      this._pvT = setTimeout(function () { self.renderPreview(); }, this._pvOnce ? 250 : 0);
      this._pvOnce = true;
      if (this.state.step > 0 && this._dirty) {
        clearTimeout(this._dT);
        this._dT = setTimeout(function () { Draft.save(self.data()); }, 800);
      }
    } else this.syncPreview();
  }

  sig() {
    return JSON.stringify(this.data(), function (k, v) { return typeof v === 'string' && v.length > 200 && v.indexOf('data:') === 0 ? v.length + v.slice(-40) : v; });
  }

  // ---- 預覽：排好的頁面放進 data-dc-keep 的容器（DC 重繪不會動它） ----
  renderPreview() {
    var box = document.getElementById('rp-pv');
    if (!box || !window.ReportLayout || !window.STUST_ASSETS) return;
    var built = RL.build(this.data(), { logo: window.STUST_ASSETS.logo });
    this._pages = built.pages;
    box.innerHTML = '';
    var self = this;
    built.pages.forEach(function (p, i) {
      var fr = document.createElement('div');
      fr.className = 'rp-frame';
      fr.setAttribute('data-sec', p.sec);
      fr.style.cssText = 'position:relative;width:100%;aspect-ratio:794/1123;overflow:hidden;background:#fff;border-radius:4px;box-shadow:0 1px 3px rgba(0,0,0,.12)';
      p.el.style.position = 'absolute'; p.el.style.left = '0'; p.el.style.top = '0'; p.el.style.transformOrigin = '0 0';
      fr.appendChild(p.el);
      box.appendChild(fr);
    });
    built.host.remove();
    this.syncPreview();
  }
  syncPreview() {
    var box = document.getElementById('rp-pv');
    if (!box) return;
    if (!box.firstChild && this._pages) { this._sig = null; this.componentDidUpdate(); return; }
    var sec = this.curSec();
    Array.prototype.forEach.call(box.children, function (fr) { fr.style.display = fr.getAttribute('data-sec') === sec ? '' : 'none'; });
    this.fitPreview();
  }
  fitPreview() {
    var box = document.getElementById('rp-pv');
    if (!box) return;
    Array.prototype.forEach.call(box.children, function (fr) {
      if (fr.style.display === 'none') return;
      var k = fr.clientWidth / 794;
      if (fr.firstChild) fr.firstChild.style.transform = 'scale(' + k + ')';
    });
  }
  curSec() {
    var s = this.state;
    if (s.pvSec && s.pvStep === s.step) return s.pvSec;
    return ['cover', 'cover', 'report', 'photos', 'signin', 'feedback', 'budget', 'cover'][s.step] || 'cover';
  }

  // ---- 狀態更新 ----
  set(o) { this._dirty = true; this.setState(o); }
  setF(k, v) { var f = Object.assign({}, this.state.f); f[k] = v; this.set({ f: f }); }
  setFmt(k, v) { var f = Object.assign({}, this.state.f); f.format = Object.assign({}, f.format); f.format[k] = v; this.set({ f: f }); }
  setRow(list, i, k, v) { var rows = this.state[list].slice(); rows[i] = Object.assign({}, rows[i]); rows[i][k] = v; var o = {}; o[list] = rows; this.set(o); }
  pickSource(i, sel) {
    this.set({ budget: this.state.budget.map(function (r, j) { return j === i ? Object.assign({}, r, window.BudgetSource.pick(sel.value)) : r; }) });
    // 選「自訂」後直接把游標放進旁邊的輸入框
    setTimeout(function () { var box = sel.parentNode && sel.parentNode.querySelector('input'); if (box) box.focus(); }, 0);
  }
  addRow(list, row) { var o = {}; o[list] = this.state[list].concat([row]); this.set(o); }
  removeRow(list, i) { var rows = this.state[list].slice(); rows.splice(i, 1); var o = {}; o[list] = rows; this.set(o); }
  moveRow(list, i, d) {
    var rows = this.state[list].slice(), j = i + d;
    if (j < 0 || j >= rows.length) return;
    var t = rows[i]; rows[i] = rows[j]; rows[j] = t;
    var o = {}; o[list] = rows; this.set(o);
  }
  rows(list, keys) {
    var self = this;
    return this.state[list].map(function (r, i) {
      var on = {};
      keys.forEach(function (k) { on[k] = function (e) { self.setRow(list, i, k, e.target.value); }; });
      return Object.assign({}, r, { i: i, idx: i + 1, nn: (i < 9 ? '0' : '') + (i + 1), on: on, remove: function () { self.removeRow(list, i); },
        up: function () { self.moveRow(list, i, -1); }, down: function () { self.moveRow(list, i, 1); } });
    });
  }
  say(msg) {
    var self = this;
    this.setState({ toast: msg });
    clearTimeout(this._t);
    this._t = setTimeout(function () { self.setState({ toast: '' }); }, 3600);
  }

  // ---- 圖片 ----
  readImage(file, max, keepPng) {
    return new Promise(function (resolve, reject) {
      if (!file) return reject(new Error('沒有選到檔案'));
      if (!/^image\//.test(file.type || '') && !/\.(jpe?g|png|heic|webp)$/i.test(file.name || '')) return reject(new Error('請選擇圖片檔（JPG、PNG）'));
      var fr = new FileReader();
      fr.onerror = function () { reject(new Error('讀不到這個檔案')); };
      fr.onload = function () {
        var im = new Image();
        im.onerror = function () { reject(new Error('「' + file.name + '」無法讀取，請改用 JPG 或 PNG')); };
        im.onload = function () {
          var k = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
          var w = Math.max(1, Math.round(im.naturalWidth * k)), h = Math.max(1, Math.round(im.naturalHeight * k));
          var cv = document.createElement('canvas'); cv.width = w; cv.height = h;
          var cx = cv.getContext('2d');
          cx.fillStyle = '#ffffff'; cx.fillRect(0, 0, w, h);
          cx.drawImage(im, 0, 0, w, h);
          resolve({ src: cv.toDataURL('image/jpeg', 0.86), w: w, h: h, name: file.name });
        };
        im.src = fr.result;
      };
      fr.readAsDataURL(file);
    });
  }

  pickFiles(e, kind) {
    var self = this, input = e.target, files = Array.prototype.slice.call(input.files || []);
    if (!files.length) return;
    this.setState({ imgBusy: kind });
    var max = kind === 'signPhotos' ? 2000 : 1600;
    var chain = Promise.resolve(), got = [], bad = [];
    files.forEach(function (file) {
      chain = chain.then(function () { return self.readImage(file, max); }).then(function (im) { got.push(im); }, function (err) { bad.push(err.message); });
    });
    chain.then(function () {
      if (kind === 'cover') {
        if (got[0]) self.set({ cover: Object.assign(got[0], { s: 1, cx: 0.5, cy: 0.5 }) });
      } else if (kind === 'photos') {
        self.set({ photos: self.state.photos.concat(got.map(function (im) { return Object.assign(im, { s: 1, cx: 0.5, cy: 0.5, cap: '' }); })) });
      } else if (kind === 'signPhotos') {
        self.set({ signPhotos: self.state.signPhotos.concat(got) });
      }
      self.setState({ imgBusy: null });
      self.say(bad.length ? bad[0] : (kind === 'cover' ? '封面照片已放上去，可以拖拉調整位置' : '已加入 ' + got.length + ' 張照片'));
    });
    try { input.value = ''; } catch (er) { /* 允許重選同一張 */ }
  }

  // 照片框：拖拉移動、滾輪／雙指縮放。拖的時候直接改畫面，放開才寫回狀態（避免一直重繪）
  bindCrop() {
    var self = this, act = null, pts = {};
    function target(el) { for (var n = el; n && n !== document; n = n.parentNode) if (n.getAttribute && n.hasAttribute('data-crop')) return n; return null; }
    function getP(key) { var k = key.split(':'); return k[0] === 'cover' ? self.state.cover : self.state.photos[Number(k[1])]; }
    function apply(fr, p) { var im = fr.querySelector('img'); if (im) im.style.cssText = RL.cropStyle(p); }
    function commit(key, p) {
      var k = key.split(':');
      if (k[0] === 'cover') self.set({ cover: Object.assign({}, self.state.cover, { s: p.s, cx: p.cx, cy: p.cy }) });
      else { var arr = self.state.photos.slice(); arr[Number(k[1])] = Object.assign({}, arr[Number(k[1])], { s: p.s, cx: p.cx, cy: p.cy }); self.set({ photos: arr }); }
    }
    document.addEventListener('pointerdown', function (e) {
      var fr = target(e.target); if (!fr) return;
      var key = fr.getAttribute('data-crop'), p = getP(key); if (!p) return;
      e.preventDefault();
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      try { fr.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ }
      var b = RL.cropBox(p);
      if (!act || act.key !== key) act = { fr: fr, key: key, p: { w: p.w, h: p.h, s: p.s || 1, cx: b.cx, cy: b.cy } };
      act.start = { cx: act.p.cx, cy: act.p.cy, s: act.p.s, pts: JSON.parse(JSON.stringify(pts)) };
      fr.classList.add('is-drag');
    });
    document.addEventListener('pointermove', function (e) {
      if (!act || !pts[e.pointerId]) return;
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(pts), st = act.start, fw = act.fr.clientWidth, fh = act.fr.clientHeight;
      if (ids.length >= 2 && Object.keys(st.pts).length >= 2) {
        var a0 = st.pts[ids[0]], b0 = st.pts[ids[1]], a1 = pts[ids[0]], b1 = pts[ids[1]];
        if (a0 && b0) {
          var d0 = Math.hypot(a0.x - b0.x, a0.y - b0.y) || 1, d1 = Math.hypot(a1.x - b1.x, a1.y - b1.y);
          act.p.s = Math.max(1, Math.min(4, st.s * d1 / d0));
        }
      } else {
        var s0 = st.pts[e.pointerId]; if (!s0) return;
        var b = RL.cropBox(act.p);
        act.p.cx = st.cx - (e.clientX - s0.x) / (fw * b.w / 100);
        act.p.cy = st.cy - (e.clientY - s0.y) / (fh * b.h / 100);
      }
      var nb = RL.cropBox(act.p); act.p.cx = nb.cx; act.p.cy = nb.cy;
      apply(act.fr, act.p);
    });
    function end(e) {
      if (!pts[e.pointerId]) return;
      delete pts[e.pointerId];
      if (!act) return;
      if (Object.keys(pts).length) { act.start = { cx: act.p.cx, cy: act.p.cy, s: act.p.s, pts: JSON.parse(JSON.stringify(pts)) }; return; }
      act.fr.classList.remove('is-drag');
      commit(act.key, act.p);
      act = null;
    }
    document.addEventListener('pointerup', end);
    document.addEventListener('pointercancel', end);
    document.addEventListener('wheel', function (e) {
      var fr = target(e.target); if (!fr) return;
      var key = fr.getAttribute('data-crop'), p = getP(key); if (!p) return;
      e.preventDefault();
      var b = RL.cropBox(p);
      var np = { w: p.w, h: p.h, s: Math.max(1, Math.min(4, (p.s || 1) * (e.deltaY < 0 ? 1.08 : 1 / 1.08))), cx: b.cx, cy: b.cy };
      var nb = RL.cropBox(np); np.cx = nb.cx; np.cy = nb.cy;
      apply(fr, np);
      clearTimeout(self._wt); self._wt = setTimeout(function () { commit(key, np); }, 180);
    }, { passive: false });
  }

  zoomPhoto(key, v) {
    var k = key.split(':'), s = Number(v) || 1;
    if (k[0] === 'cover') this.set({ cover: Object.assign({}, this.state.cover, { s: s }) });
    else this.setRow('photos', Number(k[1]), 's', s);
  }
  resetPhoto(key) {
    var k = key.split(':'), o = { s: 1, cx: 0.5, cy: 0.5 };
    if (k[0] === 'cover') this.set({ cover: Object.assign({}, this.state.cover, o) });
    else { var arr = this.state.photos.slice(); arr[Number(k[1])] = Object.assign({}, arr[Number(k[1])], o); this.set({ photos: arr }); }
  }

  // ---- 簽名板 ----
  openPad(i) {
    var self = this, row = this.state.signin[i];
    if (!row) return;
    this._pad = SignPad.open((row.name || '第 ' + (i + 1) + ' 位') + ' 的簽名', function (png) {
      self._pad = null;
      if (png) self.setRow('signin', i, 'sign', png);
    }, function () { self._pad = null; });
  }

  addPasted() {
    var lines = String(this.state.paste || '').split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
    if (!lines.length) { this.say('先在框框裡貼上名單，一行一位'); return; }
    var add = lines.map(function (ln) {
      var p = ln.split(/\t|,|，|\s{1,}/).map(function (s) { return s.trim(); }).filter(Boolean);
      var sidIdx = p.findIndex(function (x) { return /^[A-Za-z0-9]{5,12}$/.test(x) && /\d{3}/.test(x); });
      var sid = sidIdx >= 0 ? p.splice(sidIdx, 1)[0] : '';
      var name = p.length ? p.pop() : '', cls = p.join(' ');
      return { sid: sid, cls: cls, name: name, sign: null };
    });
    var cur = this.state.signin.filter(function (r) { return r.sid || r.cls || r.name || r.sign; });
    this.set({ signin: cur.concat(add), paste: '' });
    this.say('已加入 ' + add.length + ' 位，簽名可以點每一列的「簽名」');
  }

  // ---- 匯入：成果冊 Word（完整還原）或企劃書 Word（帶入活動資料與預算） ----
  importDocx(file) {
    var self = this;
    if (!file) return;
    if (!window.JSZip) { this.say('匯入元件還在載入，請幾秒後再試一次'); return; }
    file.arrayBuffer().then(function (buf) {
      return window.JSZip.loadAsync(buf).then(function (zip) {
        var rj = zip.file('report/data.json');
        if (rj) return rj.async('string').then(function (t) { return { kind: 'report', data: JSON.parse(t).data }; });
        if (!window.ProposalFiller) throw new Error('企劃書解析元件沒有載入');
        return window.ProposalFiller.parseProposal(window.JSZip, buf, { DOMParser: DOMParser }).then(function (r) { return { kind: 'proposal', data: r.data }; });
      });
    }).then(function (res) {
      if (res.kind === 'report') {
        var b = self.blank(), d = res.data || {};
        var next = {
          f: Object.assign({}, b.f, d.f || {}, { format: Object.assign({}, b.f.format, (d.f || {}).format || {}) }),
          reviews: arr(d.reviews, b.reviews), cover: okImg(d.cover), photos: (d.photos || []).map(okImg).filter(Boolean),
          signin: (d.signin || []).map(function (r) { return { sid: str(r.sid), cls: str(r.cls), name: str(r.name), sign: r.sign && /^data:image\/png;base64,/.test(r.sign) ? r.sign : null }; }),
          signPhotos: (d.signPhotos || []).map(okImg).filter(Boolean), feedback: arr(d.feedback, b.feedback), budget: arr(d.budget, b.budget), step: 1
        };
        self.set(next);
        self.say('已讀取「' + file.name + '」，成果冊內容已帶回各步驟');
      } else {
        self.fromProposal(res.data || {});
        self.say('已從企劃書帶入活動資料與 ' + self.state.budget.filter(function (r) { return r.item; }).length + ' 項預算，實際花費請在第 6 步填');
      }
    }).catch(function (e) {
      self.say('讀不到這個檔案的內容：' + ((e && e.message) || e) + '（請用 Noah 企劃書或成果冊匯出的 .docx）');
    });
  }

  fromProposal(p) {
    var b = this.blank(), pf = p.f || {};
    var f = Object.assign({}, b.f);
    ['year', 'term', 'org', 'guide', 'name', 'leader', 'phone', 'date', 'start', 'end', 'place', 'target'].forEach(function (k) { if (pf[k]) f[k] = String(pf[k]); });
    // 同一個項目、同一個經費來源合併成一列，原本每一列變成說明裡的一行
    var groups = [], by = {};
    (p.budget || []).forEach(function (r) {
      var amt = (Number(r.price) || 0) * (Number(r.qty) || 0);
      if (!r.item && !amt) return;
      var src = window.BudgetSource.label(r), key = (r.item || '') + '|' + src;
      var g = by[key];
      if (!g) { g = by[key] = { item: r.item || '', budget: 0, actual: '', source: src, lines: [] }; groups.push(g); }
      g.budget += amt;
      var line = (r.note || r.item || '') + (r.price ? ' ' + Number(r.price).toLocaleString('en-US') + '元×' + window.BudgetSource.qty(r, true) + '＝' + amt.toLocaleString('en-US') + '元' : '');
      if (line.trim()) g.lines.push(line.trim());
    });
    var budget = groups.map(function (g) { return { item: g.item, budget: String(g.budget), actual: '', source: g.source, note: g.lines.join('\n') }; });
    this.set({ f: f, budget: budget.length ? budget : b.budget, step: 1 });
  }

  restoreDraft() {
    var d = this.state.draft;
    if (!d) return;
    var b = this.blank(), x = d.data;
    this.set(Object.assign({}, b, { f: Object.assign({}, b.f, x.f, { format: Object.assign({}, b.f.format, (x.f || {}).format || {}) }),
      reviews: arr(x.reviews, b.reviews), cover: x.cover || null, photos: x.photos || [], signin: x.signin || [], signPhotos: x.signPhotos || [],
      feedback: arr(x.feedback, b.feedback), budget: arr(x.budget, b.budget), step: 1, dlStatus: this.state.dlStatus, libsOk: this.state.libsOk, draft: d }));
    this.say('已接著上次的進度');
  }

  // ---- 匯出 ----
  jobStages(kind, data, missingN) {
    var ph = data.photos.length, sg = data.signin.filter(function (r) { return r.name || r.sid; }).length;
    var check = { key: 'check', label: '檢查填寫內容', detail: missingN ? missingN + ' 項還沒完成，會以紅字標出' : '必填資料都齊了' };
    var crop = { key: 'crop', label: '裁切照片', detail: '照片 ' + ph + ' 張' + (data.cover ? '＋封面' : '') + '，依你調整的位置裁成 3:2' };
    if (kind === 'docx') return [check, crop,
      { key: 'layout', label: '排版成 Word', detail: 'A4、標楷體；封面、成果報告表、剪影、簽到表 ' + sg + ' 人、心得、經費結算' },
      { key: 'pack', label: '打包成 Word 檔', detail: '同時夾帶填寫資料，之後可以匯入回來繼續改' },
      { key: 'save', label: '下載', detail: '' }];
    return [check, crop,
      { key: 'layout', label: '排版', detail: 'A4、標楷體，跟右邊預覽一樣' },
      { key: 'page', label: '轉成 PDF', detail: '' },
      { key: 'save', label: '下載', detail: '' }];
  }

  stage(key, status, detail) {
    var job = this.state.job; if (!job) return;
    var reached = false;
    var stages = job.stages.map(function (s) {
      var n = Object.assign({}, s);
      if (s.key === key) { reached = true; n.status = status; if (detail != null) n.detail = detail; }
      else if (!reached && status !== 'error' && n.status !== 'done') n.status = 'done';
      return n;
    });
    this.setState({ job: Object.assign({}, job, { stages: stages }) });
  }

  cropped(data) {
    var d = Object.assign({}, data);
    var jobs = [];
    d.photos = data.photos.map(function (p) { var q = Object.assign({}, p); jobs.push(RL.cropToDataUrl(p, 1200).then(function (u) { q.out = u; })); return q; });
    if (data.cover) { d.cover = Object.assign({}, data.cover); jobs.push(RL.cropToDataUrl(data.cover, 1500).then(function (u) { d.cover.out = u; })); }
    return Promise.all(jobs).then(function () { return d; });
  }

  makePdf(data, onProgress) {
    var tick = function (ms) { return new Promise(function (r) { setTimeout(r, ms || 120); }); };
    var fontsReady = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    onProgress('layout');
    return fontsReady.then(tick).then(function () {
      var built = RL.build(data, { logo: window.STUST_ASSETS.logo });
      var imgs = Array.prototype.slice.call(built.host.querySelectorAll('img'));
      return Promise.all(imgs.map(function (im) { return im.complete ? null : new Promise(function (r) { im.onload = im.onerror = r; }); })).then(function () {
        var n = built.pages.length, pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
        onProgress('paged', 0, n);
        var chain = tick();
        built.pages.forEach(function (pg, i) {
          chain = chain.then(function () { return window.html2canvas(pg.el, { scale: 2, backgroundColor: '#ffffff', logging: false, width: RL.W, height: RL.H }); })
            .then(function (cv) {
              if (i) pdf.addPage('a4', 'portrait');
              pdf.addImage(cv.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297);
              var t = document.createElement('canvas'); t.width = 150; t.height = 212;
              t.getContext('2d').drawImage(cv, 0, 0, 150, 212);
              onProgress('page', i + 1, n, t.toDataURL('image/jpeg', 0.8));
              return tick(60);
            });
        });
        return chain.then(function () { return pdf.output('blob'); });
      }).finally(function () { built.host.remove(); });
    });
  }

  makeDocx(data, onProgress) {
    return window.ReportDocx.build(window.JSZip, data, { logo: window.STUST_ASSETS.logo, onProgress: onProgress })
      .then(function (u8) { return new Blob([u8], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' }); });
  }

  doExport(kind, baseName, missingN) {
    var self = this;
    if (this.state.busy) return;
    var name = (baseName || '活動成果冊').replace(/[\\/:*?"<>|]/g, '_') + '.' + kind;
    var data = this.data();
    var stages = this.jobStages(kind, data, missingN).map(function (s) { return Object.assign({ status: 'todo' }, s); });
    this.setState({ busy: kind, dl: null, job: { kind: kind, name: name, stages: stages, thumbs: [], state: 'run', error: '' } });
    var wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
    var onProgress = function (step, i, n, thumb) {
      if (kind === 'docx') { if (step === 'pack') self.stage('pack', 'active'); else self.stage('layout', 'active'); return; }
      if (step === 'layout') self.stage('layout', 'active');
      else if (step === 'paged') self.stage('layout', 'done', '共 ' + n + ' 頁');
      else if (step === 'page') {
        self.stage('page', 'active', '第 ' + i + ' / ' + n + ' 頁');
        var job = self.state.job;
        self.setState({ job: Object.assign({}, job, { thumbs: job.thumbs.concat([{ src: thumb, label: '第 ' + i + ' 頁' }]) }) });
      }
    };
    this.stage('check', 'active');
    wait(300).then(function () {
      if (!self.libsReady()) throw new Error('匯出元件沒有載入，請重新整理頁面再試');
      self.stage('crop', 'active');
      return self.cropped(data);
    }).then(function (d) {
      self.stage('crop', 'done');
      return kind === 'docx' ? self.makeDocx(d, onProgress) : self.makePdf(d, onProgress);
    }).then(function (blob) {
      var kb = blob.size / 1024, size = kb > 1024 ? (kb / 1024).toFixed(1) + ' MB' : Math.round(kb) + ' KB';
      self.stage('save', 'active', name + '（' + size + '）');
      return self.deliver(blob, name, size);
    }).then(function (msg) {
      self.stage('save', 'done', msg);
      self.setState({ job: Object.assign({}, self.state.job, { state: 'done' }) });
    }).catch(function (e) {
      var msg = (e && (e.message || e.code)) || String(e);
      var job = self.state.job, act = job.stages.filter(function (s) { return s.status === 'active'; })[0];
      self.stage(act ? act.key : 'save', 'error', '出錯了：' + msg);
      self.setState({ job: Object.assign({}, self.state.job, { state: 'error', error: msg }) });
    }).then(function () { self.setState({ busy: null }); });
  }

  deliver(blob, name, size) {
    this._last = { blob: blob, name: name, size: size };
    this.setState({ dl: { name: name, size: size } });
    if (window.ProposalApp && typeof window.ProposalApp.saveFile === 'function') {
      return new Promise(function (resolve, reject) {
        var fr = new FileReader();
        fr.onload = function () {
          var msg = window.ProposalApp.saveFile(name, blob.type || 'application/octet-stream', String(fr.result).split(',')[1] || '');
          if (/^ERR:/.test(msg)) reject(new Error('儲存失敗：' + msg.slice(4)));
          else resolve(name + '（' + size + '）' + msg);
        };
        fr.onerror = function () { reject(new Error('讀取檔案失敗')); };
        fr.readAsDataURL(blob);
      });
    }
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 60000);
    return Promise.resolve(name + '（' + size + '）已下載，請看瀏覽器的下載清單');
  }

  // ---- 檢查 ----
  stepDone(n) {
    var s = this.state, f = s.f, P = RL.people(f);
    if (n === 1) return !!(f.org && f.name && f.leader && f.date && f.start && f.end && f.place && f.target && f.sessions);
    if (n === 2) return P.staff > 0 && P.part > 0 && RL.textLen(f.outcome) >= 200 && this.reviewLen() >= 200;
    if (n === 3) return s.photos.length > 0 && s.photos.every(function (p) { return p.cap; });
    if (n === 4) return s.signin.some(function (r) { return r.name; }) || s.signPhotos.length > 0;
    if (n === 5) return s.feedback.some(function (x) { return RL.textLen(x.text) >= 150; }) || this.fbLen() >= 150;
    if (n === 6) return s.budget.some(function (r) { return r.item && r.actual !== ''; }) && s.budget.every(function (r) { return !r.item || r.actual !== ''; });
    return false;
  }
  reviewLen() { return this.state.reviews.reduce(function (a, r) { return a + RL.textLen(r.issue) + RL.textLen(r.fix); }, 0); }
  fbLen() { return this.state.feedback.reduce(function (a, x) { return a + RL.textLen(x.text); }, 0); }

  issues() {
    var s = this.state, f = s.f, self = this, P = RL.people(f), out = [];
    var go = function (n) { return function () { self.setState({ step: n }); }; };
    var need = [[1, f.org, '主辦單位'], [1, f.name, '活動名稱'], [1, f.leader, '活動負責人'], [1, f.date, '活動日期'], [1, f.start && f.end, '活動時間'],
      [1, f.place, '活動地點'], [1, f.target, '參與對象'], [1, f.sessions, '活動場次'], [1, s.cover, '封面照片'],
      [2, P.staff > 0, '工作人員人次'], [2, P.part > 0, '參與人次'],
      [2, RL.textLen(f.outcome) >= 200, '執行成果與效益評估（還差 ' + Math.max(0, 200 - RL.textLen(f.outcome)) + ' 字）'],
      [2, this.reviewLen() >= 200, '檢討與建議（還差 ' + Math.max(0, 200 - this.reviewLen()) + ' 字）'],
      [3, s.photos.length > 0, '活動照片'], [3, !s.photos.length || s.photos.every(function (p) { return p.cap; }), '照片內容說明（' + s.photos.filter(function (p) { return !p.cap; }).length + ' 張沒寫）'],
      [4, this.stepDone(4), '簽到名單或簽到單照片'],
      [5, this.stepDone(5), '心得分享（150 字以上）'],
      [6, this.stepDone(6), '經費實際花費']];
    need.forEach(function (x) { if (!x[1]) out.push({ text: x[2], go: go(x[0]) }); });
    return out;
  }
  warnings() {
    var s = this.state, out = [], bs = RL.budgetSum(s.budget);
    s.budget.forEach(function (r) { if (r.item && r.actual !== '' && RL.num(r.actual) > RL.num(r.budget)) out.push(r.item + '超支 ' + RL.money(RL.num(r.actual) - RL.num(r.budget)) + ' 元，說明欄記得寫原因'); });
    var noSign = s.signin.filter(function (r) { return r.name && !r.sign; }).length;
    if (noSign) out.push('簽到表有 ' + noSign + ' 位還沒簽名');
    if (s.photos.length && s.photos.length < 6) out.push('活動照片只有 ' + s.photos.length + ' 張，一頁排 6 張');
    if (bs.budget && !bs.actual) out.push('經費實際花費還是 0');
    return out;
  }

  renderVals() {
    var self = this, s = this.state, f = s.f, step = s.step;
    var labels = ['活動資料', '執行成果', '活動剪影', '簽到表', '心得分享', '經費結算', '預覽與匯出'];
    var en = ['BASIC', 'OUTCOME', 'PHOTOS', 'SIGN-IN', 'FEEDBACK', 'BUDGET', 'EXPORT'];
    var hints = [
      '封面與成果報告表的基本資料。從企劃書 Word 匯入的話，這頁會自動帶好。',
      '人次分男女，合計自動算。兩段文字學校要求各 200 字以上。',
      '每頁排 6 張，框框是固定比例；在照片上拖拉移動位置，滾輪或雙指縮放，每張都可以單獨調。',
      '輸入學號、班級、姓名，點「簽名」用手指或滑鼠簽。紙本簽到單也可以拍照放上來。',
      '參與者的心得，學校要求 150 字以上。一則一格，會排成兩欄卡片。',
      '預算從企劃書帶入，填上實際花費，餘絀、補助與自籌自動算。',
      '確認缺漏後匯出 Word 或 PDF。'
    ];
    var on = {};
    ['year', 'term', 'org', 'guide', 'name', 'leader', 'phone', 'date', 'start', 'end', 'place', 'target', 'sessions', 'staffM', 'staffF', 'partM', 'partF', 'outcome', 'fileName']
      .forEach(function (k) { on[k] = function (e) { self.setF(k, e.target.value); }; });
    var steps = labels.map(function (label, i) {
      var n = i + 1, cur = step === n, done = self.stepDone(n);
      return { nn: '0' + n, cls: cur ? 'is-cur' : '', label: label, done: done, notDone: !done, aria: cur ? 'step' : 'false', go: function () { self.setState({ step: n }); } };
    });
    var P = RL.people(f), bs = RL.budgetSum(s.budget), fm = f.format || {};
    var fmtTag = function (k, label) { return { label: label, cls: fm[k] ? 'is-on' : '', on: fm[k] ? 'true' : 'false', go: function () { self.setFmt(k, !fm[k]); } }; };
    var cropView = function (p, key) {
      return { has: !!p, empty: !p, key: key, style: p ? RL.cropStyle(p) : '', src: p ? p.src : '', s: p ? (p.s || 1) : 1, zoomPct: p ? Math.round((p.s || 1) * 100) + '%' : '',
        onZoom: function (e) { self.zoomPhoto(key, e.target.value); }, reset: function () { self.resetPhoto(key); } };
    };
    var photoRows = this.rows('photos', ['cap']).map(function (r, i) {
      return Object.assign(r, cropView(s.photos[i], 'photos:' + i), { page: Math.floor(i / 6) + 1, first: i === 0, last: i === s.photos.length - 1, needCap: !r.cap });
    });
    var signRows = this.rows('signin', ['sid', 'cls', 'name']).map(function (r, i) {
      return Object.assign(r, { hasSign: !!r.sign, noSign: !r.sign, signLabel: r.sign ? '重簽' : '簽名', sign: r.sign || '', pad: function () { self.openPad(i); } });
    });
    var spRows = s.signPhotos.map(function (p, i) { return { src: p.src, nn: i + 1, remove: function () { self.removeRow('signPhotos', i); } }; });
    var fbRows = this.rows('feedback', ['role', 'text']).map(function (r) { var n = RL.textLen(r.text); return Object.assign(r, { len: n, lenCls: n >= 150 ? 'ok' : n ? 'low' : '' }); });
    var budRows = this.rows('budget', ['item', 'budget', 'actual', 'source', 'note']).map(function (r) {
      var d = r.actual === '' ? '' : RL.signed(RL.num(r.actual) - RL.num(r.budget));
      var BS = window.BudgetSource, custom = BS.isCustom(r), i = r.i;
      return Object.assign(r, { isCustom: custom, srcSel: custom ? BS.PICK : r.source, onSrc: function (e) { self.pickSource(i, e.target); }, diff: d, diffCls: r.actual !== '' && RL.num(r.actual) > RL.num(r.budget) ? 'over' : '' });
    });
    var outLen = RL.textLen(f.outcome), rvLen = this.reviewLen();
    var issues = this.issues(), warns = this.warnings();
    var fileName = f.fileName || ((f.org || '○○') + '-「' + (f.name || '○○') + '」活動成果冊');

    var secs = RL.SECTIONS, cur = this.curSec();
    var pvTabs = secs.map(function (x) {
      var sel = cur === x[0];
      return { label: x[1], cls: sel ? 'is-on' : '', sel: sel ? 'true' : 'false', go: function () { self.setState({ pvSec: x[0], pvStep: s.step }); } };
    });

    var jobView = null;
    if (s.job) {
      var doneN = 0;
      var jst = s.job.stages.map(function (g) { if (g.status === 'done') doneN += 1; return { cls: 'is-' + (g.status || 'todo'), label: g.label, detail: g.detail, aria: g.status === 'active' ? 'step' : 'false' }; });
      var st = s.job.state;
      jobView = { title: s.job.kind === 'docx' ? '匯出 Word' : '匯出 PDF', en: s.job.kind === 'docx' ? 'DOCX EXPORT' : 'PDF EXPORT', barCls: st === 'done' ? 'done' : '', stages: jst,
        pct: st === 'done' ? 100 : Math.round(doneN / jst.length * 100), statusText: st === 'done' ? '完成' : st === 'error' ? '失敗' : '進行中…',
        statusColor: st === 'done' ? 'var(--ok)' : st === 'error' ? 'var(--late)' : 'var(--ink)', thumbs: s.job.thumbs, hasThumbs: s.job.thumbs.length > 0 };
    }
    var dr = s.draft && s.draft.data && s.draft.data.f;
    var weekday = RL.rocDate(f.date, true);

    return {
      introCls: s.intro ? 'intro' : '', f: f, on: on, step: step, steps: steps, doneCount: steps.filter(function (x) { return x.done; }).length,
      isS0: step === 0, isS1: step === 1, isS2: step === 2, isS3: step === 3, isS4: step === 4, isS5: step === 5, isS6: step === 6, isS7: step === 7,
      inStep: step > 0, notLast: step > 0 && step < 7, stepTitle: step > 0 ? labels[step - 1] : '', stepHint: step > 0 ? hints[step - 1] : '', nextLabel: step > 0 && step < 7 ? labels[step] : '',
      stepEn: step > 0 ? en[step - 1] : 'START', stepNum: '0' + step, heroPill: step > 0 ? 'STEP 0' + step : 'START', heroPillZh: step > 0 ? labels[step - 1] : '開始',
      prev: function () { self.setState({ step: Math.max(0, step - 1) }); }, next: function () { self.setState({ step: Math.min(7, step + 1) }); },
      goStart: function () { self.setState({ step: 0 }); },
      startNew: function () { self._dirty = true; self.setState(Object.assign(self.blank(), { step: 1, dlStatus: s.dlStatus, libsOk: s.libsOk, draft: s.draft })); },
      loadSample: function () { self._dirty = false; self.setState(Object.assign(self.sample(), { dlStatus: s.dlStatus, libsOk: s.libsOk, draft: s.draft })); self.say('已載入範例（115-1 師生座談會），照片請自己放'); },
      hasDraft: !!dr, draftName: dr ? (dr.name || '未命名活動') : '', draftTime: s.draft ? new Date(s.draft.t).toLocaleString('zh-TW', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '',
      restoreDraft: function () { self.restoreDraft(); },
      onImport: function (e) { var input = e.target, file = input.files && input.files[0]; self.importDocx(file); try { input.value = ''; } catch (er) { /* 允許再次選同一個檔 */ } },
      // 1
      weekday: weekday ? weekday : '選了日期會自動加上星期幾', timeLine: RL.timeZh(f) || '○○年○月○日○○時○○分至○○時○○分',
      coverV: cropView(s.cover, 'cover'), coverBusy: s.imgBusy === 'cover', pickCover: function (e) { self.pickFiles(e, 'cover'); }, clearCover: function () { self.set({ cover: null }); },
      coverLabel: s.imgBusy === 'cover' ? '處理中…' : s.cover ? '換一張' : '選擇封面照片',
      // 2
      P: P, fmtTags: [fmtTag('print', '印刷品'), fmtTag('digital', '電子檔'), fmtTag('other', '其他')], fmOther: !!fm.other, fmOtherText: fm.otherText || '',
      onFmOther: function (e) { self.setFmt('otherText', e.target.value); },
      outLen: outLen, outCls: outLen >= 200 ? 'ok' : outLen ? 'low' : '', rvLen: rvLen, rvCls: rvLen >= 200 ? 'ok' : rvLen ? 'low' : '',
      reviewRows: this.rows('reviews', ['issue', 'fix']), addReview: function () { self.addRow('reviews', { issue: '', fix: '' }); },
      // 3
      photoRows: photoRows, photoN: s.photos.length, photoPages: Math.max(1, Math.ceil(s.photos.length / 6)), hasPhotos: s.photos.length > 0, noPhotos: !s.photos.length,
      pickPhotos: function (e) { self.pickFiles(e, 'photos'); }, photosBusy: s.imgBusy === 'photos', photosLabel: s.imgBusy === 'photos' ? '處理中…' : '加入照片（可一次選多張）',
      // 4
      signRows: signRows, signN: s.signin.filter(function (r) { return r.name; }).length, signedN: s.signin.filter(function (r) { return r.sign; }).length, hasSignRows: s.signin.length > 0,
      addSign: function () { self.addRow('signin', { sid: '', cls: '', name: '', sign: null }); },
      paste: s.paste, onPaste: function (e) { self.setState({ paste: e.target.value }); }, addPasted: function () { self.addPasted(); },
      spRows: spRows, hasSp: spRows.length > 0, pickSp: function (e) { self.pickFiles(e, 'signPhotos'); }, spLabel: s.imgBusy === 'signPhotos' ? '處理中…' : '上傳簽到單照片',
      // 5
      fbRows: fbRows, fbLen: this.fbLen(), addFb: function () { self.addRow('feedback', { role: '參與同學', text: '' }); },
      // 6
      budRows: budRows, bs: { budget: RL.money(bs.budget), actual: RL.money(bs.actual), diff: RL.signed(bs.diff), sub: RL.money(bs.sub), self: RL.money(bs.self), others: bs.others.map(function (g) { return '・' + g.name + ' ' + RL.money(g.total) + ' 元'; }).join('') },
      addBud: function () { self.addRow('budget', { item: '', budget: '', actual: '', source: '學輔支應', note: '' }); },
      copyBudget: function () { self.set({ budget: s.budget.map(function (r) { return Object.assign({}, r, { actual: r.actual === '' ? r.budget : r.actual }); }) }); self.say('沒填的實際金額已照預算帶入，有差異的再改'); },
      // 7
      issues: issues, hasIssues: issues.length > 0, noIssues: !issues.length, issueN: issues.length, warns: warns.map(function (w) { return { text: w }; }), hasWarns: warns.length > 0,
      fileName: fileName,
      exportWord: function () { self.doExport('docx', fileName, issues.length); }, exportPdf: function () { self.doExport('pdf', fileName, issues.length); },
      busyAny: !!s.busy, hasJob: !!jobView, job: jobView || { title: '', stages: [], pct: 0, statusText: '', thumbs: [], hasThumbs: false },
      wordLabel: s.busy === 'docx' ? '產生 Word 中…' : '下載 Word（.docx）', pdfLabel: s.busy === 'pdf' ? '排版 PDF 中…' : '下載 PDF',
      hasDl: !!s.dl, dl: s.dl || { name: '', size: '' }, redownload: function () { var l = self._last; if (l && !s.busy) self.deliver(l.blob, l.name, l.size).then(function (m) { self.say(m); }); },
      sysLine: (s.libsOk ? '匯出元件：已就緒' : '匯出元件：載入中…') + '　·　' + (s.dlStatus === 'app' ? '下載：存到手機的「下載/企劃書」' : '下載：瀏覽器直接下載'), sysDot: s.libsOk ? 'ok-dot' : 'todo-dot',
      // 預覽
      pvTabs: pvTabs, zoomCls: s.zoom ? 'is-zoom' : '', zoomBtn: s.zoom ? '關閉放大' : '放大檢視', toggleZoom: function () { self.setState({ zoom: !s.zoom }); setTimeout(function () { self.fitPreview(); }, 30); },
      hasToast: !!s.toast, toast: s.toast
    };
  }
}

function str(x) { return x == null ? '' : String(x); }
function arr(a, fb) { return Array.isArray(a) && a.length ? a.map(function (r) { var o = {}; Object.keys(r || {}).forEach(function (k) { o[k] = r[k] == null ? '' : r[k]; }); return o; }) : fb; }
function okImg(x) {
  if (!x || typeof x.src !== 'string' || !/^data:image\/(png|jpeg);base64,/.test(x.src)) return null;
  return { src: x.src, w: Number(x.w) || 1, h: Number(x.h) || 1, name: str(x.name), s: Number(x.s) || 1, cx: x.cx == null ? 0.5 : Number(x.cx), cy: x.cy == null ? 0.5 : Number(x.cy), cap: str(x.cap) };
}

// ---- 草稿：存在這台裝置的 IndexedDB（照片也一起），重開頁面可以接著做 ----
var Draft = (function () {
  function db() {
    return new Promise(function (resolve, reject) {
      if (!window.indexedDB) return reject(new Error('no idb'));
      var r = indexedDB.open('noah-report', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { resolve(r.result); };
      r.onerror = function () { reject(r.error); };
    });
  }
  return {
    save: function (data) {
      return db().then(function (d) { return new Promise(function (res) { var tx = d.transaction('kv', 'readwrite'); tx.objectStore('kv').put({ t: Date.now(), data: data }, 'draft'); tx.oncomplete = res; tx.onerror = res; }); }).catch(function () {});
    },
    load: function () {
      return db().then(function (d) { return new Promise(function (res) { var q = d.transaction('kv').objectStore('kv').get('draft'); q.onsuccess = function () { res(q.result || null); }; q.onerror = function () { res(null); }; }); }).catch(function () { return null; });
    }
  };
})();

// ---- 簽名板：蓋在整個畫面上（不放進 DC 管理的節點），樣式全部 inline ----
var SignPad = {
  open: function (title, done, cancel) {
    var wrap = document.createElement('div');
    wrap.style.cssText = 'position:fixed;inset:0;z-index:80;display:flex;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.45);padding:12px';
    wrap.innerHTML = '<div style="width:100%;max-width:640px;background:var(--blk);color:var(--ink);border-radius:22px;padding:18px 18px calc(16px + env(safe-area-inset-bottom));box-shadow:0 10px 40px rgba(0,0,0,.3);display:flex;flex-direction:column;gap:12px;margin-bottom:max(0px,calc(50vh - 220px))">' +
      '<div style="display:flex;justify-content:space-between;align-items:baseline;gap:10px"><b style="font-size:18px;letter-spacing:.06em"></b><span style="font:10.5px Jost,sans-serif;letter-spacing:.22em;color:var(--muted)">SIGNATURE</span></div>' +
      '<canvas style="width:100%;aspect-ratio:5/2;background:#fff;border-radius:14px;touch-action:none;cursor:crosshair;outline:1.5px dashed var(--hair)"></canvas>' +
      '<div style="font-size:12.5px;color:var(--muted)">用手指或滑鼠在白色框裡簽名</div>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;flex-wrap:wrap"><button type="button" class="btn ghost" data-a="clear">清除</button><button type="button" class="btn" data-a="cancel">取消</button><button type="button" class="btn primary" data-a="ok">完成</button></div></div>';
    wrap.querySelector('b').textContent = title;
    document.body.appendChild(wrap);
    var cv = wrap.querySelector('canvas'), cx, drawn = false, last = null;
    function size() {
      var r = cv.getBoundingClientRect(), k = window.devicePixelRatio || 1;
      cv.width = Math.round(r.width * k); cv.height = Math.round(r.height * k);
      cx = cv.getContext('2d'); cx.scale(k, k);
      cx.lineCap = 'round'; cx.lineJoin = 'round'; cx.strokeStyle = '#10223a'; cx.lineWidth = 2.6;
    }
    size();
    function pos(e) { var r = cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    cv.addEventListener('pointerdown', function (e) { e.preventDefault(); cv.setPointerCapture(e.pointerId); last = pos(e); cx.beginPath(); cx.arc(last.x, last.y, 1.2, 0, Math.PI * 2); cx.fillStyle = '#10223a'; cx.fill(); drawn = true; });
    cv.addEventListener('pointermove', function (e) { if (!last) return; var p = pos(e); cx.beginPath(); cx.moveTo(last.x, last.y); cx.lineTo(p.x, p.y); cx.stroke(); last = p; });
    var up = function () { last = null; };
    cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    function close() { wrap.remove(); }
    function trim() {
      var w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (var y = 0; y < h; y += 1) for (var x = 0; x < w; x += 1) if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return null;
      var pad = 8; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(w - 1, x1 + pad); y1 = Math.min(h - 1, y1 + pad);
      var k = Math.min(1, 480 / (x1 - x0 + 1)), o = document.createElement('canvas');
      o.width = Math.max(1, Math.round((x1 - x0 + 1) * k)); o.height = Math.max(1, Math.round((y1 - y0 + 1) * k));
      o.getContext('2d').drawImage(cv, x0, y0, x1 - x0 + 1, y1 - y0 + 1, 0, 0, o.width, o.height);
      return o.toDataURL('image/png');
    }
    wrap.addEventListener('click', function (e) {
      var a = e.target.getAttribute && e.target.getAttribute('data-a');
      if (e.target === wrap || a === 'cancel') { close(); cancel && cancel(); }
      else if (a === 'clear') { cx.clearRect(0, 0, cv.width, cv.height); drawn = false; }
      else if (a === 'ok') { var png = drawn ? trim() : null; close(); done(png); }
    });
    return { close: function () { close(); cancel && cancel(); } };
  }
};

window.addEventListener('DOMContentLoaded', function () {
  window.__app = mountDC(Report, document.getElementById('dc-tpl'), document.getElementById('dc-root'), {});
});
