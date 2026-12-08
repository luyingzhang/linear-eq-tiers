(function () {
  'use strict';

  var M = '−'; // 數學減號
  var KEY = 'ninja-eq-practice-v1';
  var LEVEL_NAMES = ['A 級', 'B 級', 'C 級'];

  /* ---------- 分數 ---------- */
  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function F(n, d) {
    if (d === undefined) d = 1;
    if (d === 0) return null;
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    return { n: n / g, d: d / g };
  }
  function eqF(a, b) { return !!a && !!b && a.n === b.n && a.d === b.d; }

  /* ---------- 隨機 ---------- */
  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnz(a, b) { var v; do { v = ri(a, b); } while (v === 0); return v; }
  function coef(a, b, negP) { return ri(a, b) * (Math.random() < (negP === undefined ? 0.25 : negP) ? -1 : 1); }
  function pick(arr) { return arr[ri(0, arr.length - 1)]; }

  /* ---------- 排版 (HTML 字串) ---------- */
  function frac(n, d) { return '<span class="frac"><span class="n">' + n + '</span><span class="d">' + d + '</span></span>'; }
  function fracHtml(N, D) {
    if (D < 0) { N = -N; D = -D; }
    var s = N < 0 ? M : '';
    return s + (D === 1 ? String(Math.abs(N)) : frac(Math.abs(N), D));
  }
  function fHtml(f) { return fracHtml(f.n, f.d); }
  function toText(h) {
    return h.replace(/<span class="frac"><span class="n">(.*?)<\/span><span class="d">(.*?)<\/span><\/span>/g, '($1)/($2)')
      .replace(/<[^>]+>/g, '');
  }
  function sgnNum(n) { return n < 0 ? M + Math.abs(n) : String(n); }
  function xt(a) { if (a === 1) return 'x'; if (a === -1) return M + 'x'; return sgnNum(a) + 'x'; }
  function cat(first, b) { if (b === 0) return first; return first + ' ' + (b < 0 ? M : '+') + ' ' + Math.abs(b); }
  function lin(a, b) { if (a === 0) return sgnNum(b); return cat(xt(a), b); }
  function addX(str, c) {
    if (c === 0) return str;
    return str + ' ' + (c < 0 ? M : '+') + ' ' + (Math.abs(c) === 1 ? '' : Math.abs(c)) + 'x';
  }
  function paren(a, b) {
    var lead = a === 1 ? '' : (a === -1 ? M : sgnNum(a));
    return lead + '(x ' + (b < 0 ? M : '+') + ' ' + Math.abs(b) + ')';
  }
  function sgnTerm(n) { return (n < 0 ? M : '+') + Math.abs(n); }

  /* ---------- 題目產生 ---------- */
  function coreSteps(p, q, r, s) {
    var steps = [];
    var D = p - r, N = s - q;
    if (r === 0) {
      steps.push({ h: xt(p) + ' = ' + cat(sgnNum(s), -q),
        note: '把常數項 ' + sgnTerm(q) + ' 移到等號右邊，<strong>移項要變號</strong>，變成 ' + sgnTerm(-q) + '。' });
      steps.push({ h: xt(p) + ' = ' + sgnNum(N), note: '計算右邊。' });
    } else {
      steps.push({ h: addX(xt(p), -r) + ' = ' + cat(sgnNum(s), -q),
        note: '含 x 的項移到左邊、常數移到右邊，<strong>每一項移項都要變號</strong>：' + sgnTerm(r) + 'x 變 ' + sgnTerm(-r) + 'x' + (q !== 0 ? '，' + sgnTerm(q) + ' 變 ' + sgnTerm(-q) : '') + '。' });
      steps.push({ h: xt(D) + ' = ' + sgnNum(N), note: '合併同類項：x 的係數 ' + sgnNum(p) + ' ' + (r < 0 ? '+' : M) + ' ' + Math.abs(r) + ' = ' + sgnNum(D) + '，右邊 ' + sgnNum(s) + ' ' + (q < 0 ? '+' : M) + ' ' + Math.abs(q) + ' = ' + sgnNum(N) + '。' });
    }
    if (D !== 1) {
      steps.push({ h: 'x = ' + fracHtml(N, D), note: '兩邊同除以 x 的係數 ' + sgnNum(D) + (D < 0 ? '（除以負數，結果的正負號會改變）' : '') + '。' });
      var f = F(N, D);
      if (fracHtml(N, D) !== fHtml(f)) steps.push({ h: 'x = ' + fHtml(f), note: '約分／化簡，得到答案。' });
    }
    return steps;
  }

  function coreWrongs(p, q, r, s) {
    var w = [];
    function add(n, d, msg) { var f = F(n, d); if (f) w.push({ v: f, msg: msg }); }
    var D = p - r, N = s - q;
    add(s + q, D, '<strong>移項忘記變號</strong>：常數項 ' + sgnTerm(q) + ' 移到右邊時要變成 ' + sgnTerm(-q) + '。');
    if (r !== 0) {
      add(N, p + r, '<strong>移項忘記變號</strong>：' + sgnTerm(r) + 'x 移到左邊時要變成 ' + sgnTerm(-r) + 'x，合併時係數是 ' + sgnNum(p) + ' ' + (r < 0 ? '+' : M) + ' ' + Math.abs(r) + '。');
      add(s + q, p + r, '兩個項<strong>移項都忘記變號</strong>。');
      add(N, p, '<strong>合併同類項漏了一邊的 x 項</strong>：x 的係數要把兩邊的 x 都算進去。');
      add(s, D, '<strong>左邊的常數項沒有移項</strong>，漏掉了 ' + sgnNum(q) + '。');
    } else {
      add(N * p, 1, '<strong>係數除錯</strong>：x 的係數 ' + sgnNum(p) + ' 是「乘」在 x 上，要兩邊<strong>除以</strong> ' + sgnNum(p) + '，不是乘。');
      add(s * p - q, p, '<strong>除係數時只除了其中一項</strong>：兩邊整個式子都要除以 ' + sgnNum(p) + '。');
      add(s, p, '<strong>常數項 ' + sgnNum(q) + ' 沒有處理</strong>就直接除以係數。');
    }
    add(-N, D, '<strong>正負號弄反</strong>：檢查移項後兩邊的正負號，或除以負數時的符號。');
    if (N !== 0) add(D, N, '<strong>係數與常數放反</strong>：x = 常數 ÷ 係數，不是係數 ÷ 常數。');
    return w;
  }

  function mkProblem(level, lhs, rhs, steps, ans, wrongs) {
    var h = lhs + ' = ' + rhs;
    return { level: level, h: h, text: toText(h), steps: steps, ans: ans, wrongs: wrongs };
  }

  function genA() {
    var a = coef(2, 9), x = rnz(-9, 9), b = rnz(-15, 15), c = a * x + b;
    return mkProblem(0, lin(a, b), sgnNum(c), coreSteps(a, b, 0, c), F(x), coreWrongs(a, b, 0, c));
  }

  function genB() {
    var p, r, x, q, s;
    do { p = coef(2, 9); r = coef(1, 8); } while (p === r);
    x = rnz(-8, 8); q = rnz(-12, 12); s = (p - r) * x + q;
    return mkProblem(1, lin(p, q), lin(r, s), coreSteps(p, q, r, s), F(x), coreWrongs(p, q, r, s));
  }

  function genC1() { // a(x+b)+d = cx+e
    var a, c, b, d, x, e;
    do { a = coef(2, 6, 0.2); c = coef(1, 5, 0.3); } while (a === c);
    b = rnz(-6, 6); d = ri(-8, 8); x = rnz(-8, 8);
    e = a * (x + b) + d - c * x;
    var q = a * b + d;
    var lhs = paren(a, b) + (d !== 0 ? ' ' + (d < 0 ? M : '+') + ' ' + Math.abs(d) : '');
    var steps = [{ h: lin(a, q) + ' = ' + lin(c, e),
      note: '先用<strong>分配律</strong>展開括號：' + sgnNum(a) + ' 要乘到括號內<strong>每一項</strong>，' + sgnNum(a) + '×x = ' + xt(a) + '，' + sgnNum(a) + '×' + sgnNum(b) + ' = ' + sgnNum(a * b) + (d !== 0 ? '，再與 ' + sgnNum(d) + ' 合併成 ' + sgnNum(q) : '') + '。' }];
    steps = steps.concat(coreSteps(a, q, c, e));
    var wr = [];
    var f = F(e - (b + d), a - c);
    if (f) wr.push({ v: f, msg: '<strong>括號展開漏乘</strong>：' + sgnNum(a) + ' 只乘到 x，忘了也要乘括號裡的 ' + sgnNum(b) + '。' });
    wr = wr.concat(coreWrongs(a, q, c, e));
    return mkProblem(2, lhs, lin(c, e), steps, F(x), wr);
  }

  function genC2() { // x/m + b = c
    var m = ri(2, 6), k = rnz(-6, 6), x = m * k, b = rnz(-8, 8), c = k + b;
    var lhs = frac('x', m) + (b < 0 ? ' ' + M : ' +') + ' ' + Math.abs(b);
    var steps = [{ h: cat('x', m * b) + ' = ' + sgnNum(m * c),
      note: '兩邊同乘 ' + m + ' 去分母，<strong>每一項都要乘</strong>（包含常數 ' + sgnNum(b) + ' 與右邊的 ' + sgnNum(c) + '）。' }];
    steps = steps.concat(coreSteps(1, m * b, 0, m * c));
    var wr = [];
    function add(n, d, msg) { var f = F(n, d); if (f) wr.push({ v: f, msg: msg }); }
    add(m * c - b, 1, '<strong>去分母時常數漏乘</strong>：兩邊同乘 ' + m + ' 時，' + sgnNum(b) + ' 也要變成 ' + sgnNum(m * b) + '。');
    add(c - b, 1, '<strong>忘了乘回分母</strong>：x 被除以 ' + m + '，要把 ' + sgnNum(c - b) + ' 乘以 ' + m + ' 才是 x。');
    add(m * (c + b), 1, '<strong>移項忘記變號</strong>：+ ' + sgnNum(b) + ' 移到右邊要變號。');
    wr = wr.concat(coreWrongs(1, m * b, 0, m * c));
    return mkProblem(2, lhs, sgnNum(c), steps, F(x), wr);
  }

  function genC3() { // 答案為簡單分數
    var p, q, r, s, D, N, tries = 0;
    var withR = Math.random() < 0.5;
    do {
      tries++;
      if (withR) { p = coef(2, 9, 0.2); r = coef(1, 8, 0.2); } else { p = coef(2, 7, 0.2); r = 0; }
      D = p - r;
      q = rnz(-9, 9); N = rnz(-14, 14);
    } while ((Math.abs(D) < 2 || Math.abs(D) > 5 || N % D === 0) && tries < 200);
    if (Math.abs(D) < 2 || N % D === 0) { return genB(); }
    s = N + q;
    var rhs = r === 0 ? sgnNum(s) : lin(r, s);
    var p3 = mkProblem(2, lin(p, q), rhs, coreSteps(p, q, r, s), F(N, D), coreWrongs(p, q, r, s));
    return p3;
  }

  function genC() { return pick([genC1, genC2, genC3, genC1])(); }
  function gen(level) { return [genA, genB, genC][level](); }

  /* ---------- 作答解析 ---------- */
  function parseAns(str) {
    var s = String(str).trim()
      .replace(/[－−–—]/g, '-')
      .replace(/[／÷]/g, '/')
      .replace(/＋/g, '+')
      .replace(/．/g, '.')
      .replace(/[０-９]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); });
    if (!s) return { err: '請先輸入答案。' };
    if (/^(x\s*=\s*)?[-+]?\d+\s+\d+\/\d+$/i.test(s)) return { err: '請不要用帶分數，改寫成假分數（例如 7/2）或小數。' };
    s = s.replace(/\s+/g, '').replace(/^x=/i, '');
    var m;
    if (/^[-+]?\d+$/.test(s)) return { v: F(parseInt(s, 10), 1) };
    m = s.match(/^([-+]?\d+)\/([-+]?\d+)$/);
    if (m) {
      var d = parseInt(m[2], 10);
      if (d === 0) return { err: '分母不能是 0。' };
      return { v: F(parseInt(m[1], 10), d) };
    }
    m = s.match(/^([-+]?)(\d*)\.(\d+)$/);
    if (m && m[3].length <= 4) {
      var n = parseInt((m[2] || '0') + m[3], 10);
      return { v: F((m[1] === '-' ? -1 : 1) * n, Math.pow(10, m[3].length)) };
    }
    return { err: '看不懂這個答案。請輸入整數或分數，例如 3、-2、3/2。' };
  }

  /* ---------- 狀態 ---------- */
  var state = defaultState();
  function defaultState() { return { level: 0, auto: true, sc: 0, sw: 0, total: 0, correct: 0, font: 1 }; }
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) { var o = JSON.parse(raw); var d = defaultState(); for (var k in d) { if (typeof o[k] === typeof d[k]) d[k] = o[k]; } state = d; }
    } catch (e) { state = defaultState(); }
    if ([0, 1, 2].indexOf(state.level) < 0) state.level = 0;
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* 忽略 */ } }

  /* ---------- DOM ---------- */
  function $(id) { return document.getElementById(id); }
  var cur = null, counted = false, shown = 0;

  function applyFont() { document.documentElement.style.setProperty('--fs', String(state.font)); }

  function renderStatus() {
    $('level').value = String(state.level);
    $('auto').checked = state.auto;
    $('badge').textContent = LEVEL_NAMES[state.level];
    $('streak').textContent = '連對 ' + state.sc + '/3 ・ 連錯 ' + state.sw + '/2';
    $('stat').textContent = '本機統計：答對 ' + state.correct + ' / 作答 ' + state.total;
  }

  function newProblem() {
    cur = gen(state.level);
    counted = false; shown = 0;
    $('eq').innerHTML = cur.h;
    $('eq').setAttribute('aria-label', cur.text);
    $('ans').value = '';
    $('feedback').innerHTML = '';
    $('steps').innerHTML = '';
    renderStepBtn();
    renderStatus();
    $('ans').focus();
  }

  function renderStepBtn() {
    var b = $('btn-step');
    var n = cur.steps.length;
    b.textContent = shown >= n ? '已顯示全部步驟' : '看下一步（' + shown + '/' + n + '）';
    b.disabled = shown >= n;
  }

  function showStep() {
    if (shown >= cur.steps.length) return;
    var st = cur.steps[shown++];
    var li = document.createElement('li');
    li.innerHTML = '<div class="sn">' + st.note + '</div><div class="sh" aria-label="' + toText(st.h).replace(/"/g, '') + '">' + st.h + '</div>';
    $('steps').appendChild(li);
    renderStepBtn();
    li.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  }

  function msg(cls, html) { return '<div class="msg ' + cls + '">' + html + '</div>'; }

  function record(ok) {
    var note = '';
    state.total++;
    if (ok) {
      state.correct++; state.sc++; state.sw = 0;
      if (state.sc >= 3) {
        state.sc = 0;
        if (state.auto) {
          if (state.level < 2) { state.level++; note = '🎉 連續答對 3 題，升級到 ' + LEVEL_NAMES[state.level] + '！'; }
          else note = '🎉 連續答對 3 題，你已經在最高級 C 級，繼續保持！';
        }
      }
    } else {
      state.sw++; state.sc = 0;
      if (state.sw >= 2) {
        state.sw = 0;
        if (state.auto) {
          if (state.level > 0) { state.level--; note = '連續答錯 2 題，調整到 ' + LEVEL_NAMES[state.level] + '，先把基本功練穩。'; }
          else note = '連續答錯 2 題，建議先按「看下一步」逐步對照解法再練習。';
        }
      }
    }
    save();
    return note;
  }

  function check() {
    var r = parseAns($('ans').value);
    if (r.err) { $('feedback').innerHTML = msg('bad', r.err); return; }
    var ok = eqF(r.v, cur.ans);
    var note = '';
    if (!counted) { counted = true; note = record(ok); renderStatus(); }
    var html;
    if (ok) {
      html = msg('ok', '✅ 答對了！x = ' + fHtml(cur.ans)) + (note ? msg('info', note) : '');
      $('btn-next').focus();
    } else {
      var hint = '再檢查一下：① 移項有沒有變號？② 同類項有沒有合併正確？③ 最後有沒有除以 x 的係數？';
      for (var i = 0; i < cur.wrongs.length; i++) {
        if (eqF(cur.wrongs[i].v, r.v)) { hint = '你可能在這裡出錯：' + cur.wrongs[i].msg; break; }
      }
      html = msg('bad', '❌ 還不對。' + hint + '<br>可以按「看下一步」逐步檢查。') + (note ? msg('info', note) : '');
    }
    $('feedback').innerHTML = html;
  }

  function insertAt(ch) {
    var inp = $('ans'), s = inp.selectionStart, e = inp.selectionEnd;
    if (s === null || s === undefined) { inp.value += ch; } else {
      inp.value = inp.value.slice(0, s) + ch + inp.value.slice(e);
      inp.setSelectionRange(s + 1, s + 1);
    }
    inp.focus();
  }

  /* ---------- 學習單 ---------- */
  function buildSheet() {
    var mode = $('sheet-level').value;
    var levels = [];
    var i;
    if (mode === 'mix') levels = [0, 0, 0, 1, 1, 1, 2, 2, 2, 2];
    else for (i = 0; i < 10; i++) levels.push(parseInt(mode, 10));
    var probs = [], seen = {};
    levels.forEach(function (lv) {
      var p, t = 0;
      do { p = gen(lv); t++; } while (seen[p.text] && t < 30);
      seen[p.text] = true; probs.push(p);
    });
    var withSteps = $('sheet-steps').checked;
    var h = '<h2>七年級　一元一次方程式練習單</h2>' +
      '<div class="meta"><span>班級：＿＿＿＿＿</span><span>座號：＿＿＿</span><span>姓名：＿＿＿＿＿＿＿＿</span></div>' +
      '<p>請解出 x（答案寫成整數或最簡分數），並在空白處寫出計算過程。</p><ol>';
    probs.forEach(function (p, k) {
      h += '<li><span class="no">' + (k + 1) + '.</span><span class="peq">' + p.h + '</span><div class="line">x = ＿＿＿＿＿＿＿＿</div></li>';
    });
    h += '</ol><div class="pg2"><h2>解答</h2><ol class="answers">';
    probs.forEach(function (p, k) {
      h += '<li><span class="no">' + (k + 1) + '.</span><span class="peq">' + p.h + '　→　<strong>x = ' + fHtml(p.ans) + '</strong></span>';
      if (withSteps) {
        h += '<div class="st">' + p.steps.map(function (s) { return s.h; }).join('　⇒　') + '</div>';
      }
      h += '</li>';
    });
    h += '</ol></div>';
    var paper = $('sheet-paper');
    paper.innerHTML = h;
    paper.hidden = false;
  }

  /* ---------- 視圖切換 ---------- */
  function showView(v) {
    var isSheet = v === 'sheet';
    $('view-practice').hidden = isSheet;
    $('view-sheet').hidden = !isSheet;
    $('sheet-paper').hidden = !isSheet;
    $('nav-practice').setAttribute('aria-pressed', String(!isSheet));
    $('nav-sheet').setAttribute('aria-pressed', String(isSheet));
    $('help').hidden = isSheet;
    if (isSheet) buildSheet(); else $('ans').focus();
  }

  /* ---------- 投影模式 ---------- */
  var P = { prob: null, level: 0, total: 60, remain: 60, running: false, endAt: 0, timer: null, pfs: 1, showAns: false };

  function fmtTime(sec) {
    sec = Math.max(0, Math.ceil(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }
  function projRenderTimer() {
    var t = $('proj-timer');
    t.textContent = P.remain <= 0 ? '時間到！' : fmtTime(P.remain);
    t.className = 'proj-timer' + (P.remain <= 0 ? ' done' : (P.remain <= 10 ? ' warn' : ''));
  }
  function projStop() { if (P.timer) { clearInterval(P.timer); P.timer = null; } P.running = false; $('proj-start').textContent = P.remain < P.total && P.remain > 0 ? '繼續' : '開始'; }
  function projTick() {
    P.remain = (P.endAt - Date.now()) / 1000;
    if (P.remain <= 0) { P.remain = 0; projStop(); $('proj-start').textContent = '開始'; }
    projRenderTimer();
  }
  function projToggle() {
    if (P.running) { projStop(); projRenderTimer(); return; }
    if (P.remain <= 0) P.remain = P.total;
    P.endAt = Date.now() + P.remain * 1000;
    P.running = true;
    $('proj-start').textContent = '暫停';
    P.timer = setInterval(projTick, 200);
    projTick();
  }
  function projReset() {
    projStop();
    P.total = parseInt($('proj-secs').value, 10); P.remain = P.total;
    $('proj-start').textContent = '開始';
    projRenderTimer();
  }
  function projNext() {
    P.prob = gen(P.level); P.showAns = false;
    $('proj-eq').innerHTML = P.prob.h;
    $('proj-eq').setAttribute('aria-label', P.prob.text);
    $('proj-ans').innerHTML = '';
    $('proj-badge').textContent = LEVEL_NAMES[P.level];
    $('proj-show').textContent = '顯示答案 (A)';
    projReset();
  }
  function projShowAns() {
    P.showAns = !P.showAns;
    $('proj-ans').innerHTML = P.showAns ? 'x = ' + fHtml(P.prob.ans) : '';
    $('proj-show').textContent = P.showAns ? '隱藏答案 (A)' : '顯示答案 (A)';
  }
  var lastFocus = null;
  function projOpen() {
    lastFocus = document.activeElement;
    $('proj').hidden = false;
    document.body.style.overflow = 'hidden';
    P.level = state.level; $('proj-level').value = String(P.level);
    projNext();
    $('proj-start').focus();
  }
  function projClose() {
    projStop();
    $('proj').hidden = true;
    document.body.style.overflow = '';
    if (document.fullscreenElement && document.exitFullscreen) document.exitFullscreen();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function projScale(d) {
    P.pfs = Math.min(1.8, Math.max(0.5, P.pfs + d));
    $('proj').style.setProperty('--pfs', String(P.pfs));
  }

  /* ---------- 初始化 ---------- */
  function init() {
    load(); applyFont();

    $('level').addEventListener('change', function () {
      state.level = parseInt(this.value, 10); state.sc = 0; state.sw = 0; save(); newProblem();
    });
    $('auto').addEventListener('change', function () { state.auto = this.checked; save(); });
    $('ans-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (counted && eqF((parseAns($('ans').value) || {}).v, cur.ans)) { newProblem(); return; }
      check();
    });
    $('btn-step').addEventListener('click', showStep);
    $('btn-next').addEventListener('click', newProblem);
    Array.prototype.forEach.call(document.querySelectorAll('.ins'), function (b) {
      b.addEventListener('click', function () { insertAt(b.getAttribute('data-ins')); });
    });

    $('nav-practice').addEventListener('click', function () { showView('practice'); });
    $('nav-sheet').addEventListener('click', function () { showView('sheet'); });
    $('nav-proj').addEventListener('click', projOpen);
    $('font-up').addEventListener('click', function () { state.font = Math.min(1.5, Math.round((state.font + 0.1) * 10) / 10); applyFont(); save(); });
    $('font-down').addEventListener('click', function () { state.font = Math.max(0.9, Math.round((state.font - 0.1) * 10) / 10); applyFont(); save(); });
    $('btn-clear').addEventListener('click', function () {
      if (window.confirm('確定要清除本機儲存的進度與設定嗎？')) {
        try { localStorage.removeItem(KEY); } catch (e) { /* 忽略 */ }
        state = defaultState(); applyFont(); newProblem();
        $('feedback').innerHTML = msg('info', '已清除本機資料。');
      }
    });

    $('sheet-gen').addEventListener('click', buildSheet);
    $('sheet-level').addEventListener('change', buildSheet);
    $('sheet-steps').addEventListener('change', buildSheet);
    $('sheet-print').addEventListener('click', function () { window.print(); });

    $('proj-level').addEventListener('change', function () { P.level = parseInt(this.value, 10); projNext(); });
    $('proj-secs').addEventListener('change', projReset);
    $('proj-start').addEventListener('click', projToggle);
    $('proj-reset').addEventListener('click', projReset);
    $('proj-next').addEventListener('click', projNext);
    $('proj-show').addEventListener('click', projShowAns);
    $('proj-exit').addEventListener('click', projClose);
    $('proj-sm').addEventListener('click', function () { projScale(-0.1); });
    $('proj-lg').addEventListener('click', function () { projScale(0.1); });
    $('proj-fs').addEventListener('click', function () {
      var el = $('proj');
      if (document.fullscreenElement) { document.exitFullscreen(); }
      else if (el.requestFullscreen) { el.requestFullscreen().catch(function () { /* 忽略 */ }); }
    });
    document.addEventListener('keydown', function (e) {
      if ($('proj').hidden) return;
      var tag = (e.target && e.target.tagName) || '';
      if (e.key === 'Escape') { projClose(); return; }
      if (tag === 'SELECT') return;
      if (e.key === 'n' || e.key === 'N') { projNext(); }
      else if (e.key === 'a' || e.key === 'A') { projShowAns(); }
      else if (e.key === ' ' && tag !== 'BUTTON') { e.preventDefault(); projToggle(); }
    });

    newProblem();
    if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
      navigator.serviceWorker.register('sw.js').catch(function () { /* 離線快取失敗不影響使用 */ });
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
