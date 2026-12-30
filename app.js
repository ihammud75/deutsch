/* the German book: a real voice for every word, and an answer for every why. English and Arabic */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = $('#page'), sheet = $('#sheet'), veil = $('#veil'), bar = $('#bar');
let D = null, T = {};

/* ---------- what stays on this phone ---------- */
const KEY = 'deutsch.v1';
let me = { last: '0.1', done: {}, mk: {}, th: 'auto', lang: 'en', ev: 0, echo: 1, slow: 0, off: {}, tr: {}, pf: 0, sp: 0 };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { /* storage is full or closed */ } };

/* ---------- English or Arabic ---------- */
let EN = me.lang !== 'ar';
const L = (en, ar) => EN ? en : ar;
const as = (en, f) => { const o = EN; EN = en; try { return f(); } finally { EN = o; } };   // one piece in the other language
const isAr = s => /[\u0600-\u06ff]/.test(s);
function langNow() { const r = document.documentElement; r.lang = EN ? 'en' : 'ar'; r.dir = EN ? 'ltr' : 'rtl'; document.title = L('My German book', 'كتابي الألماني'); sheet.setAttribute('aria-label', L('Explanation', 'شرح')); $('#tabs').setAttribute('aria-label', L('Sections', 'الأقسام')); }

/* ---------- small pictures ---------- */
const I = {
  play: '<svg viewBox="0 0 24 24"><path class="f go1" d="M8 5.2v13.6c0 .8.9 1.3 1.6.8l9.6-6.8c.6-.4.6-1.2 0-1.6L9.6 4.4C8.900 3.900 8 4.400 8 5.200z"/><rect class="f stop" x="6" y="6" width="12" height="12" rx="1.500"/></svg>',
  mic: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.500 11.500a6.500 6.500 0 0 0 13 0M12 18v3"/></svg>',
  slow: '<svg viewBox="0 0 24 24"><path d="M3 18h15.500a2.500 2.500 0 0 0 2.500-2.500V11M21 11V7M18 11V7"/><circle cx="10.500" cy="12" r="6"/><path d="M10.500 14.500a2.500 2.500 0 1 1 2.500-2.500"/></svg>',
  back: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  x: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  gear: '<svg viewBox="0 0 24 24"><path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>',
  find: '<svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 6.500C10 5 7 4.500 3.500 4.500v14C7 18.500 10 19 12 20.500c2-1.500 5-2 8.500-2v-14C17 4.500 14 5 12 6.500zM12 6.500v14"/></svg>',
  pen: '<svg viewBox="0 0 24 24"><path d="M9 14l-3 3v2.500h4L12 17M9 14l3 3M9 14l8.500-9.500 4 3.500L12 17M3 21h18"/></svg>',
  ask: '<svg viewBox="0 0 24 24"><path d="M4 5h16v11.500h-8L7.500 20v-3.500H4z"/><path d="M10 9.300a2 2 0 1 1 2.800 1.800c-.5.2-.8.5-.8 1"/><circle class="f" cx="12" cy="14" r="1"/></svg>',
  ok: '<svg viewBox="0 0 24 24"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>',
  ear: '<svg viewBox="0 0 24 24"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/></svg>',
  down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
};

/* ---------- text of the book ---------- */
const place = id => { const s = D.byId[id]; return s ? `Part ${s.part}${L(',', '،')} Step ${s.id}` : ''; };
const placeP = id => { const s = D.byId[id]; return s ? L(`${place(id)}, page ${s.p}`, `${place(id)}، صفحة ${s.p}`) : ''; };
const tx = t => typeof t === 'string' ? t : t.map(y => typeof y === 'string' ? y : y[0]).join('');
const plain = a => a.map(x => typeof x === 'string' ? x : Array.isArray(x) ? x[0] : tx(x.t)).join('');
const sty = (t, s) => `<i class="${s}">${esc(t)}</i>`;
const inner = t => typeof t === 'string' ? esc(t) : t.map(y => typeof y === 'string' ? esc(y) : sty(y[0], y[1])).join('');
function nums(s, p) {                                      // figures get their own place, so the highlighter can pass over them
  let h = '', at = 0;
  for (const m of s.matchAll(/\d[\d.,:]*(?: ?€)?/g)) { h += esc(s.slice(at, m.index)) + `<span class="n" data-c="${p + m.index}" data-e="${p + m.index + m[0].length}">${esc(m[0])}</span>`; at = m.index + m[0].length; }
  return h + esc(s.slice(at));
}
const LAT = /-?[A-Za-zÄÖÜäöüß@'’][A-Za-zÄÖÜäöüß0-9'’.,/= -]*[A-Za-zÄÖÜäöüß0-9]-?|-?[A-Za-zÄÖÜäöüß]-?/g;
const lat = s => { let h = '', at = 0; for (const m of s.matchAll(LAT)) { h += esc(s.slice(at, m.index)) + `<bdi dir="ltr"${m[0].length < 16 ? ' class="nw"' : ''}>${esc(m[0])}</bdi>`; at = m.index + m[0].length; } return h + esc(s.slice(at)); };   // Latin letters inside an Arabic line stay in their own order
const bidi = s => EN ? esc(s) : lat(s);
const segA = a => seg(a, EN ? 2 : 1);                       // a line of an explanation
function seg(a, ar) {
  let p = 0, h = '';
  for (const x of a) {
    if (typeof x === 'string') { h += ar === 1 ? lat(x) : ar ? esc(x) : nums(x, p); p += x.length; }
    else if (Array.isArray(x)) { h += x[1] === 'l' ? `<bdi dir="ltr" class="ge">${esc(x[0])}</bdi>` : `<i class="${x[1]}">${nums(x[0], p)}</i>`; p += x[0].length; }
    else if (x.p !== undefined) { h += `<span class="ph" data-p="${x.p}">${esc(x.t)}</span>`; p += tx(x.t).length; }
    else { const t = tx(x.t); h += `<span class="w${me.mk[x.k] ? ' mk' : ''}" data-k="${esc(x.k)}" data-c="${p}" data-e="${p + t.length}">${inner(x.t)}</span>`; p += t.length; }
  }
  return h;
}

/* ---------- sound ---------- */
const AU = { ctx: null, buf: new Map(), src: null, n: 0, btn: null, raf: 0 };
function actx() {
  if (!AU.ctx) AU.ctx = new (window.AudioContext || window.webkitAudioContext)();
  if (AU.ctx.state !== 'running') AU.ctx.resume().catch(() => { });
  return AU.ctx;
}
const url = id => id[0] === 'E' ? 'e/' + id.slice(1) + '.ogg' : ['a/', 'b/', 'c/'][(T[id.slice(0, 9)] || [])[4] || 0] + id + '.ogg';
async function clip(id) {
  if (AU.buf.has(id)) return AU.buf.get(id);
  const r = await fetch(url(id)); if (!r.ok) throw new Error('no sound');
  const b = await actx().decodeAudioData(await r.arrayBuffer());
  AU.buf.set(id, b); if (AU.buf.size > 80) AU.buf.delete(AU.buf.keys().next().value);
  return b;
}
function hush() {
  AU.n++; cancelAnimationFrame(AU.raf);
  if (AU.src) { try { AU.src.onended = null; AU.src.stop(); } catch (e) { /* already over */ } AU.src = null; }
  if (window.speechSynthesis) speechSynthesis.cancel();
  if (AU.btn) { AU.btn.classList.remove('on1'); AU.btn = null; }
  $$('.on').forEach(x => x.classList.remove('on'));
  if (AU.end) { const f = AU.end; AU.end = null; f(false); }
}
/* plays a sound buffer; lights = [[element, from, to]] in ms */
function sing(buf, lights = [], btn = null) {
  hush(); const my = AU.n, c = actx();
  return new Promise(done => {
    AU.end = done; AU.btn = btn; if (btn) btn.classList.add('on1');
    const s = c.createBufferSource(); s.buffer = buf; s.connect(c.destination); AU.src = s;
    const t0 = c.currentTime + .03, lag = (c.outputLatency || c.baseLatency || 0);
    s.onended = () => { if (my === AU.n) { AU.end = null; hush(); done(true); } };
    s.start(t0);
    const left = lights.slice().sort((a, b) => a[1] - b[1]); let cur = [];
    const tick = () => {
      if (my !== AU.n) return;
      const now = (c.currentTime - t0 - lag) * 1000;
      while (left.length && left[0][1] <= now) { const [e, a, b] = left.shift(); e.style.setProperty('--d', Math.max(.05, (b - a) / 1000 * .9) + 's'); e.classList.add('on'); cur.push([e, b]); }
      cur = cur.filter(([e, b]) => { if (now > b + 60 && left.length) { e.classList.remove('on'); return false; } return true; });
      AU.raf = requestAnimationFrame(tick);
    };
    if (lights.length) tick();
  });
}
/* longer without a deeper voice: small overlapping pieces, each laid where it fits the one before best (WSOLA) */
function longer(x, sr, k) {
  const H = Math.round(sr * .012), W = 2 * H, S = Math.round(sr * .01), n = Math.floor(x.length * k), y = new Float32Array(n + W), w = new Float32Array(W); for (let j = 0; j < W; j++) w[j] = .5 - .5 * Math.cos(2 * Math.PI * j / W);
  for (let o = 0, prev = 0; o < n; o += H) {
    let a = Math.round(o / k);
    if (o) {
      const c = prev + H; let best = -1e9, bi = a, lo = Math.max(0, a - S), hi = Math.min(x.length - W, a + S);
      for (let i = lo; i <= hi; i += 3) { let z = 0, e = 1e-6; for (let j = 0; j < W; j += 5) { const u = x[i + j]; z += u * (x[c + j] || 0); e += u * u; } z /= Math.sqrt(e); if (z > best) { best = z; bi = i; } }
      a = bi;
    }
    for (let j = 0; j < W; j++) y[o + j] += (x[a + j] || 0) * (o || j >= H ? w[j] : 1);
    prev = a;
  }
  return y.subarray(0, n);
}
const LONG = 1.3, lvl = slow => Math.min(2, (me.sp || 0) + (slow ? 1 : 0));      // 0 normal, 1 slow, 2 very slow
async function clipAt(id, lv) {
  if (!lv) return clip(id); if (lv < 2) return clip(id + 's'); if (AU.buf.has(id + 'z')) return AU.buf.get(id + 'z');
  const b = await clip(id + 's'), y = longer(b.getChannelData(0), b.sampleRate, LONG), z = actx().createBuffer(1, y.length, b.sampleRate); z.copyToChannel(y, 0); AU.buf.set(id + 'z', z); return z;
}
function phone(text, lv) {                               // the phone's own voice, only when the real one cannot be reached
  return new Promise(done => {
    if (!window.speechSynthesis) return done(false);
    const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = [.9, .6, .45][lv]; u.onend = () => done(true); u.onerror = () => done(false); speechSynthesis.speak(u);
  });
}
/* kind: element with data-c places (sentence) or letters (word) */
async function say(id, slow, text, btn, root) {
  if (btn && AU.btn === btn) { hush(); return false; }
  hush(); const my = AU.n; actx();
  if (btn) { btn.classList.add('on1'); AU.btn = btn; }
  let b; const lv = lvl(slow), f = lv > 1 ? LONG : 1;
  try { b = await clipAt(id, lv); } catch (e) {
    if (my !== AU.n) return false;
    const ok = await phone(text, lv); if (btn) btn.classList.remove('on1');
    if (!ok) toast(navigator.onLine ? L('This sound is not here yet. Try again in a moment.', 'هالصوت لسا ما وصل. جرّب بعد شوي.') : L('You are offline, and this sound is not on your phone yet.', 'ما في نت، وهالصوت لسا مو محفوظ على جوالك.'));
    return ok;
  }
  if (my !== AU.n) return false;
  const t = T[id], m = t && t[lv ? 3 : 2]; let li = [];
  if (root && m) {
    if (root.classList.contains('big')) { const e = $$('.lt', root); if (m.length === e.length + 1) li = e.map((x, i) => [x, m[i], m[i + 1]]).filter(x => x[2] > x[1]); }
    else {
      const e = $$('[data-c]', root);
      if (e.length === 1 && m.length && typeof m[0] === 'number' && root.dataset.one) li = [[e[0], 0, t[lv ? 1 : 0]]];
      else for (let i = 0; i < m.length; i += 4) { const x = e.find(y => +y.dataset.c < m[i + 1] && +y.dataset.e > m[i] && m[i] >= 0); if (x) li.push([x, m[i + 2], m[i + 3]]); }
    }
  }
  return sing(b, f > 1 ? li.map(([x, a, z]) => [x, a * f, z * f]) : li, btn);
}
const sayS = (i, slow, btn, root) => { const s = D.sent[i]; if (root) root.dataset.one = s.de.filter(x => x.k !== undefined).length === 1 ? 1 : ''; return say(s.a, slow, plain(s.de), btn, root); };
const wait = ms => new Promise(r => setTimeout(r, ms));
/* the English voice says the meaning: on its own button, or after the German when he switched it on */
async function english(id, btn, text) {
  if (btn && AU.btn === btn) { hush(); return false; } hush(); const my = AU.n; actx(); if (btn) { btn.classList.add('on1'); AU.btn = btn; }
  try { const b = await clip('E' + id); return my === AU.n ? sing(b, [], btn) : false; } catch (e) { if (my !== AU.n) return false; if (btn) btn.classList.remove('on1'); AU.btn = null; return new Promise(done => { if (!window.speechSynthesis) return done(false); const u = new SpeechSynthesisUtterance((text || '').replace(/\(.*?\)/g, '')); u.lang = 'en-US'; u.onend = () => done(true); u.onerror = () => done(false); speechSynthesis.speak(u); }); }
}
async function then(p, o) { const ok = await p; if (!ok || !me.ev || !o || !o.v) return ok; const my = AU.n; await wait(260); return my === AU.n ? english(o.v, $('[data-a=ev1]', sheet), o.en) : false; }

/* ---------- listen to a whole list ---------- */
const LIST = { on: 0, n: 0 };
function stopList() { LIST.n++; LIST.on = 0; bar.hidden = true; if (LIST.lock) { LIST.lock.release().catch(() => { }); LIST.lock = null; } }
async function playList(box) {
  const rows = $$('.s', box); if (!rows.length) return;
  stopList(); hush(); LIST.on = 1; const my = ++LIST.n; barDraw();
  try { LIST.lock = await navigator.wakeLock.request('screen'); } catch (e) { LIST.lock = null; }
  for (const r of rows) {
    if (my !== LIST.n) return;
    r.scrollIntoView({ block: 'center', behavior: 'smooth' });
    const ok = await sayS(+r.dataset.i, me.slow, $('.pl', r), $('.de', r)); const s = D.sent[+r.dataset.i];
    if (my !== LIST.n) return;
    if (!ok) return stopList();
    const t = T[s.a], lv = lvl(me.slow); await wait(me.echo ? 700 + (t ? [t[0] * 1.5, t[1] * 1.2, t[1] * LONG][lv] : 1800) : 500);
    if (me.ev && s.v && my === LIST.n) { await english(s.v, null, s.en); if (my !== LIST.n) return; await wait(600); }
  }
  if (my === LIST.n) stopList();
}
function barDraw() {
  bar.hidden = false;
  bar.innerHTML = `<button class="ic" data-a="stoplist" aria-label="${L('Stop', 'وقّف')}"><svg viewBox="0 0 24 24"><rect class="f" x="6" y="6" width="12" height="12" rx="1.500"/></svg></button><span></span><button class="tg${me.slow ? ' is' : ''}" data-a="tslow" aria-pressed="${!!me.slow}">${L('Slow', 'على مهل')}</button><button class="tg${me.echo ? ' is' : ''}" data-a="techo" aria-pressed="${!!me.echo}">${L('Time to repeat', 'وقت لتعيد')}</button><button class="tg${me.ev ? ' is' : ''}" data-a="tev" aria-pressed="${!!me.ev}">${L('English', 'إنجليزي')}</button>`;
}

/* ---------- pages ---------- */
const tabs = () => [['', I.book, L('Book', 'الكتاب')], ['w', I.pen, L('My words', 'كلماتي')], ['q', I.ask, L('Ask', 'اسأل')]];
let path = null; const scr = {};
function drawTabs(p) { $('#tabs').innerHTML = tabs().map(([k, i, n]) => `<button data-go="${k}"${(p === k || (k === '' && (p[0] === 's' || p === 'o'))) ? ' aria-current="page"' : ''}>${i}${n}</button>`).join(''); }
const top = (h, right = '', back = true) => `<header class="top">${back ? `<button class="ic" data-a="back" aria-label="${L('Back', 'رجوع')}">${I.back}</button>` : '<i style="width:12px"></i>'}<h1>${h}</h1>${right}</header>`;

function route() {
  const p = decodeURIComponent(location.hash.slice(1)); if (path !== null) scr[path] = scrollY;
  stopList(); hush(); path = p; drawTabs(p);
  const [k, a] = p.split('/');
  page.innerHTML = k === 's' && D.byId[a] ? stepPage(D.byId[a]) : k === 'w' ? wordsPage() : k === 'q' ? askPage() : k === 'o' ? setPage() : homePage();
  if (k === 's' && D.byId[a]) { me.last = a; save(); later(() => prefetch(D.byId[a]), 1500); }
  scrollTo(0, scr[p] || 0);
}
const go = p => { if (stack.length) { const n = stack.length; after = () => go(p); history.go(-n); return; } if (p === path) { scrollTo(0, 0); return; } location.hash = '#' + p; };
let lt = 0; const later = (f, ms) => { clearTimeout(lt); lt = setTimeout(f, ms); };

function homePage() {
  const s = D.byId[me.last] || D.steps[0]; let h = `<div class="home"><div class="head"><h1>${L('My German book', 'كتابي الألماني')}</h1><button class="lg" data-a="lang" lang="${EN ? 'ar' : 'en'}">${EN ? 'عربي' : 'English'}</button><button class="ic" data-go="o" aria-label="${L('Settings', 'الإعدادات')}">${I.gear}</button></div>
  <p class="sub">${L('Tap any word: you hear it, and you find out why it sounds like that.', 'اكبس على أي كلمة: بتسمعها، وبتعرف ليش بتنلفظ هيك.')}</p>
  <button class="go" data-go="s/${s.id}"><span class="de">${esc(s.t)}</span><span class="${EN ? 'gd' : 'ar'}">${esc(EN ? s.de : s.ar)}</span><span class="ln"><span>${placeP(s.id)}</span><span class="bt">${Object.keys(me.done).length || me.last !== '0.1' ? L('Continue', 'كمّل') : L('Start', 'ابدأ')}</span></span></button>
  ${inst && !standalone() ? `<button class="inst" data-a="inst">${I.down}<b>${L('Put it on your phone as an app', 'حطه تطبيق على جوالك')}</b></button>` : ''}
  <button class="find" data-a="find">${I.find}<span>${L('Look up a word', 'دوّر على كلمة')}</span></button>`;
  for (const p of D.parts) {
    h += `<div class="pt"><b>Part ${p.n}: ${esc(p.t)}</b>${EN ? '' : `<span>${esc(p.ar)}</span>`}${(n => n ? `<em>${n}/${D.steps.filter(x => x.part === p.n).length}</em>` : '')(D.steps.filter(x => x.part === p.n && me.done[x.id]).length)}</div>`;
    for (const x of D.steps) if (x.part === p.n) h += `<button class="st${x.id === s.id ? ' now' : ''}" data-go="s/${x.id}"><span class="no">${x.id}</span><span class="nm"><b>${esc(x.t)}</b><i>${esc(EN ? x.de : x.ar)}</i></span>${me.done[x.id] ? `<span class="dn" aria-label="${L('Done', 'خلصتها')}">${I.ok}</span>` : `<span class="pn">${x.p}</span>`}</button>`;
  }
  return h + '<div style="height:24px"></div></div>';
}

const row = (i, ar) => { const s = D.sent[i]; return `<div class="s" data-i="${i}"><button class="pl" data-a="ps" aria-label="${L('Listen', 'اسمعها')}">${I.play}</button><div class="tx" data-a="open"><div class="de">${s.r ? '<span class="star">★</span>' : ''}<span class="dd">${seg(s.de)}</span>${s.pl ? ` <span class="pls">${esc(s.pl)}</span>` : ''}</div><div class="en"${ar ? ' dir="rtl" style="text-align:right"' : ''}>${esc(ar ? s.ar : s.en)}</div></div><button class="mc" data-a="sp" aria-label="${L('Say it', 'احكيها')}">${I.mic}</button></div>`; };
function stepPage(s) {
  let h = top(place(s.id), `<span class="pg">${L('page', 'صفحة')} ${s.p}</span>`) + `<div class="sb"><h2>${esc(s.t)}</h2><p>${esc(s.de)}</p>${EN ? '' : `<p dir="rtl">${esc(s.ar)}</p>`}</div>`;
  let bi = 0;
  const xp = s.x ? `<section class="xp"><h3>${L('In plain words', 'الشرح')}</h3>${(EN ? s.xe : s.x).map(l => `<p>${segA(l)}</p>`).join('')}</section>` : '';
  s.b.forEach((b, n) => {
    if (b.k === 'use') h += `<div class="ln1" data-a="ar" data-ar="${EN ? '' : esc(b.ar || '')}"><b class="u">Use it to:</b> ${seg(b.r)}</div>${xp}`;
    else if (b.k === 'tip') h += `<div class="ln1" data-a="ar" data-ar="${EN ? '' : esc(b.ar || '')}"><b class="u">Tip:</b> ${seg(b.r).replace(/^Tip:\s*/, '')}</div>`;
    else if (b.k === 'bul') h += b.i.map((r, j) => `<div class="bul" data-a="ar" data-ar="${EN ? '' : esc((b.ar || [])[j] || '')}">${seg(r)}</div>`).join('');
    else if (b.k === 'head') h += `<div class="hd"><span>${esc(b.h)}</span></div>`;
    else if (b.k === 'table') h += `<div class="tw"><table><thead><tr>${b.h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.w.map(r => `<tr>${r.map(c => `<td${c.p !== undefined ? ` data-p="${c.p}"` : ''}>${seg(c.c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${b.w.some(r => r.some(c => c.p !== undefined)) ? `<p class="tap">${L('Tap the German in the table to hear it.', 'اكبس على أي كلمة ألمانية بالجدول لتسمعها.')}</p>` : ''}`;
    else if (b.k === 'try') h += `<div class="try" data-s="${s.id}" data-b="${n}">${tryBox(s.id, n)}</div>`;
    else { const t = b.h || (b.k === 'words' ? 'Words' : b.k === 'examples' ? 'Examples' : 'Everyday chunks'); h += `<section class="lst"><div class="hd"><span>${esc(t)}</span><button class="all" data-a="all">${I.play}${L('Play all', 'اسمعها كلها')}</button></div>${b.i.map(i => row(i)).join('')}${b.k !== 'examples' && b.i.length > 3 ? `<div class="pad"><button class="wide se" data-a="prl">${b.k === 'words' ? L(`Practise these ${b.i.length} words`, `تدرّب على هالكلمات (${b.i.length})`) : L(`Practise these ${b.i.length} phrases`, `تدرّب على هالجمل (${b.i.length})`)}</button></div>` : ''}</section>`; }
  });
  h += `<section class="why"><h3>${L('Why?', 'ليش؟')}</h3>${asker(`data-s="${s.id}"`, L('Ask anything about this step', 'اسأل عن أي شي بهالـ Step'))}<div class="out"></div>${(s.q || []).map(q => EN ? qa(q[2], q[3]) : qa(q[0], q[1])).join('')}</section>`;
  const i = D.steps.indexOf(s), nx = D.steps[i + 1];
  h += `<div class="nav"><button class="dn${me.done[s.id] ? ' is' : ''}" data-a="done" data-s="${s.id}">${me.done[s.id] ? L('Done', 'خلصتها') : L('I finished this step', 'خلصت هالـ Step')}</button>${nx ? `<button class="nx" data-go="s/${nx.id}">${L('Next: Step', 'الجاي: Step')} ${nx.id}</button>` : ''}</div>`;
  return h;
}
const qa = (q, a) => `<div class="qa"><button data-a="qa" aria-expanded="false"><span>${bidi(q)}</span></button><div class="ans" hidden>${a.map(l => `<p>${segA(l)}</p>`).join('')}</div></div>`;
const asker = (data, hint) => `<form class="asker" ${data}><input name="q" autocomplete="off" enterkeyhint="search" placeholder="${esc(hint)}" aria-label="${L('Your question', 'سؤالك')}"><button type="button" class="ic" data-a="askmic" aria-label="${L('Say your question', 'احكي سؤالك')}">${I.mic}</button></form>`;

/* ---------- the exercises of the book: he answers, the app checks and says why ---------- */
const TR = { n: {}, b: {}, m: {} };                         // how often he tried, what he tapped, the last message
const norm = s => s.toLowerCase().normalize('NFC').replace(/[.,!?;:…"'’„“]/g, ' ').replace(/\s+/g, ' ').trim();
const loose = s => norm(s).replace(/ß/g, 'ss').replace(/ä|ae/g, 'a').replace(/ö|oe/g, 'o').replace(/ü|ue/g, 'u');
const trd = (sid, j) => (me.tr[sid] || {})[j];
function judge(v, q) {                                      // 2 right, 1 right but look at the letters, 0 not yet
  let x = q.ok.find(x => norm(x) === norm(v)); const bare = w => w.replace(/[^A-Za-zÄÖÜäöüß]/g, '');
  if (x) { const b = v.trim().split(/\s+/); return [2, x.split(' ').some((w, i) => /^[A-ZÄÖÜ]/.test(w) && b[i] && /^[a-zäöü]/.test(b[i]) && (['Sie', 'Ihnen'].includes(bare(w)) || (D.words[bare(w)] || {}).g)) ? L('With a capital letter:', 'بس بحرف كبير:') : '', x]; }
  x = q.ok.find(x => loose(x) === loose(v)); return x ? [1, L('Look at the letters:', 'بس انتبه للحروف:'), x] : [0];
}
function hint(q) {
  if (q.h) return q.h[EN ? 1 : 0]; const g = q.ok[0].split(' … '), one = x => { const w = x.split(' '); return w.length > 1 ? L(`${w.length} words, the first starts with ${w[0][0]}`, `${w.length === 2 ? 'كلمتين' : w.length + ' كلمات'}، أول وحدة بتبدا بـ ${w[0][0]}`) : L(`it starts with ${x[0].toLowerCase()} and has ${x.length} letters`, `بتبدا بـ ${x[0].toLowerCase()}، وفيها ${x.length === 2 ? 'حرفين' : x.length + (x.length < 11 ? ' حروف' : ' حرف')}`); };
  if (q.ok[0].length < 2) return ''; return g.length > 1 ? L(`The first: ${one(g[0])}. The second: ${one(g[1])}.`, `الأولى ${one(g[0])}. والتانية ${one(g[1])}.`) : one(g[0]).replace(/^./, c => c.toUpperCase()) + '.';
}
function task(sid, n, j) {
  const q = D.byId[sid].b[n].i[j], st = trd(sid, j), k = sid + '.' + j, ms = TR.m[k] || ''; let t = seg(q.t), u = ''; const rtl = EN ? '' : ' dir="rtl"', num = `<b class="tn">${esc(q.n)}</b>`;
  const see = `<button class="se" data-a="show">${L('Show the answer', 'فرجيني الجواب')}</button>`;
  if (st) return `<div class="tl dn1">${num}<div class="tt">${q.i !== undefined ? row(q.i, !EN) : `<div class="q0">${t}</div><div class="an">${seg(q.a)}</div>`}</div></div><div class="wy"${rtl}>${st < 3 ? `<b class="yes">${I.ok}${L('Right', 'صح')}</b>` : ''}${ms ? `<b class="ltt">${ms}</b>` : ''}<p>${segA(q.w[EN ? 1 : 0])}</p>${q.st && st > 1 ? `<button class="src" data-go="s/${q.st}">${L('Look at it again:', 'ارجع عليها:')} ${placeP(q.st)}</button>` : ''}</div>`;
  if (q.m === 'g') {
    let g = 0; const a0 = q.ok[0], wd = !a0.includes('…') && (a0.length > 17 || a0.split(' ').length > 2), inp = () => `<input class="gp${wd ? ' wd' : ''}" data-g="${g++}" lang="de" autocapitalize="off" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done" aria-label="${L('Your answer', 'جوابك')}">`;
    t = t.replace(wd ? /___[?!.]?/g : /___/g, inp); if (!g) t += ' ' + inp(); u = `<div class="tu"><span class="um">${['ä', 'ö', 'ü', 'ß'].map(c => `<button data-a="um" data-v="${c}">${c}</button>`).join('')}</span><button class="sh" data-a="chk">${L('Check', 'شيّك')}</button>${see}</div>`;
  } else if (q.m === 'p') { const x = TR.b[k] || []; u = `<div class="tu">${q.o.map(v => `<button class="op1${x.includes(v) ? ' no' : ''}" data-a="pk" data-v="${v}"${x.includes(v) ? ' disabled' : ''}>${v === '–' ? L('nothing', 'ولا شي') : `<i class="${v}">${v}</i>`}</button>`).join('')}</div>`; }
  else if (q.m === 'o') { const x = TR.b[k] || []; t = ''; u = `<div class="bl">${x.length ? x.map(i => `<button data-a="un" data-i="${i}">${esc(q.c[i])}</button>`).join('') : `<span${rtl}>${L('Tap the words in the right order', 'اكبس على الكلمات بالترتيب الصح')}</span>`}</div><div class="cp">${q.c.map((c, i) => `<button data-a="ch" data-i="${i}"${x.includes(i) ? ' disabled' : ''}>${esc(c)}</button>`).join('')}</div>${ms ? `<div class="tu">${see}</div>` : ''}`; }
  else u = `<div class="tu">${see}</div>`;
  return `<div class="tl">${num}<div class="tt">${t ? `<div class="q0">${t}</div>` : ''}${u}${ms ? `<p class="ms"${rtl}>${ms}</p>` : ''}</div></div>`;
}
const tryHead = (sid, n) => { const l = D.byId[sid].b[n].i, c = l.filter((q, j) => trd(sid, j)).length; return `<span>${L('Try it', 'جرّبها')}</span>${c ? `<em>${c}/${l.length}</em>` : ''}`; };
function tryFoot(sid, n) {
  const l = D.byId[sid].b[n].i, a = l.map((q, j) => trd(sid, j)); if (!a.some(x => x)) return ''; const all = a.every(x => x), c = a.filter((x, j) => x === 1).length, can = l.filter(q => q.m !== 'f').length;
  return `<div class="tf"${EN ? '' : ' dir="rtl"'}>${all && can ? `<b>${L(`${c} of ${can} right the first time`, `${c} من ${can} صح من أول مرة`)}</b>` : ''}<button class="se" data-a="redo">${L('Do them again', 'عيدهم من الأول')}</button></div>`;
}
const tryBox = (sid, n) => `<div class="hd">${tryHead(sid, n)}</div>${D.byId[sid].b[n].i.map((q, j) => `<div class="tq" data-j="${j}">${task(sid, n, j)}</div>`).join('')}<div class="fo">${tryFoot(sid, n)}</div>`;
const tq = e => { const q = e.closest('.tq'), x = e.closest('.try'), sid = x.dataset.s, n = +x.dataset.b, j = +q.dataset.j; return { q, x, sid, n, j, k: sid + '.' + j, d: D.byId[sid].b[n].i[j] }; };
function redraw(o) { o.q.innerHTML = task(o.sid, o.n, o.j); $('.hd', o.x).innerHTML = tryHead(o.sid, o.n); $('.fo', o.x).innerHTML = tryFoot(o.sid, o.n); }
function solved(o, how, ms = '') {                          // the whole sentence appears, the voice says it, and the reason stands under it
  (me.tr[o.sid] = me.tr[o.sid] || {})[o.j] = how; TR.m[o.k] = ms; save(); redraw(o); if (o.d.i !== undefined) then(sayS(o.d.i, 0, $('.pl', o.q), $('.dd', o.q)), D.sent[o.d.i]);
}
function tried(o, v) {
  const [r, ms, x] = judge(v, o.d), n = TR.n[o.k] = (TR.n[o.k] || 0) + 1;
  if (r) { solved(o, n === 1 ? 1 : 2, ms ? `${esc(ms)} <bdi dir="ltr" class="ge">${esc(x)}</bdi>` : ''); return true; }
  const h = o.d.m === 'p' ? '' : hint(o.d); TR.m[o.k] = L('Not yet.', 'لسا.') + (h ? ' ' + bidi(h) : ''); return false;
}
function check(o) {
  const l = $$('.gp', o.q), v = l.map(x => x.value.trim()), e = v.findIndex(x => !x); if (e >= 0) { l[e].focus(); return; }
  if (tried(o, v.join(' … '))) return; const m = $('.ms', o.q); if (m) m.innerHTML = TR.m[o.k]; else $('.tt', o.q).insertAdjacentHTML('beforeend', `<p class="ms"${EN ? '' : ' dir="rtl"'}>${TR.m[o.k]}</p>`); l[0].focus(); l[0].select();
}
document.addEventListener('focusin', e => { if (e.target.classList.contains('gp')) { $$('.tq.hot').forEach(x => x.classList.remove('hot')); const q = e.target.closest('.tq'); q.classList.add('hot'); q.gap = e.target; } });
document.addEventListener('input', e => { if (e.target.classList.contains('gp') && !e.target.classList.contains('wd')) e.target.style.width = Math.max(5.4, e.target.value.length * .62 + 1.6) + 'em'; });
document.addEventListener('pointerdown', e => { if (e.target.closest('.um')) e.preventDefault(); });
addEventListener('keydown', e => { if (e.key !== 'Enter' || !e.target.classList || !e.target.classList.contains('gp')) return; e.preventDefault(); const o = tq(e.target), l = $$('.gp', o.q), nx = l.find(x => !x.value.trim()); if (nx) nx.focus(); else check(o); });

/* ---------- my words ---------- */
const mine = () => Object.entries(me.mk).filter(([k]) => D.words[k]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const mean = w => EN ? w.en : w.ar;
const head1 = k => { const w = D.words[k]; return (w.g ? `<i class="${w.g}">${w.g}</i> ` : '') + esc(w.w); };
function wordsPage() {
  const l = mine();
  if (!l.length) return top(L('My words', 'كلماتي'), '', false) + `<div class="mt"><b>${L('No words yet', 'لسا ما في كلمات')}</b>${L('Every word you tap in the book is marked yellow, and you find it here again.', 'كل كلمة بتكبس عليها بالكتاب بتتعلّم بالأصفر، وبتلاقيها هون لترجع عليها.')}</div>`;
  return top(L('My words', 'كلماتي'), `<span class="pg">${l.length}</span>`, false) + `<div class="pad"><button class="wide" data-a="prac">${L('Practise them', 'تدرّب عليهم')}</button></div>` + l.map(k => `<div class="mw" data-k="${esc(k)}"><button class="pl" data-a="pw" aria-label="${L('Listen', 'اسمعها')}">${I.play}</button><div class="tx" data-a="ow"><b>${head1(k)}</b><small>${esc(mean(D.words[k]))}</small></div><button class="ic" data-a="unmk" aria-label="${L('Remove', 'شيلها')}">${I.x}</button></div>`).join('') + '<div style="height:24px"></div>';
}
/* one card after the other; what he does not know yet comes back at the end */
let pr = null;
const cardW = k => ({ k, a: D.words[k].a, t: D.words[k].w, de: head1(k), o: D.words[k] });
const cardS = i => { const e = D.sent[i], w = e.de.filter(x => x.k !== undefined && !['der', 'die', 'das'].includes(x.k)); return { i, k: w.length === 1 ? w[0].k : '', a: e.a, t: plain(e.de), de: seg(e.de) + (e.pl ? ` <span class="pls">${esc(e.pl)}</span>` : ''), o: e }; };
function drill(l, sid) { for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[l[i], l[j]] = [l[j], l[i]]; } scr[path] = scrollY; history.pushState({}, ''); pr = { l, n: l.length, first: 0, seen: new Set(), sid, open: 0 }; practice(); scrollTo(0, 0); }
function practice() {
  path = '~p'; stopList(); hush(); const T0 = L('Practice', 'تدريب');
  if (!pr.l.length) { const x = pr; pr = null; page.innerHTML = top(T0, '', true) + `<div class="mt"><b>${L('All done', 'خلصوا')}</b>${L(`You knew ${x.first} of ${x.n} the first time.`, `عرفت ${x.first} من ${x.n} من أول مرة.`)}</div><div class="pad"><button class="wide" data-a="back">${x.sid ? L('Back to the step', 'رجوع للـ Step') : L('Back to my words', 'رجوع لكلماتي')}</button></div>`; return; }
  const c = pr.l[0], mf = +me.pf, m = EN ? `<span class="a">${esc(c.o.en)}</span>` : `<span class="a">${esc(c.o.ar || c.o.en)}</span>${c.o.ar ? `<span class="e">${esc(c.o.en)}</span>` : ''}`, de = `<b class="dd${c.t.length > 15 ? ' sml' : ''}">${c.de}</b>`;
  page.innerHTML = top(T0, `<span class="pg">${L(`${pr.l.length} left`, `باقي ${pr.l.length}`)}</span>`) + `<div class="seg3 pf"><button data-a="pf" data-v="0" class="${mf ? '' : 'is'}">${L('German first', 'الألماني أول')}</button><button data-a="pf" data-v="1" class="${mf ? 'is' : ''}">${L('English first', 'المعنى أول')}</button></div><div class="prac"><div class="crd">${mf ? m.replace('class="a"', 'class="a q"') : de}${pr.open ? mf ? de : m : ''}</div>${!mf || pr.open ? `<div class="act"><button data-a="pc">${I.play}${L('Listen', 'اسمع')}</button><button data-a="pcs">${I.mic}${L('Say it', 'احكيها')}</button></div>` : ''}<div class="nav" style="padding:14px 0 0">${pr.open ? `<button class="dn" data-a="notyet">${L('Not yet', 'لسا')}</button><button class="nx" data-a="know">${L('I know it', 'بعرفها')}</button>` : `<button class="nx" data-a="reveal">${mf ? L('Show it in German', 'فرجيني ياها بالألماني') : L('What does it mean?', 'شو معناها؟')}</button>`}</div></div>`;
  if (!!mf === !!pr.open) cardSay();
}
function cardSay(btn) { const c = pr.l[0]; then(say(c.a, 0, c.t, btn || $('[data-a=pc]'), c.i !== undefined ? $('.crd .dd') : null), pr.open ? c.o : null); }

/* ---------- questions ---------- */
const AR = s => s.toLowerCase().normalize('NFC').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const STOP = new Set('شو ليش كيف وين ايمت ايمتي ايمتا هي هو هاد هيك هون مع من علي عن في ما مو لا يعني كلمه الكلمه هالكلمه حرف جمله بالالماني الماني الماني مرات مره بين و او يا هل انه انو اذا عم بدي بقول بينقال بتنقال بيقولوا بتجي بيجي بيجوا تجي لما ازا هدول هالشي شي كل فيها فيه ولا بعمل اعمل بعرف بستخدم استخدم منستخدم الفرق فرق هلا لحالها لحاله دايما كان بكون بتكون بيكون انا انت معها معه'.split(' '));
const STOPE = new Set("make makes made form why is the a are do does did what when how where which it its it's this that these there here be been to of in at for and or not i you me my your we they he she if with from by as but can could should would will have has had get got go goes use used using say says said saying word words letter letters sentence german english between difference mean means meaning come comes called call something sometimes other another same like than then very just only one ones some any all no yes please tell know explain exactly really think about up out into over".split(' '));
const stem = w => { let x = w; if (x.length > 4) x = x.replace(/^(وال|بال|فال|كال|هال|عال|لل|ال)/, ''); if (x.length > 4) x = x.replace(/^(بت|بي|من|مت)/, ''); else if (x.length > 3) x = x.replace(/^[بو]/, ''); return x.length > 3 ? x.replace(/(ها|هن|هم|ين|ون|وا|ات|ه|ي)$/, '') : x; };
const stemE = w => w.length > 4 ? w.replace(/(ings?|ed|es|ly|s)$/, '') : w.length > 3 ? w.replace(/s$/, '') : w;
const toks = (s, en) => (AR(s).match(/[a-zäöüß']+|[\u0621-\u064A]+|\d+/g) || []).flatMap(w => {
  if (/[\u0621-\u064A]/.test(w)) return STOP.has(w) ? [] : [stem(w)]; if (/\d/.test(w)) return [w];
  if (en && STOPE.has(w)) return []; const k = D.low[w], b = k && D.words[k].b; return b && D.words[b] ? [w, '=' + D.words[b].w.toLowerCase()] : k ? [w, '=' + w] : en ? ['~' + stemE(w)] : [w];
}).filter(Boolean);
const IDX = {}, SDX = {};
const kind = q => { const a = AR(q); return /^\s*(ليش|why)/.test(a) ? 1 : /^\s*(ايمت|when)/.test(a) ? 2 : /الفرق|difference/.test(a) ? 3 : /^\s*(كيف|how)/.test(a) ? 4 : /شو يعني|شو معن|\bmean/.test(a) ? 5 : 0; };
const weigh = docs => { const df = {}; for (const d of docs) for (const w of new Set([...d.t, ...(d.b || [])])) df[w] = (df[w] || 0) + 1; return w => Math.log(1 + docs.length / (1 + (df[w] || 0))); };
function index() {
  const g = EN ? 'en' : 'ar'; if (IDX[g]) return IDX[g]; const docs = [], n = EN ? 2 : 0;
  for (const s of D.steps) {
    (s.q || []).forEach(q => docs.push({ s: s.id, q: q[n], a: q[n + 1], t: toks(q[n], EN), b: toks(q[n + 1].map(plain).join(' '), EN), k: kind(q[n]) }));
    const x = EN ? s.xe : s.x; if (x) docs.push({ s: s.id, q: EN ? s.t : s.ar, a: x, t: toks((EN ? '' : s.ar + ' ') + s.t.replace(/[^\x00-\x7F]/g, '') + ' ' + s.de, EN), b: toks(x.map(plain).join(' '), EN), k: 0, x: 1 });
  }
  for (const [k, r] of Object.entries(D.rules)) if (D.ruleq[k]) { const q = D.ruleq[k][EN ? 1 : 0], a = r[EN ? 4 : 1]; docs.push({ s: r[2], q, a: [a], t: toks(q, EN), b: toks(plain(a), EN), k: kind(q) }); }
  return IDX[g] = { docs, idf: weigh(docs) };
}
function near(a, b) { if (a === b) return 1; if (a[0] === '=' || b[0] === '=') return 0; const e = a[0] === '~'; if (e !== (b[0] === '~')) return 0; const n = Math.min(a.length, b.length); if (n < (e ? 5 : 3) || !e && /[a-z]/.test(a)) return 0; if (a.startsWith(b) || b.startsWith(a)) return .75; if (e || n < 4) return 0; let i = 0; while (i < n && a[i] === b[i]) i++; return i >= n - 1 ? .5 : 0; }
const best = (a, l) => { let m = 0; for (const b of l) { const v = near(a, b); if (v > m) m = v; if (m === 1) break; } return m; };
function seek(q, sid) {
  const w = toks(q, EN), x = index(), kq = kind(q); if (!w.length) return [];
  const all = w.reduce((s, a) => s + x.idf(a) * (a[0] === '=' ? .6 : 1), 0);
  return x.docs.map(d => {
    let v = 0; for (const a of w) v += x.idf(a) * (a[0] === '=' ? .6 : 1) * Math.max(best(a, d.t) * (d.x ? .9 : 1), best(a, d.b) * (d.x ? .6 : .42));
    if (!d.x) v /= 1 + Math.max(0, d.t.length - w.length) * .035; if (d.x && v / all > .8) v *= 1.3; if (kq && d.k === kq) v *= 1.12; if (d.s === sid) v *= 1.2; return { ...d, v, r: v / all };
  }).filter(d => d.v > 1.5 && d.r > .2).sort((a, b) => b.v - a.v).slice(0, 5);
}
function seekS(q, n = 4) {                                  // sentences of the book by their meaning
  const g = EN ? 'en' : 'ar', mt = e => toks(e[g] || '', 0).filter(x => x[0] !== '=').map(x => EN ? '~' + stemE(x) : x);
  if (!SDX[g]) { const seen = new Set(); const l = []; D.sent.forEach((e, i) => { const t = plain(e.de); if (!e[g] || !e.a || seen.has(t)) return; seen.add(t); l.push({ i, t: mt(e) }); }); SDX[g] = { l, idf: weigh(l) }; }
  const x = SDX[g], w = mt({ [g]: EN ? q.toLowerCase().replace(/\bhow (do|can|would|to)\b( (i|you|we|they))?( say)?|in german|\bsay\b|what('s| is) the german( word)? for|[?"']/g, ' ') : q.replace(/كيف|بقول|بقولو?ا?|بينقال|بالألماني|بالالماني|شو|يعني/g, ' ') }); if (!w.length) return [];
  const all = w.reduce((s, a) => s + x.idf(a), 0);
  return x.l.map(d => { let v = 0; for (const a of w) v += x.idf(a) * best(a, d.t); return { i: d.i, r: v / all / (1 + Math.max(0, d.t.length - w.length) * .06) }; }).filter(d => d.r > .42).sort((a, b) => b.r - a.r).slice(0, n);
}
function wordsIn(q) { const r = []; for (const m of q.matchAll(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß'-]*/g)) { const k = D.words[m[0]] ? m[0] : D.low[m[0].toLowerCase()]; if (k && m[0].length > 1 && !r.includes(k)) r.push(k); } return r; }
const RX = { pron: /لفظ|تنقرا|بتنقر|صوت|طويل|قصير|تشديد|بينقر|تنطق|نسمع|اخره? هيك|اخرها هيك|pronounc|sound|\bsaid\b|\blong\b|\bshort\b|stress|silent|\bhear\b|\bread\b/, art: /مذكر|مونث|محايد|اداه|جنس|ليش.*(der|die|das)|masculine|feminine|neuter|gender|article|why.*\b(der|die|das)\b/, how: /كيف (بقول|بينقال|منقول|بيقول|بتنقال|احكي|بحكي)|بالالماني|how (do|can|would) (i|you|we) say|in german|german( word)? for/ };
function answer(q, sid, box, sent) { const en = isAr(q) ? false : /[a-z]/i.test(q) && (EN || /\b(why|what|how|when|is|the|does|difference)\b/i.test(q)); box.dir = en ? 'ltr' : 'rtl'; box.innerHTML = as(en, () => answers(q, sid, sent)); }
function answers(q, sid, sent) {
  const wa = EN && RX.how.test(AR(q)) ? [] : wordsIn(q).filter(k => !EN || !STOPE.has(k.toLowerCase()) && !['in', 'an', 'was', 'so', 'man', 'also'].includes(k)), r = seek(q, sid), b0 = r[0], a = AR(q); let h = '';
  const pron = RX.pron.test(a), art = RX.art.test(a);
  const ws = wa.length > 2 ? [] : wa.filter(k => pron ? D.words[k].t && k.length > 1 && !['der', 'die', 'das'].includes(k) : art ? D.words[k].r : k.length > 3).slice(0, 2);
  const how = RX.how.test(a) && !ws.length, say1 = how || (!ws.length && (!b0 || b0.r < .5)) ? seekS(q) : [];
  const sure = b0 && b0.r > .5 && !(how && say1.length);
  if (ws.length && (pron || art || !sure)) h += ws.map(k => `<div class="box"><h4><bdi dir="ltr">${head1(k)}</bdi><span>${esc(mean(D.words[k]))}</span></h4>${pron ? whySound(k) : art && D.words[k].r ? `<p>${segA(D.words[k].r[EN ? 1 : 0])}</p>` : ''}<button class="src" data-a="ow" data-k="${esc(k)}">${L('Open the word', 'افتح الكلمة')}</button></div>`).join('');
  if (say1.length) h += `<div class="box in"><h4>${L('This is how you say it', 'هيك بتنقال')}</h4>${say1.map(x => row(x.i, !EN)).join('')}</div>`;
  const op = i => i === 0 && sure && !(ws.length && pron);
  h += r.map((d, i) => `<div class="qa${op(i) ? ' op' : ''}"><button data-a="qa" aria-expanded="${op(i)}"><span>${bidi(d.q)}</span></button><div class="ans"${op(i) ? '' : ' hidden'}>${d.a.map(l => `<p>${segA(l)}</p>`).join('')}<p><button class="src" data-go="s/${d.s}">${placeP(d.s)}</button></p></div></div>`).join('');
  return h + `<div class="box"><p>${h ? L('Not what you meant?', 'مو هاد قصدك؟') : L('There is no ready answer for this question.', 'ما لقيت جواب جاهز لهالسؤال.')} ${L('Send it to Claude, with your place in the book.', 'ابعته لكلود، ومعه مكانك بالكتاب.')}</p>${claudeBtns(q, sid, sent)}</div>`;
}
const claudeBtns = (q, sid, sent) => `<div class="two"><button data-a="claude" data-q="${esc(q)}" data-s="${sid || ''}"${sent !== undefined ? ` data-i="${sent}"` : ''}>${L('Send it to Claude', 'ابعته لكلود')}</button><button data-a="copyq" data-q="${esc(q)}" data-s="${sid || ''}"${sent !== undefined ? ` data-i="${sent}"` : ''}>${L('Copy it', 'انسخه')}</button></div>`;
function askText(q, sid, k, i) {
  const w = k && D.words[k], e = i !== undefined && i !== '' && D.sent[i];
  return L(`A question from my German book "German A1 Step by Step"${sid ? `, ${placeP(sid)} (${D.byId[sid].t})` : ''}.${w ? `\nThe word: ${w.g ? w.g + ' ' : ''}${w.w} = ${w.en}.` : ''}${e ? `\nThe sentence: ${plain(e.de)} = ${e.en}` : ''}\nMy question: ${q}\n\nAnswer in simple English, short, with one example. I am a complete beginner.`,
    `سؤال من كتابي الألماني «German A1 Step by Step»${sid ? `، ${placeP(sid)} (${D.byId[sid].t})` : ''}.${w ? `\nالكلمة: ${w.g ? w.g + ' ' : ''}${w.w} = ${w.en}.` : ''}${e ? `\nالجملة: ${plain(e.de)} = ${e.ar || e.en}` : ''}\nسؤالي: ${q}\n\nجاوبني بالعربي السوري، مختصر، ومع مثال واحد. أنا مبتدئ من الصفر.`);
}
async function toClaude(q, sid, k, copy, i) {
  const text = as(!isAr(q), () => askText(q, sid, k, i));
  if (!copy && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast(L('Copied. Open Claude and paste it.', 'انتسخ. افتح كلود والصقه.')); } catch (e) { toast(L('I could not copy it.', 'ما قدرت انسخه.')); }
}
function askPage() {
  return top(L('Ask', 'اسأل'), '', false) + `<div class="why" style="padding-top:8px">${asker('', L('For example: why does Handy sound like that?', 'متلاً: ليش Handy بتنلفظ هيك؟'))}<div class="out"></div>${D.steps.filter(s => s.q).map(s => `<div class="h5" style="padding:22px 0 0">${place(s.id)}: ${esc(EN ? s.t : s.ar)}</div>${s.q.map(q => EN ? qa(q[2], q[3]) : qa(q[0], q[1])).join('')}`).join('')}</div>`;
}

/* ---------- settings ---------- */
function setPage() {
  const s3 = (k, a) => `<div class="seg3">${a.map(([v, n]) => `<button data-a="set" data-k="${k}" data-v="${v}" class="${String(me[k]) === String(v) ? 'is' : ''}">${n}</button>`).join('')}</div>`;
  const btn = (a, t) => `<button class="wide se" data-a="${a}" style="margin-top:10px">${t}</button>`;
  return top(L('Settings', 'الإعدادات')) + `<div class="set"><h3>${L('Language', 'اللغة')}</h3>${s3('lang', [['en', 'English'], ['ar', 'عربي']])}
  <h3>${L('Speed of the German voice', 'سرعة الصوت الألماني')}</h3><p>${L('For every word and every sentence. The button Slowly goes one step slower.', 'لكل كلمة وكل جملة. وزر «على مهل» بيبطّي درجة كمان.')}</p><div style="margin-top:10px">${s3('sp', [['0', L('Normal', 'عادي')], ['1', L('Slow', 'أبطأ')], ['2', L('Very slow', 'أبطأ بكتير')]])}</div>
  <h3>${L('English voice', 'صوت إنجليزي')}</h3><p>${L('After every German word or sentence, a voice says the meaning in English.', 'بعد كل كلمة أو جملة ألمانية، صوت بيقول معناها بالإنجليزي.')}</p><div style="margin-top:10px">${s3('ev', [['1', L('On', 'شغّال')], ['0', L('Off', 'مطفي')]])}</div>
  <h3>${L('Colours', 'لون التطبيق')}</h3>${s3('th', [['auto', L('Like the phone', 'متل الجوال')], ['light', L('Light', 'فاتح')], ['dark', L('Dark', 'داكن')]])}
  <h3>${L('Sound without internet', 'الصوت بلا نت')}</h3><p>${L(`Every sound you hear stays on your phone. You can also get all of them at once, about ${mbs()} MB.`, `كل صوت بتسمعه بينحفظ لحاله. وفيك تنزّلهم كلهم مرة وحدة، حوالي ${mbs()} ميغا.`)}</p>${btn('getall', L('Get all sounds', 'نزّل كل الأصوات'))}<div class="prog" hidden><i></i></div>
  <h3>${L('My words and my progress', 'كلماتي وتقدمي')}</h3><p>${L('They are only on this phone. They go nowhere else.', 'محفوظين على هالجوال بس. ما بيطلعوا لمكان.')}</p>${btn('wipe', L('Delete my words and my progress', 'امسح كلماتي وتقدمي'))}
  <h3>${L('About', 'عن التطبيق')}</h3><p>${L('The book: German A1 Step by Step. The German voice: Thorsten Müller (CC0), from the Piper project. The English voice: Kokoro (Apache 2.0). Your voice is recorded on your phone only and is not sent anywhere. The one exception is the button "Did you get that?": the browser sends your voice to Google to turn it into text.', 'الكتاب: German A1 Step by Step. الصوت الألماني: Thorsten Müller (CC0)، من مشروع Piper. الصوت الإنجليزي: Kokoro (Apache 2.0). لفظك بيتسجل على جوالك بس، ما بينبعت لمكان. إلا زر «فهمتك؟»: المتصفح بيبعت صوتك لغوغل ليحوله لكلام مكتوب.')}</p></div>`;
}
const mbs = () => D.mb[0] + (+me.ev ? D.mb[1] : 0);
async function getAll(btn) {
  const ids = Object.keys(T).flatMap(k => [k, k + 's']).concat(+me.ev ? [...new Set([...Object.values(D.words), ...D.sent].map(x => x.v).filter(Boolean))].map(x => 'E' + x) : []), p = $('.prog'), b = $('i', p); let n = 0, bad = 0; p.hidden = false; btn.disabled = true;
  const work = async () => { while (ids.length) { const id = ids.pop(); try { const r = await fetch(url(id)); if (!r.ok) bad++; else await r.arrayBuffer(); } catch (e) { bad++; } n++; b.style.width = n / (n + ids.length) * 100 + '%'; btn.textContent = `${n} ${L('of', 'من')} ${n + ids.length}`; } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(work)); btn.disabled = false; btn.textContent = bad ? L(`${bad} left, continue`, `ضل ${bad}، كمّل`) : L('All of them are on your phone', 'كلهم صاروا على جوالك');
}
async function prefetch(s) {
  if (navigator.connection && navigator.connection.saveData) return; const ids = new Set();
  for (const b of s.b) { if (['words', 'examples', 'chunks'].includes(b.k)) for (const i of b.i) { ids.add(D.sent[i].a); for (const x of D.sent[i].de) if (x.k) ids.add((D.words[x.k] || {}).a); } }
  const l = [...ids].filter(Boolean), my = path; const work = async () => { while (l.length && path === my) { try { await (await fetch(url(l.shift()), { priority: 'low' })).arrayBuffer(); } catch (e) { return; } } };
  work(); work(); work();
}

/* ---------- sheets ---------- */
const stack = []; let after = null;
function open(o) { stack.push(o); history.pushState({ sh: stack.length }, ''); draw(); }
function draw() {
  hush(); recStop(true); const o = stack[stack.length - 1];
  if (!o) { sheet.hidden = veil.hidden = true; document.body.style.overflow = ''; return; }
  sheet.hidden = veil.hidden = false; document.body.style.overflow = 'hidden';
  sheet.innerHTML = o.k !== undefined ? wordSheet(o) : sentSheet(o); sheet.scrollTop = 0;
  if (o.speak) speakOpen();
}
addEventListener('popstate', e => {
  const n = (e.state && e.state.sh) || 0;
  if (stack.length > n) { stack.length = n; draw(); if (!n && after) { const f = after; after = null; f(); } return; }
  if (decodeURIComponent(location.hash.slice(1)) !== path) route();
});
const shTop = m => `<div class="sht"><button class="ic" data-a="shback" aria-label="${stack.length > 1 ? L('Back', 'رجوع') : L('Close', 'سكّر')}">${stack.length > 1 ? I.back : I.x}</button>${m}</div>`;
const act = () => `<div class="act"><button class="pr" data-a="sn">${I.play}${L('Listen', 'اسمع')}</button><button data-a="ss">${I.slow}${L('Slowly', 'على مهل')}</button><button data-a="sm">${I.mic}${L('Say it', 'احكيها')}</button></div><div class="spkbox"></div>`;
const evb = o => o.v ? `<button class="evb" data-a="ev1" data-v="${o.v}" aria-label="${L('Hear the meaning in English', 'اسمع المعنى بالإنجليزي')}">${I.ear}</button>` : '';
const meaning = o => EN ? `<div class="a">${esc(o.en)}${evb(o)}</div>` : `${o.ar ? `<div class="a">${esc(o.ar)}</div>` : ''}<div class="e">${esc(o.en)}${evb(o)}</div>`;

function letters(w) {
  return `<div class="big">${w.t.map((t, i) => { const v = D.vow[t[1]], r = t[3], weak = r[0] === 'e' && r[1] === '_' && r !== 'e_acc' && r !== 'e_en_word'; const lo = v && (D.lng[t[1]] || ['ei', 'au', 'eu', 'dbl_v', 'h_long'].includes(r)), dot = v && !lo && !weak && !['er_end', 'er_mid', 'r_a'].includes(r); return r === 'mark' ? `<button class="lt" tabindex="-1"><b>${esc(t[0])}</b><span class="m"></span><small>&nbsp;</small></button>` : `<button class="lt${lo ? ' lo' : dot ? ' kz' : ''}${t[2] ? ' sts' : ''}${t[5] ? ' ex' : ''}${weak ? ' weak' : ''}" data-a="lt" data-n="${i}"><b>${esc(t[0])}</b><span class="m"></span><small>${esc(D.snd[t[1]][EN ? 2 : 0]) || '–'}</small></button>`; }).join('')}</div><p class="key"><i class="kl"></i> ${L('long', 'طويل')} <i class="kd"></i> ${L('short', 'قصير')} <span class="kr"><i class="kl"></i> ${L('red is stressed', 'الأحمر عليه التشديد')}</span></p><p class="key">${w.t.some(t => t[5]) ? `<b class="kx">!</b> ${L('This letter goes against the rule. Tap it to see why.', 'هالحرف عكس القاعدة. اكبس عليه ليقلك ليش.')}` : L('Tap any letter to see why it sounds like that.', 'اكبس على أي حرف ليقلك ليش.')}</p>`;
}
function wordSheet(o) {
  const w = D.words[o.k], m = !!me.mk[o.k], b = w.b && D.words[w.b]; const c = [];
  if (w.t) c.push(['snd', L('Why does it sound like that?', 'ليش بتنلفظ هيك؟')]); if (w.r) c.push(['art', L(`Why ${w.g}?`, `ليش ${w.g}؟`)]); if (w.f || w.n) c.push(['frm', L('Why this form?', 'ليش هالشكل؟')]); if (/^[A-ZÄÖÜ]/.test(w.w) && !w.l) c.push(['cap', L('Why a capital?', 'ليش حرف كبير؟')]);
  const f = D.fam[w.b || o.k] || [], ex = pick(f, o.k);
  return shTop(`<button class="mkb${m ? ' is' : ''}" data-a="mk">${m ? L('Marked yellow', 'معلّمة بالأصفر') : L('Mark it yellow', 'علّمها بالأصفر')}</button>`) + (w.t ? letters(w) : `<div class="ph1"><span class="dd">${esc(w.w)}</span></div>`) + act()
    + `<div class="mean">${meaning(w)}${w.nm ? `<div class="g"><span class="pls">${L('its name:', 'اسمه:')}</span> ${esc(w.nm)}</div>` : ''}${w.g ? `<div class="g"><i class="${w.g}">${w.g}</i> ${esc(w.w)}${w.pl && w.pl !== '-' ? ` <span class="pls">${L('plural:', 'الجمع:')} ${esc(plural(w))}</span>` : w.pl === '-' ? ` <span class="pls">${L('the plural looks the same', 'الجمع نفس الشكل')}</span>` : ''}</div>` : ''}${b && b.w !== w.w ? `<div class="g"><span class="pls">${L('from', 'أصلها')}</span> <span class="w" data-k="${esc(w.b)}" data-c="0" data-e="1">${esc(b.w)}</span></div>` : ''}</div>`
    + `<div class="chips">${c.map(([k, n]) => `<button class="chip${o.c === k ? ' is' : ''}" data-a="chip" data-c="${k}">${bidi(n)}</button>`).join('')}<button class="chip${o.c === 'ask' ? ' is' : ''}" data-a="chip" data-c="ask">${L('Another question', 'سؤال تاني')}</button></div><div class="ans">${o.c ? chip(o, o.c) : ''}</div>`
    + (ex.length ? `<div class="h5">${L('Where it is in your book', 'وين بتلاقيها بالكتاب')}</div>${ex.map(i => row(i) + `<button class="pls1" data-go="s/${D.sent[i].s}">${placeP(D.sent[i].s)}</button>`).join('')}` : '');
}
function plural(w) {
  const p = w.pl, b = w.w; if (!p) return ''; if (!/^[-¨]/.test(p)) return 'die ' + p;
  let s = b, e = p.replace('¨', '').replace('-', ''); if (p.includes('¨')) { const m = [...b.matchAll(/au|[aou]/gi)], u = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü', au: 'äu', Au: 'Äu' }; const x = m[m.length - 1]; if (x) s = b.slice(0, x.index) + u[x[0]] + b.slice(x.index + x[0].length); }
  return 'die ' + s + e;
}
function pick(f, k) {                                      // sentences first, the very same form first
  const l = f.filter(i => D.sent[i].de.filter(x => x.k !== undefined).length > 1 && D.sent[i].g !== 'w' && D.sent[i].g !== 't' && D.sent[i].a); const has = i => D.sent[i].de.some(x => x.k === k);
  return [...l.filter(has), ...l.filter(i => !has(i))].slice(0, 4);
}
const fill = (a, t) => a.map(x => Array.isArray(x) && x[1] === 'l' && 'gpl'.includes(x[0]) && x[0].length === 1 ? { g: [t[0], 'l'], p: D.words[t[4]] ? { k: t[4], t: t[4] } : [t[4] || '', 'l'], l: [D.snd[t[1]][EN ? 2 : 0], 'l'] }[x[0]] : x);
const ttl = (r, t) => r[EN ? 3 : 0].replace('{l}', D.snd[t[1]][EN ? 2 : 0]).replace('{g}', t[0]).replace('{p}', t[4] || '');
function whyLetter(w, n, k) {
  const t = w.t[n], r = D.rules[t[3]], ex = D.rules['x:' + k.split('#')[0].toLowerCase()]; const own = t[5] && ex && ['long_x', 'short_x', 'long_sch', 'ch_fr'].includes(t[3]);
  return `<h4><bdi dir="ltr">${esc(t[0])}</bdi><span>${bidi(ttl(r, t))}</span>${t[5] ? `<span class="tag">${L('against the rule', 'عكس القاعدة')}</span>` : ''}</h4><p>${segA(fill(r[EN ? 4 : 1], t))}${own ? ' ' + segA(ex[EN ? 1 : 0]) : ''}</p>`;
}
const DULL = new Set(['plain', 'dbl_c', 's_s', 'r_start', 'mark', 'unstr', 'suffix', 'h', 'r_coda', 'w', 'j']);
function whySound(k) {
  const w = D.words[k]; if (!w.t) return ''; const l = w.t.map((t, i) => [t, i]).filter(([t]) => t[5] || !DULL.has(t[3])); l.sort((a, b) => (b[0][5] || 0) - (a[0][5] || 0) || a[1] - b[1]);
  const seen = new Set(), u = l.filter(([t]) => { const s = t[3] + t[0].toLowerCase(); if (seen.has(s)) return false; seen.add(s); return true; }).slice(0, 5);
  return (u.length ? u.map(([, i]) => `<div class="row">${whyLetter(w, i, k)}</div>`).join('') : `<p>${L('Every letter here sounds the way you would expect, nothing strange.', 'كل حرف هون بينلفظ متل ما هو، ما في شي غريب.')}</p>`) + (w.z ? `<div class="row"><h4>${L('Stress', 'التشديد')}</h4><p>${segA(w.z[EN ? 2 : 0])}</p></div>` : '');
}
function alike(t, k) {
  const r = [], f = new Set([D.words[k].b || k]); for (const x of D.short) { const w = D.words[x]; if (f.has(w.b || x)) continue; if (w.t.some(y => y[3] === t[3] && y[0].toLowerCase() === t[0].toLowerCase() && (t[3] !== 'hard' || y[1] === t[1]))) { r.push(x); f.add(w.b || x); if (r.length > 3) break; } } return r;
}
function chip(o, c) {
  const w = D.words[o.k]; const src = s => s ? `<button class="src" data-go="s/${s}">${L('The rule in your book:', 'القاعدة بكتابك:')} ${placeP(s)}</button>` : '';
  if (c === 'snd') return `<div class="box">${whySound(o.k)}</div>`;
  if (c === 'art') return `<div class="box"><p>${segA(w.r[EN ? 1 : 0])}</p>${src('10')}</div>`;
  if (c === 'frm') return `<div class="box">${w.n ? `<p>${segA(w.n[EN ? 1 : 0])}</p>` : ''}${w.f ? `<p>${segA(w.f[EN ? 2 : 0])}</p>${src(w.f[1])}` : ''}</div>`;
  if (c === 'cap') return `<div class="box"><p>${['Sie', 'Ihr', 'Ihre', 'Ihren', 'Ihnen'].includes(w.w) ? L('Because it is the formal "you". The capital is what tells it apart from the word for she, they or you (friends).', 'لأنها الرسمية، «حضرتك». الحرف الكبير هو اللي بيفرقها عن اللي بمعنى هي أو هنن أو إنتو.') : w.g || /^[A-ZÄÖÜ]/.test(w.w) && w.f ? L('Because it is a noun. In German every word for a person, a thing or an idea starts with a capital, anywhere in the sentence.', 'لأنها اسم. بالألماني كل اسم شخص أو شي أو فكرة حرفه الأول كبير، وين ما كان بالجملة.') : L('Because it is a name (a person, a country, a language or a company).', 'لأنها اسم علم (شخص، بلد، لغة، أو شركة).')}</p>${src('1')}</div>`;
  if (c === 'ask') return `<div class="box"><p>${L(`Type your question about <b>${esc(w.w)}</b>, or say it.`, `اكتب سؤالك عن <bdi dir="ltr">${esc(w.w)}</bdi>، أو احكيه.`)}</p>${asker(`data-w="${esc(o.k)}" style="background:var(--paper)"`, L('Why…', 'ليش…'))}<div class="out"></div></div>`;
  if (c === 'lt') { const t = w.t[o.n], a = alike(t, o.k); return `<div class="box">${whyLetter(w, o.n, o.k)}<p class="lk">${L('Its sound:', 'صوتها:')} ${bidi(D.snd[t[1]][EN ? 3 : 1])}.</p>${a.length ? `<p class="lk">${L('The same in:', 'متلها:')} ${a.map(x => `<span class="w" data-k="${esc(x)}">${esc(D.words[x].w)}</span>`).join(L(', ', '، '))}</p>` : ''}${t[3] === 'plain' ? '' : src(D.rules[t[3]][2])}</div>`; }
  return '';
}
const sm = s => EN ? (s || '').replace(/\(.*?\)/g, '').split(/[;,]/)[0].trim() || (s || '') : (s || '').replace(/\(.*?\)/g, '').split(/[؛،]/)[0].trim();
const ROLE = { 1: () => L('first', 'الأول'), s1: () => L('subject', 'الفاعل'), v2: () => L('verb', 'الفعل'), v1: () => L('verb', 'الفعل'), s: () => L('subject', 'الفاعل'), e: () => L('end', 'الآخر'), z: () => L('zero', 'صفر'), b: () => '' };
const NO = { 1: '1', s1: '1', v2: '2', v1: '1' };
function orderBox(o) {                                      // the sentence in its places, and why
  return `<div class="box">${o[0].map(c => `<div class="ord">${c.map(([t, r]) => `<span class="bx r${r}"><i>${NO[r] || ''}</i><b>${esc(t)}</b>${r ? `<small>${(ROLE[r] || (() => ''))()}</small>` : ''}</span>`).join('')}</div>`).join('')}${o[EN ? 3 : 1].map(l => `<p>${segA(l)}</p>`).join('')}<button class="src" data-go="s/${o[2]}">${L('The rule in your book:', 'القاعدة بكتابك:')} ${placeP(o[2])}</button></div>`;
}
function sentChip(o) {
  const s = D.sent[o.i];
  if (o.c === 'ord') return orderBox(s.o);
  if (o.c === 'ask') return `<div class="box"><p>${L('Type your question about this sentence, or say it.', 'اكتب سؤالك عن هالجملة، أو احكيه.')}</p>${asker(`data-i="${o.i}" style="background:var(--paper)"`, L('Why…', 'ليش…'))}<div class="out"></div></div>`;
  return '';
}
function sentSheet(o) {
  const s = D.sent[o.i], ws = s.de.filter(x => x.k !== undefined), gl = (EN ? s.ge : s.gl) || {}; const c = [...(s.o ? [['ord', L('Why this order?', 'ليش هالترتيب؟')]] : []), ['ask', L('Another question', 'سؤال تاني')]];
  return shTop('') + `<div class="ph1"><span class="dd">${seg(s.de)}</span></div>` + act() + `<div class="mean">${meaning(s)}</div>`
    + `<div class="chips">${c.map(([k, n]) => `<button class="chip${o.c === k ? ' is' : ''}" data-a="chip" data-c="${k}">${n}</button>`).join('')}</div><div class="ans">${o.c ? sentChip(o) : ''}</div>`
    + (ws.length > 1 ? `<div class="h5">${L('Word by word', 'كلمة كلمة')}</div><div class="wbw">${ws.map((x, n) => `<button data-a="ow" data-k="${esc(x.k)}"><b>${esc(tx(x.t))}</b><small>${esc(gl[n] !== undefined ? gl[n] : sm(mean(D.words[x.k] || {})))}</small></button>`).join('')}</div>` : '')
    + (s.s ? `<button class="pls1" style="padding-top:16px" data-go="s/${s.s}">${placeP(s.s)}</button>` : '');
}

/* ---------- his own voice ---------- */
const RC = { st: null, mr: null, buf: null, raf: 0, sr: null, n: 0 };
const cur = () => { const o = stack[stack.length - 1]; if (o.k !== undefined) { const w = D.words[o.k]; return { a: w.a, text: w.w, w: [o.k] }; } const s = D.sent[o.i]; return { a: s.a, text: plain(s.de), w: s.de.filter(x => x.k !== undefined).map(x => x.k) }; };
const root = () => $('.big', sheet) || $('.dd', sheet);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
const hearLbl = () => L('Did you get that? Let the phone listen', 'فهمتك؟ خلي الجوال يسمعك');
function speakOpen() {
  const b = $('.spkbox', sheet); if (!b || b.firstChild) return; RC.buf = null;
  b.innerHTML = `<div class="spk"><div class="lane"><button class="pl" data-a="p1" aria-label="${L('The voice of the book', 'صوت الكتاب')}">${I.play}</button><canvas class="c1"></canvas><span class="nm">${L('Book', 'الكتاب')}</span></div><div class="lane me"><span class="hint">${L('Your voice appears here, under the voice of the book', 'صوتك بيطلع هون، تحت صوت الكتاب')}</span></div><div class="rec"><button class="mic" data-a="rec" aria-label="${L('Record your voice', 'سجّل صوتك')}">${I.mic}</button><p class="rt">${L('Tap and say it. It stops by itself when you are done.', 'اكبس واحكيها. بيوقف لحاله لما تسكت.')}</p></div>${SR ? `<div class="two"><button data-a="hear">${hearLbl()}</button></div>` : ''}<div class="unb"></div></div>`;
  clip(cur().a).then(x => wave($('.c1', sheet), trim(x), 'navy')).catch(() => { });
}
/* where the voice begins and ends, and how loud it is over time */
function env(b, a = 0, z = b.length) { const d = b.getChannelData(0), n = Math.max(1, Math.round(b.sampleRate * .01)), e = []; for (let i = a; i < z; i += n) { let s = 0, m = 0; for (let j = i; j < Math.min(i + n, z); j += 2) { s += d[j] * d[j]; m++; } e.push(Math.sqrt(s / (m || 1))); } return e; }
function trim(b) {
  const e = env(b), srt = e.slice().sort((x, y) => x - y), pk = srt[Math.floor(srt.length * .98)] || 0, fl = srt[Math.floor(srt.length * .1)] || 0, th = Math.max(fl * 2.6, pk * .09, .0015); let a = e.findIndex((v, i) => v > th && (e[i + 2] || 0) > th * .7), z = e.length - 1; while (z > 0 && e[z] < th) z--;
  if (a < 0 || z <= a) return null; const n = Math.round(b.sampleRate * .01); return { b, a: Math.max(0, a - 5) * n, z: Math.min(e.length, z + 9) * n, e: e.slice(Math.max(0, a - 2), z + 3), pk };
}
function wave(c, t, col) {
  if (!c) return; const r = devicePixelRatio || 1, w = c.clientWidth, h = c.clientHeight; c.width = w * r; c.height = h * r; const g = c.getContext('2d'); g.scale(r, r); if (!t) return;
  RC.len = Math.max(col === 'navy' ? 0 : RC.len || 0, t.e.length); const px = w / Math.max(RC.len, 40), pk = Math.max(...t.e) || 1, st = getComputedStyle(document.documentElement);
  g.fillStyle = col === 'navy' ? (document.documentElement.dataset.th === 'dark' ? '#8FA0F0' : st.getPropertyValue('--navy')) : st.getPropertyValue('--me');
  const bw = 3, gap = 2, n = Math.floor(t.e.length * px / (bw + gap)); for (let i = 0; i < n; i++) { const k0 = Math.floor(i / n * t.e.length), k1 = Math.max(k0 + 1, Math.floor((i + 1) / n * t.e.length)); const v = Math.max(...t.e.slice(k0, k1)) / pk, y = Math.max(3, Math.pow(v, .7) * h); g.beginPath(); g.roundRect ? g.roundRect(i * (bw + gap), (h - y) / 2, bw, y, 1.5) : g.rect(i * (bw + gap), (h - y) / 2, bw, y); g.fill(); }
}
function part(t) {                                         // only the spoken part, at a good loudness
  const c = actx(), n = t.z - t.a, o = c.createBuffer(1, n, t.b.sampleRate), d = t.b.getChannelData(0).subarray(t.a, t.z), q = o.getChannelData(0), loud = env(t.b, t.a, t.z).filter(v => v > t.pk * .2), rms = Math.sqrt(loud.reduce((s, v) => s + v * v, 0) / (loud.length || 1)) || .1; let mx = 0; for (const v of d) mx = Math.max(mx, Math.abs(v)); const g = Math.min(.15 / rms, .95 / (mx || 1) * 1.8, 40);
  for (let i = 0; i < n; i++) q[i] = Math.tanh(d[i] * g); const f = Math.min(400, n >> 2); for (let i = 0; i < f; i++) { q[i] *= i / f; q[n - 1 - i] *= i / f; } return o;
}
const micMsg = e => e && (e.name === 'NotAllowedError' || e === 'not-allowed' || e === 'service-not-allowed') ? L('The microphone is off for this app. In your phone settings: Apps, then Chrome, then Permissions, then Microphone, and choose Allow.', 'الميكروفون مسكّر لهالتطبيق. من إعدادات الجوال: Apps، بعدها Chrome، بعدها Permissions، بعدها Microphone، واختار Allow.') : L('I could not open the microphone. Close any app that is using it and try again.', 'ما قدرت افتح الميكروفون. سكّر أي تطبيق عم يستخدمه، وجرّب مرة تانية.');
function recStop(kill) {
  RC.n++; cancelAnimationFrame(RC.raf); if (RC.mr && RC.mr.state !== 'inactive') { if (kill) RC.mr.onstop = null; try { RC.mr.stop(); } catch (e) { /* over */ } } if (RC.st) { const s = RC.st; RC.st = null; setTimeout(() => s.getTracks().forEach(t => t.stop()), kill ? 0 : 60); } if (RC.sr) { try { RC.sr.abort(); } catch (e) { /* over */ } RC.sr = null; }
  const m = $('.mic', sheet); if (m) { m.classList.remove('live'); m.style.setProperty('--v', 0); }
}
async function record() {
  const m = $('.mic', sheet), p = $('.rt', sheet); if (m.classList.contains('live')) { recStop(false); return; }
  hush(); recStop(true); const my = RC.n; let st;
  try { st = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true, channelCount: 1 } }); } catch (e) { p.textContent = micMsg(e); return; }
  if (my !== RC.n) { st.getTracks().forEach(t => t.stop()); return; }
  const c = actx(), an = c.createAnalyser(); an.fftSize = 1024; c.createMediaStreamSource(st).connect(an); const d = new Float32Array(an.fftSize);
  const ch = []; RC.st = st; const mr = RC.mr = new MediaRecorder(st); mr.ondataavailable = e => ch.push(e.data); m.classList.add('live'); p.textContent = L('Listening… say it now.', 'عم اسمعك… احكي هلأ.');
  mr.onstop = async () => { p.textContent = L('One moment…', 'لحظة…'); try { const b = await c.decodeAudioData(await new Blob(ch, { type: mr.mimeType }).arrayBuffer()); mineIs(trim(b)); } catch (e) { p.textContent = L('There was no sound. Try again.', 'ما طلع صوت. جرّب مرة تانية.'); } };
  mr.start(); const t0 = performance.now(); let said = 0, quiet = 0, fl = .004, last = t0;
  const max = Math.max(4000, ((T[cur().a] || [1500])[0]) * 4 + 2500);
  const tick = now => {
    if (my !== RC.n) return; an.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; const v = Math.sqrt(s / d.length); if (now - t0 < 250) fl = Math.max(fl, v * 1.2);
    m.style.setProperty('--v', Math.min(1, v * 9)); const on = v > Math.max(.012, Math.min(fl * 2.2, .05)); if (on) { said += now - last; quiet = 0; } else if (said > 120) quiet += now - last; last = now;
    if ((said > 120 && quiet > 1000) || now - t0 > max) { recStop(false); return; } RC.raf = requestAnimationFrame(tick);
  }; RC.raf = requestAnimationFrame(tick);
}
function mineIs(t) {
  const p = $('.rt', sheet), l = $('.lane.me', sheet); if (!l) return; if (!t) { p.textContent = L('I did not hear you. Move closer to the phone and try again.', 'ما سمعت صوتك. قرّب من الجوال وجرّب مرة تانية.'); return; }
  RC.buf = part(t); RC.t = t; l.innerHTML = `<button class="pl" data-a="p2" aria-label="${L('Your voice', 'صوتك')}">${I.play}</button><canvas class="c2"></canvas><span class="nm">${L('You', 'إنت')}</span>`;
  clip(cur().a).then(b => { const x = trim(b); RC.len = Math.max(x ? x.e.length : 0, t.e.length); wave($('.c1', sheet), x, 'navy'); wave($('.c2', sheet), t, 'me'); if (x) { const q = t.e.length / x.e.length; p.textContent = q > 1.9 ? L('You are much slower than the book, which is normal at first. Listen to both, one after the other.', 'إنت أبطأ بكتير من الكتاب، وهاد طبيعي بالأول. اسمع التنين ورا بعض.') : q < .55 ? L('You are much faster than the book. Take your time.', 'إنت أسرع بكتير من الكتاب. جرّب على مهلك.') : L('Listen to both, one after the other, and compare.', 'اسمع التنين ورا بعض، وقارن.'); } }).catch(() => wave($('.c2', sheet), t, 'me'));
  const tw = $('.two', sheet); if (!$('[data-a=both]', sheet)) { const b = `<button data-a="both">${L('Both, one after the other', 'التنين ورا بعض')}</button>`; tw ? tw.insertAdjacentHTML('afterbegin', b) : $('.rec', sheet).insertAdjacentHTML('afterend', `<div class="two">${b}</div>`); }
  both();
}
async function both() { const o = cur(), my = stack.length; if (await say(o.a, 0, o.text, $('[data-a=p1]', sheet), root())) { await wait(350); if (RC.buf && my === stack.length && $('.c2', sheet)) sing(RC.buf, [], $('[data-a=p2]', sheet)); } }

/* what did the phone understand? */
const NUM = {}; const nrm = s => s.toLowerCase().replace(/ß/g, 'ss').replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/[^a-z0-9]/g, '');
const cut = s => (s.match(/[A-Za-zÄÖÜäöüß0-9€@'’-]+/g) || []).map(w => [w, nrm(NUM[w] || w)]).filter(x => x[1]);
function same(a, b) { if (a === b) return 1; if (NUM[a] && nrm(NUM[a]) === b || NUM[b] && nrm(NUM[b]) === a) return 1; return 0; }
function match(want, got) {                                 // longest common line of words
  const n = want.length, m = got.length, L = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1)); for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = same(want[i][1], got[j][1]) ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
  const ok = Array(n).fill(0); let i = 0, j = 0; while (i < n && j < m) { if (same(want[i][1], got[j][1])) { ok[i] = 1; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
  if (!ok.every(x => x) && want.map(x => x[1]).join('') === got.map(x => x[1]).join('')) ok.fill(1); return ok;
}
const HARD = ['yː', 'ʏ', 'øː', 'œ', 'ç', 'p', 'ŋ', 'v', 'z', 't s', 'ʁ', 'eː', 'oː'];
function listen(btn) {
  const box = $('.unb', sheet); if (RC.sr) { recStop(true); btn.textContent = hearLbl(); return; }
  hush(); recStop(true); const o = cur(), r = RC.sr = new SR(); r.lang = 'de-DE'; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false; const lbl = hearLbl(); let done = 0; btn.textContent = L('Listening… say it', 'عم اسمعك… احكيها'); box.innerHTML = '';
  const want = cut(o.text.replace(/\(.*?\)|–|\//g, ' '));
  r.onresult = e => {
    let a = []; for (const x of e.results) { const alt = [...x].map(y => y.transcript); a = a.length ? a.flatMap(p => alt.slice(0, 3).map(q => p + ' ' + q)).slice(0, 9) : alt; }
    const best = a.map(t => [t, match(want, cut(t))]).sort((x, y) => y[1].reduce((s, v) => s + v, 0) - x[1].reduce((s, v) => s + v, 0))[0]; if (!best) return; const fin = e.results[e.results.length - 1].isFinal; if (fin) done = 1; understood(box, o, want, best[0].trim(), best[1], fin);
  };
  r.onerror = e => { if (e.error === 'aborted') return; done = 1; box.innerHTML = `<p class="und">${e.error === 'no-speech' ? L('I heard nothing. Move closer to the phone and try again.', 'ما سمعت شي. قرّب من الجوال وجرّب مرة تانية.') : e.error === 'network' ? L('This button needs internet, because Google is the one who understands the voice.', 'هالزر بده نت، لأن غوغل هو اللي بيفهم الصوت.') : e.error === 'language-not-supported' ? L('Your phone cannot understand spoken German.', 'جوالك ما عنده فهم للألماني بالصوت.') : micMsg(e.error)}</p>`; };
  r.onend = () => { if (RC.sr === r) RC.sr = null; btn.textContent = lbl; if (!done && !box.innerHTML) box.innerHTML = `<p class="und">${L('I heard nothing. Try again.', 'ما سمعت شي. جرّب مرة تانية.')}</p>`; };
  try { r.start(); } catch (e) { RC.sr = null; btn.textContent = lbl; }
}
function understood(box, o, want, got, ok, fin) {
  const n = ok.filter(x => x).length, all = n === want.length; const bad = want.findIndex((x, i) => !ok[i]); let tip = '';
  if (fin && !all) { const k = o.w.find(k => nrm(D.words[k].w) === want[bad][1]) || (o.w.length === 1 ? o.w[0] : null), w = k && D.words[k]; if (w && w.t) { let t = null; for (const h of HARD) { t = w.t.find(x => D.sndk[x[1]] === h && x[3] !== 'mark'); if (t) break; } tip = `<p class="tip">${L('Look at', 'ركّز على')} <bdi dir="ltr" class="ge">${esc(w.w)}</bdi>${t ? `. ${L('The letter', 'حرف')} <bdi dir="ltr" class="ge">${esc(t[0])}</bdi>: ${bidi(D.snd[t[1]][EN ? 3 : 1])}` : ''}.</p>`; } }
  box.innerHTML = `<div class="und">${fin ? `<div class="hd1">${all ? L('Every word was understood', 'انفهمت كلها') : n ? L(`${n} of ${want.length} words understood`, `انفهم ${n} من ${want.length}`) : L('Not understood yet', 'ما انفهمت لسا')}</div>` : ''}<div class="lst">${want.map((x, i) => `<span class="${ok[i] ? 'ok' : fin ? 'no' : ''}">${esc(x[0])}</span>`).join(' ')}</div>${fin && !all ? `<p>${L('The phone heard:', 'سمع الجوال:')} <bdi dir="ltr">${esc(got)}</bdi></p>${tip}` : ''}${fin && !all ? `<p class="tip" style="color:var(--soft);font-size:14px">${L('The phone can be wrong too, above all with a single word. Compare your voice above.', 'الجوال ممكن يغلط هو كمان، خصوصاً بكلمة لحالها. قارن صوتك فوق.')}</p>` : ''}</div>`;
}
function askMic(btn) {
  const f = btn.closest('form'), inp = $('input', f); if (!SR) { toast(L('Your phone cannot understand speech here. Type your question.', 'جوالك ما بيفهم الصوت هون. اكتب سؤالك.')); return; } if (RC.sr) { recStop(true); return; }
  hush(); const r = RC.sr = new SR(); r.lang = L('en-US', 'ar-LB'); r.interimResults = true; btn.style.color = 'var(--red)'; const old = inp.placeholder; inp.placeholder = L('Listening…', 'عم اسمعك…');
  r.onresult = e => { inp.value = [...e.results].map(x => x[0].transcript).join(' '); if (e.results[e.results.length - 1].isFinal) f.requestSubmit(); };
  r.onerror = e => { if (e.error !== 'aborted') toast(e.error === 'no-speech' ? L('I heard nothing.', 'ما سمعت شي.') : e.error === 'network' ? L('Speaking needs internet.', 'الصوت بده نت.') : micMsg(e.error)); }; r.onend = () => { if (RC.sr === r) RC.sr = null; btn.style.color = ''; inp.placeholder = old; };
  try { r.start(); } catch (e) { RC.sr = null; }
}

/* ---------- marks ---------- */
function mark(k, on) { if (on) me.mk[k] = me.mk[k] || Date.now(); else delete me.mk[k]; save(); $$('#page .w').forEach(e => { if (e.dataset.k === k) e.classList.toggle('mk', !!on); }); }
function openWord(k, o = {}) { if (!D.words[k]) return; if (!me.mk[k] && !D.words[k].l && !me.off[k]) mark(k, 1); open({ k, ...o }); const w = D.words[k]; if (!o.speak && w.a) then(say(w.a, 0, w.w, $('[data-a=sn]', sheet), root()), w); }
function openSent(i) { open({ i }); then(sayS(i, 0, $('[data-a=sn]', sheet), root()), D.sent[i]); }
let tt = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('is'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('is'), 4200); }

/* ---------- search ---------- */
function findPage() {
  path = '~f'; page.innerHTML = top(`<form class="asker" style="margin:4px 0;min-height:46px"><input id="fq" autocomplete="off" autocapitalize="off" enterkeyhint="search" placeholder="${L('German, English or Arabic', 'ألماني أو إنجليزي أو عربي')}" aria-label="${L('Look up a word', 'دوّر على كلمة')}"></form>`) + '<div id="fr"></div>'; const q = $('#fq'), r = $('#fr'); q.focus();
  q.oninput = () => {
    const s = q.value.trim(), n = nrm(s), a = AR(s); if (!s) { r.innerHTML = ''; return; } const ar = /[\u0600-\u06ff]/.test(s);
    const l = Object.entries(D.words).filter(([, w]) => !w.l).map(([k, w]) => { let v = 0; if (ar) { const x = AR(w.ar); v = x === a ? 9 : x.split(/[؛، ]+/).includes(a) ? 7 : x.includes(a) ? 3 : 0; } else { const g = nrm(w.w), e = w.en.toLowerCase(), t = s.toLowerCase(); v = g === n ? 10 : g.startsWith(n) ? 7 : e === t || e === 'to ' + t ? 8 : e.split(/[^a-z']+/).includes(t) ? 6 : g.includes(n) && n.length > 2 ? 4 : e.includes(t) && t.length > 2 ? 2 : 0; } return [k, w, v - w.w.length * .03 - (w.b ? .5 : 0)]; }).filter(x => x[2] > .9).sort((x, y) => y[2] - x[2]).slice(0, 40);
    r.innerHTML = l.length ? l.map(([k, w]) => `<div class="mw" data-k="${esc(k)}"><button class="pl" data-a="pw" aria-label="${L('Listen', 'اسمعها')}">${I.play}</button><div class="tx" data-a="ow"><b>${head1(k)}</b><small>${EN && !ar ? esc(w.en) : `${esc(w.en)} <bdi>${esc(w.ar)}</bdi>`}</small></div></div>`).join('') : '';
    const sn = ar ? as(false, () => seekS(s, 8)).map(x => x.i) : s.length > 2 ? D.sent.map((e, i) => [e, i]).filter(([e]) => e.a && e.de.filter(x => x.k !== undefined).length > 1 && (plain(e.de).toLowerCase().includes(s.toLowerCase()) || (e.en || '').toLowerCase().includes(s.toLowerCase()))).filter(([e], i, l) => l.findIndex(([x]) => plain(x.de) === plain(e.de)) === i).slice(0, 8).map(x => x[1]) : [];
    if (sn.length) r.innerHTML += `<div class="h5">${L('Sentences from your book', 'جمل من كتابك')}</div>${sn.map(i => row(i, ar)).join('')}`;
    if (!l.length && !sn.length) r.innerHTML = `<div class="mt"><b>${L('Not in your book', 'مو موجودة بكتابك')}</b>${L('Try another word, or a part of it.', 'جرّب كلمة تانية أو جزء منها.')}</div>`;
  };
}

/* ---------- every tap ---------- */
document.addEventListener('click', e => {
  const t = e.target; if (t === veil) { history.go(-stack.length); return; }
  const w = t.closest('.w'); if (w) { const c = w.closest('td[data-p]'); if (c && $$('.w', c).length > 1) openSent(+c.dataset.p); else openWord(w.dataset.k); return; }   // a sentence in a table opens as a whole
  const ph = t.closest('.ph'); if (ph) { openSent(+ph.dataset.p); return; }
  const g = t.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const b = t.closest('[data-a]'); if (!b) { const c = t.closest('td[data-p]'); if (c) openSent(+c.dataset.p); return; }
  const a = b.dataset.a, s = b.closest('.s'), o = stack[stack.length - 1];
  switch (a) {
    case 'back': if (history.length > 1 && path !== '') history.back(); else go(''); break;
    case 'ps': if (LIST.on) stopList(); then(sayS(+s.dataset.i, 0, b, $('.dd', s)), D.sent[+s.dataset.i]); break;
    case 'open': open({ i: +s.dataset.i }); break;
    case 'sp': open({ i: +s.dataset.i, speak: 1 }); break;
    case 'all': { const on = LIST.on; stopList(); hush(); if (!on) playList(b.closest('.lst')); break; }
    case 'stoplist': stopList(); hush(); break;
    case 'tslow': me.slow = me.slow ? 0 : 1; save(); barDraw(); break;
    case 'techo': me.echo = me.echo ? 0 : 1; save(); barDraw(); break;
    case 'tev': me.ev = me.ev ? 0 : 1; save(); barDraw(); break;
    case 'ev1': english(b.dataset.v, b, (o.k !== undefined ? D.words[o.k] : D.sent[o.i]).en); break;
    case 'lang': me.lang = EN ? 'ar' : 'en'; save(); EN = !EN; langNow(); route(); break;
    case 'ar': { const n = b.nextElementSibling; if (n && n.classList.contains('ar1')) n.remove(); else if (b.dataset.ar) b.insertAdjacentHTML('afterend', `<div class="ar1">${bidi(b.dataset.ar)}</div>`); break; }
    case 'show': solved(tq(b), 3); break;
    case 'chk': check(tq(b)); break;
    case 'um': { const q = b.closest('.tq'), x = q.gap || $('.gp', q), p = x.selectionStart, z = x.selectionEnd; x.setRangeText(b.dataset.v, p, z, 'end'); x.dispatchEvent(new Event('input', { bubbles: true })); x.focus(); break; }
    case 'pk': { const q = tq(b); if (!tried(q, b.dataset.v)) { (TR.b[q.k] = TR.b[q.k] || []).push(b.dataset.v); redraw(q); } break; }
    case 'ch': { const q = tq(b), l = TR.b[q.k] = TR.b[q.k] || []; l.push(+b.dataset.i); if (l.length < q.d.c.length || !tried(q, l.map(i => q.d.c[i]).join(' '))) redraw(q); break; }
    case 'un': { const q = tq(b); TR.b[q.k] = TR.b[q.k].filter(i => i !== +b.dataset.i); redraw(q); break; }
    case 'redo': { const x = b.closest('.try'), id = x.dataset.s; delete me.tr[id]; save(); for (const g of [TR.n, TR.b, TR.m]) for (const k of Object.keys(g)) if (k.startsWith(id + '.')) delete g[k]; hush(); x.innerHTML = tryBox(id, +x.dataset.b); x.scrollIntoView({ block: 'start', behavior: 'smooth' }); break; }
    case 'qa': { const q = b.parentElement, x = $('.ans', q); x.hidden = !x.hidden; q.classList.toggle('op', !x.hidden); b.setAttribute('aria-expanded', !x.hidden); break; }
    case 'done': { const id = b.dataset.s; if (me.done[id]) delete me.done[id]; else me.done[id] = Date.now(); save(); b.classList.toggle('is', !!me.done[id]); b.textContent = me.done[id] ? L('Done', 'خلصتها') : L('I finished this step', 'خلصت هالـ Step'); break; }
    case 'shback': history.back(); break;
    case 'mk': { const on = !me.mk[o.k]; mark(o.k, on); if (!on) me.off[o.k] = 1; else delete me.off[o.k]; save(); b.classList.toggle('is', on); b.textContent = on ? L('Marked yellow', 'معلّمة بالأصفر') : L('Mark it yellow', 'علّمها بالأصفر'); break; }
    case 'sn': case 'ss': { const c = cur(); recStop(true); then(say(c.a, a === 'ss', c.text, b, root()), o.k !== undefined ? D.words[o.k] : D.sent[o.i]); break; }
    case 'sm': speakOpen(); $('.spkbox', sheet).scrollIntoView({ block: 'center', behavior: 'smooth' }); record(); break;
    case 'p1': { const c = cur(); say(c.a, 0, c.text, b, root()); break; }
    case 'p2': if (AU.btn === b) hush(); else sing(RC.buf, [], b); break;
    case 'both': both(); break;
    case 'rec': record(); break;
    case 'hear': listen(b); break;
    case 'lt': { o.c = 'lt'; o.n = +b.dataset.n; $$('.lt', sheet).forEach(x => x.classList.toggle('sel', x === b)); $$('.chip', sheet).forEach(x => x.classList.remove('is')); showAns(o); break; }
    case 'chip': { o.c = b.dataset.c; $$('.chip', sheet).forEach(x => x.classList.toggle('is', x === b)); $$('.lt', sheet).forEach(x => x.classList.remove('sel')); showAns(o); break; }
    case 'ow': openWord(b.dataset.k || b.closest('[data-k]').dataset.k); break;
    case 'pw': { const w1 = D.words[b.closest('[data-k]').dataset.k]; then(say(w1.a, 0, w1.w, b, null), w1); break; }
    case 'unmk': { const r = b.closest('.mw'); mark(r.dataset.k, 0); me.off[r.dataset.k] = 1; save(); r.remove(); if (!mine().length) route(); break; }
    case 'prac': drill(mine().map(cardW)); break;
    case 'prl': { const x = b.closest('.lst'); drill($$('.s', x).map(r => cardS(+r.dataset.i)), path.split('/')[1]); break; }
    case 'pf': me.pf = +b.dataset.v; save(); pr.open = 0; practice(); break;
    case 'pc': cardSay(b); break;
    case 'pcs': { const c = pr.l[0]; if (c.i !== undefined) open({ i: c.i, speak: 1 }); else openWord(c.k, { speak: 1 }); break; }
    case 'reveal': pr.open = 1; practice(); break;
    case 'know': { const c = pr.l.shift(); if (!pr.seen.has(c)) pr.first++; if (!pr.sid) { mark(c.k, 0); me.off[c.k] = 1; save(); } pr.open = 0; practice(); break; }
    case 'notyet': { const c = pr.l.shift(); pr.seen.add(c); pr.l.push(c); if (pr.sid && c.k) { delete me.off[c.k]; mark(c.k, 1); } pr.open = 0; practice(); break; }
    case 'askmic': askMic(b); break;
    case 'claude': toClaude(b.dataset.q, b.dataset.s, o && o.k, 0, b.dataset.i); break;
    case 'copyq': toClaude(b.dataset.q, b.dataset.s, o && o.k, 1, b.dataset.i); break;
    case 'find': history.pushState({}, ''); findPage(); scrollTo(0, 0); break;
    case 'set': { const k = b.dataset.k; me[k] = k === 'ev' || k === 'sp' ? +b.dataset.v : b.dataset.v; save(); if (k === 'th') theme(); if (k === 'lang') { EN = me.lang !== 'ar'; langNow(); } const y0 = scrollY; route(); if (k !== 'lang') scrollTo(0, y0); if (k === 'sp') sayS(D.sent.findIndex(e => e.a && plain(e.de) === 'Ich lerne Deutsch.'), 0); break; }
    case 'getall': getAll(b); break;
    case 'wipe': if (b.dataset.sure) { me = { ...me, done: {}, mk: {}, off: {}, tr: {}, last: '0.1' }; save(); b.dataset.sure = ''; b.textContent = L('Deleted', 'انمسحوا'); } else { b.dataset.sure = 1; b.textContent = L('Sure? Tap again to delete them', 'متأكد؟ اكبس مرة تانية ليروحوا'); } break;
    case 'inst': if (inst) { inst.prompt(); inst.userChoice.then(() => { inst = null; route(); }); } break;
  }
});
function showAns(o) { const x = $('#sheet > .ans'); x.innerHTML = o.k !== undefined ? chip(o, o.c) : sentChip(o); const r = x.getBoundingClientRect(), h = sheet.getBoundingClientRect(); if (r.bottom > h.bottom || r.top > h.bottom - 60) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, i = $('input', f), q = i.value.trim(); if (!q) return; i.blur(); const box = f.parentElement.querySelector('.out'); if (!box) return;
  const k = f.dataset.w, si = f.dataset.i, en = isAr(q) ? false : EN || /\b(why|what|how|when|is|the|does)\b/i.test(q);
  if (k) {
    const a = AR(q), w = D.words[k]; const c = RX.pron.test(a) && w.t ? 'snd' : /مذكر|مونث|der|die|das|اداه|article|gender|masculine|feminine|neuter/.test(a) && w.r ? 'art' : /كبير|كابيتال|capital/.test(a) ? 'cap' : /شكل|نهاي|اخره|تغير|اصل|form|ending|change/.test(a) && w.f ? 'frm' : '';
    box.dir = en ? 'ltr' : 'rtl'; if (c) { box.innerHTML = as(en, () => chip({ k }, c) + claudeBtns(q, (D.sent[(D.fam[w.b || k] || [])[0]] || {}).s || '')); return; }
    const d = document.createElement('div'); answer(q + ' ' + w.w, '', d); box.innerHTML = /معن|شو يعني|mean/.test(a) ? `<p style="margin-top:12px"><b>${esc(as(en, () => mean(w)))}</b></p>` : ''; box.append(d); return;
  }
  if (si) { const x = D.sent[si]; if (x.o && /ترتيب|رقم|مكان|اول|اخر|order|position|place|verb|first|last|end\b|before|after/.test(AR(q))) { box.dir = en ? 'ltr' : 'rtl'; box.innerHTML = as(en, () => orderBox(x.o) + claudeBtns(q, x.s, si)); return; } answer(q, x.s, box, si); return; }
  answer(q, f.dataset.s || '', box);
});
addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) history.back(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { recStop(true); } });

/* ---------- colours, install, start ---------- */
function theme() { const t = me.th === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : me.th; document.documentElement.dataset.th = t; $('meta[name=theme-color]').content = t === 'dark' ? '#151B3E' : '#1D2B6B'; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
let inst = null; const standalone = () => matchMedia('(display-mode: standalone)').matches;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; if (D && path === '') route(); });
addEventListener('appinstalled', () => { inst = null; if (D && path === '') route(); });

async function start() {
  langNow(); theme();
  try { const j = f => fetch(f).then(r => r.json());[D, T] = await Promise.all([j('data.json'), j('times.json')]); } catch (e) { page.innerHTML = `<p class="boot">${L('I could not open the book. Check your internet and open the app again.', 'ما قدرت افتح الكتاب. شوف النت، وافتح التطبيق مرة تانية.')}</p>`; return; }
  D.byId = {}; D.steps.forEach(s => D.byId[s.id] = s); D.low = {}; for (const k of Object.keys(D.words)) { const l = k.toLowerCase(); if (!D.low[l] || k === l) D.low[l] = k; }
  D.short = Object.keys(D.words).filter(k => D.words[k].t && D.words[k].a).sort((a, b) => a.length - b.length || (a < b ? -1 : 1)); Object.assign(NUM, D.num || {});
  history.replaceState(null, ''); route();
}
start();
const sw = navigator.serviceWorker;
if (sw) {
  const had = !!sw.controller; let once = false;
  sw.addEventListener('controllerchange', () => { if (had && !once) { once = true; if (stack.length || LIST.on || RC.st) addEventListener('pagehide', () => { }); else location.reload(); } });
  sw.register('sw.js').then(r => addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => { }); })).catch(() => { });
}
