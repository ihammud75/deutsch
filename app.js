// كتابي الألماني
/* كتابي الألماني: the book, a real voice for every word, and an answer for every «ليش؟» */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const page = $('#page'), sheet = $('#sheet'), veil = $('#veil'), bar = $('#bar');
let D = null, T = {};

/* ---------- what stays on this phone ---------- */
const KEY = 'deutsch.v1';
let me = { last: '0.1', done: {}, mk: {}, th: 'auto', echo: 1, slow: 0, off: {} };
try { me = { ...me, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* first visit */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(me)); } catch (e) { /* storage is full or closed */ } };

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
  down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
};

/* ---------- text of the book ---------- */
const place = id => { const s = D.byId[id]; return s ? `Part ${s.part}، Step ${s.id}` : ''; };
const placeP = id => { const s = D.byId[id]; return s ? `${place(id)}، صفحة ${s.p}` : ''; };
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
const segA = a => seg(a, true);
function seg(a, ar) {
  let p = 0, h = '';
  for (const x of a) {
    if (typeof x === 'string') { h += ar ? lat(x) : nums(x, p); p += x.length; }
    else if (Array.isArray(x)) { h += x[1] === 'l' ? `<bdi dir="ltr">${esc(x[0])}</bdi>` : `<i class="${x[1]}">${nums(x[0], p)}</i>`; p += x[0].length; }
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
const url = id => (T[id.slice(0, 9)] && T[id.slice(0, 9)][4] ? 'b/' : 'a/') + id + '.ogg';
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
function phone(text, slow) {                               // the phone's own voice, only when the real one cannot be reached
  return new Promise(done => {
    if (!window.speechSynthesis) return done(false);
    const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = slow ? .6 : .9; u.onend = () => done(true); u.onerror = () => done(false); speechSynthesis.speak(u);
  });
}
/* kind: element with data-c places (sentence) or letters (word) */
async function say(id, slow, text, btn, root) {
  if (btn && AU.btn === btn) { hush(); return false; }
  hush(); const my = AU.n; actx();
  if (btn) { btn.classList.add('on1'); AU.btn = btn; }
  let b;
  try { b = await clip(id + (slow ? 's' : '')); } catch (e) {
    if (my !== AU.n) return false;
    const ok = await phone(text, slow); if (btn) btn.classList.remove('on1');
    if (!ok) toast(navigator.onLine ? 'هالصوت لسا ما وصل. جرّب بعد شوي.' : 'ما في نت، وهالصوت لسا مو محفوظ على جوالك.');
    return ok;
  }
  if (my !== AU.n) return false;
  const t = T[id], m = t && t[slow ? 3 : 2]; let L = [];
  if (root && m) {
    if (root.classList.contains('big')) { const e = $$('.lt', root); if (m.length === e.length + 1) L = e.map((x, i) => [x, m[i], m[i + 1]]).filter(x => x[2] > x[1]); }
    else {
      const e = $$('[data-c]', root);
      if (e.length === 1 && m.length && typeof m[0] === 'number' && root.dataset.one) L = [[e[0], 0, t[slow ? 1 : 0]]];
      else for (let i = 0; i < m.length; i += 4) { const x = e.find(y => +y.dataset.c < m[i + 1] && +y.dataset.e > m[i] && m[i] >= 0); if (x) L.push([x, m[i + 2], m[i + 3]]); }
    }
  }
  return sing(b, L, btn);
}
const sayS = (i, slow, btn, root) => { const s = D.sent[i]; if (root) root.dataset.one = s.de.filter(x => x.k !== undefined).length === 1 ? 1 : ''; return say(s.a, slow, plain(s.de), btn, root); };
const wait = ms => new Promise(r => setTimeout(r, ms));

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
    const ok = await sayS(+r.dataset.i, me.slow, $('.pl', r), $('.de', r));
    if (my !== LIST.n) return;
    if (!ok) return stopList();
    const t = T[D.sent[+r.dataset.i].a]; await wait(me.echo ? 700 + (t ? t[0] : 1200) * 1.5 : 500);
  }
  if (my === LIST.n) stopList();
}
function barDraw() {
  bar.hidden = false;
  bar.innerHTML = `<button class="ic" data-a="stoplist" aria-label="وقّف"><svg viewBox="0 0 24 24"><rect class="f" x="6" y="6" width="12" height="12" rx="1.500"/></svg></button><span>عم تسمع القائمة</span><button class="tg${me.slow ? ' is' : ''}" data-a="tslow" aria-pressed="${!!me.slow}">على مهل</button><button class="tg${me.echo ? ' is' : ''}" data-a="techo" aria-pressed="${!!me.echo}">وقت لتعيد</button>`;
}

/* ---------- pages ---------- */
const tabs = [['', I.book, 'الكتاب'], ['w', I.pen, 'كلماتي'], ['q', I.ask, 'اسأل']];
let path = null; const scr = {};
function drawTabs(p) { $('#tabs').innerHTML = tabs.map(([k, i, n]) => `<button data-go="${k}"${(p === k || (k === '' && (p[0] === 's' || p === 'o'))) ? ' aria-current="page"' : ''}>${i}${n}</button>`).join(''); }
const top = (h, right = '', back = true) => `<header class="top">${back ? `<button class="ic" data-a="back" aria-label="رجوع">${I.back}</button>` : '<i style="width:12px"></i>'}<h1>${h}</h1>${right}</header>`;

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
  const s = D.byId[me.last] || D.steps[0]; let h = `<div class="home"><div class="head"><h1>كتابي الألماني</h1><button class="ic" data-go="o" aria-label="الإعدادات">${I.gear}</button></div>
  <p class="sub">اكبس على أي كلمة: بتسمعها، وبتعرف ليش بتنلفظ هيك.</p>
  <button class="go" data-go="s/${s.id}"><span class="de">${esc(s.t)}</span><span class="ar">${esc(s.ar)}</span><span class="ln"><span>${placeP(s.id)}</span><span class="bt">${Object.keys(me.done).length || me.last !== '0.1' ? 'كمّل' : 'ابدأ'}</span></span></button>
  ${inst && !standalone() ? `<button class="inst" data-a="inst">${I.down}<b>حطه تطبيق على جوالك</b></button>` : ''}
  <button class="find" data-a="find">${I.find}<span>دوّر على كلمة</span></button>`;
  for (const p of D.parts) {
    h += `<div class="pt"><b>Part ${p.n} · ${esc(p.t)}</b><span>${esc(p.ar)}</span></div>`;
    for (const x of D.steps) if (x.part === p.n) h += `<button class="st${x.id === s.id ? ' now' : ''}" data-go="s/${x.id}"><span class="no">${x.id}</span><span class="nm"><b>${esc(x.t)}</b><i>${esc(x.ar)}</i></span>${me.done[x.id] ? `<span class="dn" aria-label="خلصتها">${I.ok}</span>` : `<span class="pn">${x.p}</span>`}</button>`;
  }
  return h + '<div style="height:24px"></div></div>';
}

const row = (i, ar) => { const s = D.sent[i]; return `<div class="s" data-i="${i}"><button class="pl" data-a="ps" aria-label="اسمعها">${I.play}</button><div class="tx" data-a="open"><div class="de">${s.r ? '<span class="star">★</span>' : ''}<span class="dd">${seg(s.de)}</span>${s.pl ? ` <span class="pls">${esc(s.pl)}</span>` : ''}</div><div class="en"${ar ? ' dir="rtl" style="text-align:right"' : ''}>${esc(ar ? s.ar : s.en)}</div></div><button class="mc" data-a="sp" aria-label="احكيها">${I.mic}</button></div>`; };
function stepPage(s) {
  let h = top(place(s.id), `<span class="pg">صفحة ${s.p}</span>`) + `<div class="sb"><h2>${esc(s.t)}</h2><p>${esc(s.de)}</p><p dir="rtl">${esc(s.ar)}</p></div>`;
  let bi = 0;
  const xp = s.x ? `<section class="xp"><h3>الشرح</h3>${s.x.map(l => `<p>${segA(l)}</p>`).join('')}</section>` : '';
  s.b.forEach((b, n) => {
    if (b.k === 'use') h += `<div class="ln1" data-a="ar" data-ar="${esc(b.ar || '')}"><b class="u">Use it to:</b> ${seg(b.r)}</div>${xp}`;
    else if (b.k === 'tip') h += `<div class="ln1" data-a="ar" data-ar="${esc(b.ar || '')}"><b class="u">Tip:</b> ${seg(b.r).replace(/^Tip:\s*/, '')}</div>`;
    else if (b.k === 'bul') h += b.i.map((r, j) => `<div class="bul" data-a="ar" data-ar="${esc((b.ar || [])[j] || '')}">${seg(r)}</div>`).join('');
    else if (b.k === 'head') h += `<div class="hd"><span>${esc(b.h)}</span></div>`;
    else if (b.k === 'table') h += `<div class="tw"><table><thead><tr>${b.h.map(x => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${b.w.map(r => `<tr>${r.map(c => `<td${c.p !== undefined ? ` data-p="${c.p}"` : ''}>${seg(c.c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    else if (b.k === 'try') h += `<div class="try"><div class="hd"><span>Try it</span></div>${b.i.map((q, j) => `<div class="tq"><div>${esc(q.n)}. ${seg(q.t)}</div><div class="a" data-b="${n}" data-j="${j}"><button class="sh" data-a="show">فرجيني الجواب</button></div></div>`).join('')}</div>`;
    else { const t = b.h || (b.k === 'words' ? 'Words' : b.k === 'examples' ? 'Examples' : 'Everyday chunks'); h += `<section class="lst"><div class="hd"><span>${esc(t)}</span><button class="all" data-a="all">${I.play}اسمعها كلها</button></div>${b.i.map(i => row(i)).join('')}</section>`; }
  });
  h += `<section class="why"><h3>ليش؟</h3><form class="asker" data-s="${s.id}"><input name="q" autocomplete="off" enterkeyhint="search" placeholder="اسأل عن أي شي بهالـ Step" aria-label="سؤالك"><button type="button" class="ic" data-a="askmic" aria-label="احكي سؤالك">${I.mic}</button></form><div class="out"></div>${(s.q || []).map((q, i) => qa(q[0], q[1], s.id, i)).join('')}</section>`;
  const i = D.steps.indexOf(s), nx = D.steps[i + 1];
  h += `<div class="nav"><button class="dn${me.done[s.id] ? ' is' : ''}" data-a="done" data-s="${s.id}">${me.done[s.id] ? 'خلصتها' : 'خلصت هالـ Step'}</button>${nx ? `<button class="nx" data-go="s/${nx.id}">الجاي: Step ${nx.id}</button>` : ''}</div>`;
  return h;
}
const qa = (q, a) => `<div class="qa"><button data-a="qa" aria-expanded="false"><span>${bidi(q)}</span></button><div class="ans" hidden>${a.map(l => `<p>${segA(l)}</p>`).join('')}</div></div>`;
const bidi = lat;

/* ---------- my words ---------- */
const mine = () => Object.entries(me.mk).filter(([k]) => D.words[k]).sort((a, b) => b[1] - a[1]).map(x => x[0]);
const head1 = k => { const w = D.words[k]; return (w.g ? `<i class="${w.g}">${w.g}</i> ` : '') + esc(w.w); };
function wordsPage() {
  const l = mine();
  if (!l.length) return top('كلماتي', '', false) + `<div class="mt"><b>لسا ما في كلمات</b>كل كلمة بتكبس عليها بالكتاب بتتعلّم بالأصفر، وبتلاقيها هون لترجع عليها.</div>`;
  return top('كلماتي', `<span class="pg">${l.length}</span>`, false) + `<div class="pad"><button class="wide" data-a="prac">تدرّب عليهم</button></div>` + l.map(k => `<div class="mw" data-k="${esc(k)}"><button class="pl" data-a="pw" aria-label="اسمعها">${I.play}</button><div class="tx" data-a="ow"><b>${head1(k)}</b><small>${esc(D.words[k].ar)}</small></div><button class="ic" data-a="unmk" aria-label="شيلها">${I.x}</button></div>`).join('') + '<div style="height:24px"></div>';
}
let pr = null;
function practice(next) {
  path = '~p'; if (!pr) { pr = { l: mine(), i: 0, open: 0 }; for (let i = pr.l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1));[pr.l[i], pr.l[j]] = [pr.l[j], pr.l[i]]; } }
  else if (next) { pr.i++; pr.open = 0; }
  if (pr.i >= pr.l.length) { pr = null; page.innerHTML = top('تدريب', '', true) + `<div class="mt"><b>خلصوا</b>مرقت على كل كلماتك.</div><div class="pad"><button class="wide" data-go="w">رجوع لكلماتي</button></div>`; return; }
  const k = pr.l[pr.i], w = D.words[k];
  page.innerHTML = top('تدريب', `<span class="pg">${pr.i + 1} من ${pr.l.length}</span>`) + `<div class="prac" data-k="${esc(k)}"><div class="crd"><b>${head1(k)}</b>${pr.open ? `<span class="a">${esc(w.ar)}</span><span class="e">${esc(w.en)}</span>` : ''}</div><div class="act"><button data-a="pw">${I.play}اسمع</button><button data-a="ow">${I.mic}احكيها</button></div><div class="nav" style="padding:14px 0 0">${pr.open ? `<button class="dn" data-a="know">صرت بعرفها</button><button class="nx" data-a="next">الجاي</button>` : `<button class="nx" data-a="reveal">شو معناها؟</button>`}</div></div>`;
  if (!pr.open) say(w.a, 0, w.w, null, null);
}

/* ---------- questions ---------- */
const AR = s => s.toLowerCase().normalize('NFC').replace(/[\u064B-\u0652\u0640]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ة/g, 'ه').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي');
const STOP = new Set('شو ليش كيف وين ايمت ايمتي ايمتا هي هو هاد هيك هون مع من علي عن في ما مو لا يعني كلمه الكلمه هالكلمه حرف جمله بالالماني الماني الماني مرات مره بين و او يا هل انه انو اذا عم بدي بقول بينقال بتنقال بيقولوا بتجي بيجي بيجوا تجي لما ازا هدول هالشي شي كل فيها فيه ولا بعمل اعمل بعرف بستخدم استخدم منستخدم الفرق فرق هلا لحالها لحاله دايما كان بكون بتكون بيكون انا انت معها معه'.split(' '));
const stem = w => { let x = w; if (x.length > 4) x = x.replace(/^(وال|بال|فال|كال|هال|عال|لل|ال)/, ''); if (x.length > 4) x = x.replace(/^(بت|بي|من|مت)/, ''); else if (x.length > 3) x = x.replace(/^[بو]/, ''); return x.length > 3 ? x.replace(/(ها|هن|هم|ين|ون|وا|ات|ه|ي)$/, '') : x; };
const toks = s => (AR(s).match(/[a-zäöüß']+|[\u0621-\u064A]+|\d+/g) || []).filter(w => !STOP.has(w)).flatMap(w => { if (/[\u0621-\u064A]/.test(w)) return [stem(w)]; const k = D.low[w], b = k && D.words[k].b; return b && D.words[b] ? [w, '=' + D.words[b].w.toLowerCase()] : k ? [w, '=' + w] : [w]; }).filter(Boolean);
let IDX = null, SDX = null;
const kind = q => { const a = AR(q); return /^\s*(ليش)/.test(a) ? 1 : /^\s*(ايمت)/.test(a) ? 2 : /الفرق/.test(a) ? 3 : /^\s*(كيف)/.test(a) ? 4 : /شو يعني|شو معن/.test(a) ? 5 : 0; };
const weigh = docs => { const df = {}; for (const d of docs) for (const w of new Set([...d.t, ...(d.b || [])])) df[w] = (df[w] || 0) + 1; return w => Math.log(1 + docs.length / (1 + (df[w] || 0))); };
function index() {
  if (IDX) return IDX; const docs = [];
  for (const s of D.steps) {
    (s.q || []).forEach(q => docs.push({ s: s.id, q: q[0], a: q[1], t: toks(q[0]), b: toks(q[1].map(plain).join(' ')), k: kind(q[0]) }));
    if (s.x) docs.push({ s: s.id, q: s.ar, a: s.x, t: toks(s.ar + ' ' + s.t.replace(/[^\x00-\x7F]/g, '') + ' ' + s.de), b: toks(s.x.map(plain).join(' ')), k: 0, x: 1 });
  }
  for (const [k, r] of Object.entries(D.rules)) if (D.ruleq[k]) docs.push({ s: r[2], q: D.ruleq[k], a: [r[1]], t: toks(D.ruleq[k]), b: toks(plain(r[1])), k: kind(D.ruleq[k]) });
  return IDX = { docs, idf: weigh(docs) };
}
function near(a, b) { if (a === b) return 1; if (a[0] === '=' || b[0] === '=') return 0; const n = Math.min(a.length, b.length); if (n < 3 || /[a-z]/.test(a)) return 0; if (a.startsWith(b) || b.startsWith(a)) return .75; if (n < 4) return 0; let i = 0; while (i < n && a[i] === b[i]) i++; return i >= n - 1 ? .5 : 0; }
const best = (a, l) => { let m = 0; for (const b of l) { const v = near(a, b); if (v > m) m = v; if (m === 1) break; } return m; };
function seek(q, sid) {
  const w = toks(q), x = index(), kq = kind(q); if (!w.length) return [];
  const all = w.reduce((s, a) => s + x.idf(a) * (a[0] === '=' ? .6 : 1), 0);
  return x.docs.map(d => {
    let v = 0; for (const a of w) v += x.idf(a) * (a[0] === '=' ? .6 : 1) * Math.max(best(a, d.t) * (d.x ? .9 : 1), best(a, d.b) * (d.x ? .6 : .42));
    if (!d.x) v /= 1 + Math.max(0, d.t.length - w.length) * .035; if (d.x && v / all > .8) v *= 1.3; if (kq && d.k === kq) v *= 1.12; if (d.s === sid) v *= 1.2; return { ...d, v, r: v / all };
  }).filter(d => d.v > 1.5 && d.r > .2).sort((a, b) => b.v - a.v).slice(0, 5);
}
function seekS(q, n = 4) {                                  // sentences of the book by their Arabic meaning
  if (!SDX) { const seen = new Set(); const l = []; D.sent.forEach((e, i) => { const t = plain(e.de); if (!e.ar || !e.a || seen.has(t)) return; seen.add(t); l.push({ i, t: toks(e.ar), one: e.de.filter(x => x.k !== undefined).length < 2 }); }); SDX = { l, idf: weigh(l) }; }
  const w = toks(q.replace(/كيف|بقول|بقولو?ا?|بينقال|بالألماني|بالالماني|شو|يعني/g, ' ')); if (!w.length) return [];
  const all = w.reduce((s, a) => s + SDX.idf(a), 0);
  return SDX.l.map(d => { let v = 0; for (const a of w) v += SDX.idf(a) * best(a, d.t); return { i: d.i, r: v / all / (1 + Math.max(0, d.t.length - w.length) * .06) }; }).filter(d => d.r > .42).sort((a, b) => b.r - a.r).slice(0, n);
}
function wordsIn(q) { const r = []; for (const m of q.matchAll(/[A-Za-zÄÖÜäöüß][A-Za-zÄÖÜäöüß'-]*/g)) { const k = D.words[m[0]] ? m[0] : D.low[m[0].toLowerCase()]; if (k && m[0].length > 1 && !r.includes(k)) r.push(k); } return r; }
function answer(q, sid, box) {
  const wa = wordsIn(q), r = seek(q, sid), b0 = r[0], a = AR(q); let h = '';
  const pron = /لفظ|تنقرا|بتنقر|صوت|طويل|قصير|تشديد|بينقر|تنطق|نسمع|اخره? هيك|اخرها هيك/.test(a), art = /مذكر|مونث|محايد|اداه|جنس/.test(a) || /ليش.*(der|die|das)/.test(a);
  const ws = wa.length > 2 ? [] : wa.filter(k => pron ? D.words[k].t && k.length > 1 && !['der', 'die', 'das'].includes(k) : art ? D.words[k].r : k.length > 3).slice(0, 2);
  const how = /كيف (بقول|بينقال|منقول|بيقول|بتنقال|احكي|بحكي)|بالالماني/.test(a) && !ws.length, say1 = how || (!ws.length && (!b0 || b0.r < .5)) ? seekS(q) : [];
  const sure = b0 && b0.r > .5 && !(how && say1.length);
  if (ws.length && (pron || art || !sure)) h += ws.map(k => `<div class="box"><h4><bdi dir="ltr">${head1(k)}</bdi><span>${esc(D.words[k].ar)}</span></h4>${pron ? whySound(k) : art && D.words[k].r ? `<p>${segA(D.words[k].r)}</p>` : ''}<button class="src" data-a="ow" data-k="${esc(k)}">افتح الكلمة</button></div>`).join('');
  if (say1.length) h += `<div class="box in"><h4>هيك بتنقال</h4>${say1.map(x => row(x.i, 1)).join('')}</div>`;
  const op = i => i === 0 && sure && !(ws.length && pron);
  h += r.map((d, i) => `<div class="qa${op(i) ? ' op' : ''}"><button data-a="qa" aria-expanded="${op(i)}"><span>${bidi(d.q)}</span></button><div class="ans"${op(i) ? '' : ' hidden'}>${d.a.map(l => `<p>${segA(l)}</p>`).join('')}<p><button class="src" data-go="s/${d.s}">${placeP(d.s)}</button></p></div></div>`).join('');
  h += `<div class="box"><p>${h ? 'مو هاد قصدك؟' : 'ما لقيت جواب جاهز لهالسؤال.'} ابعته لكلود، ومعه مكانك بالكتاب.</p><div class="two"><button data-a="claude" data-q="${esc(q)}" data-s="${sid || ''}">ابعته لكلود</button><button data-a="copyq" data-q="${esc(q)}" data-s="${sid || ''}">انسخه</button></div></div>`;
  box.innerHTML = h;
}
function askText(q, sid, k) {
  const w = k && D.words[k];
  return `سؤال من كتابي الألماني «German A1 Step by Step»${sid ? `، ${placeP(sid)} (${D.byId[sid].t})` : ''}.${w ? `\nالكلمة: ${w.g ? w.g + ' ' : ''}${w.w} = ${w.en}.` : ''}\nسؤالي: ${q}\n\nجاوبني بالعربي السوري، مختصر، ومع مثال واحد. أنا مبتدئ من الصفر.`;
}
async function toClaude(q, sid, k, copy) {
  const text = askText(q, sid, k);
  if (!copy && navigator.share) { try { await navigator.share({ text }); return; } catch (e) { if (e.name === 'AbortError') return; } }
  try { await navigator.clipboard.writeText(text); toast('انتسخ. افتح كلود والصقه.'); } catch (e) { toast('ما قدرت انسخه.'); }
}
function askPage() {
  return top('اسأل', '', false) + `<div class="why" style="padding-top:8px"><form class="asker"><input name="q" autocomplete="off" enterkeyhint="search" placeholder="متلاً: ليش Handy بتنلفظ هيك؟" aria-label="سؤالك"><button type="button" class="ic" data-a="askmic" aria-label="احكي سؤالك">${I.mic}</button></form><div class="out"></div>${D.steps.filter(s => s.q).map(s => `<div class="h5" style="padding:22px 0 0">${place(s.id)}: ${esc(s.ar)}</div>${s.q.map(q => qa(q[0], q[1])).join('')}`).join('')}</div>`;
}

/* ---------- settings ---------- */
function setPage() {
  const s3 = (k, a) => `<div class="seg3">${a.map(([v, n]) => `<button data-a="set" data-k="${k}" data-v="${v}" class="${String(me[k]) === String(v) ? 'is' : ''}">${n}</button>`).join('')}</div>`;
  return top('الإعدادات') + `<div class="set"><h3>لون التطبيق</h3>${s3('th', [['auto', 'متل الجوال'], ['light', 'فاتح'], ['dark', 'داكن']])}
  <h3>الصوت بلا نت</h3><p>كل صوت بتسمعه بينحفظ لحاله. وفيك تنزّلهم كلهم مرة وحدة، حوالي ${D.mb || 45} ميغا.</p><button class="wide se" data-a="getall" style="margin-top:10px">نزّل كل الأصوات</button><div class="prog" hidden><i></i></div>
  <h3>كلماتي وتقدمي</h3><p>محفوظين على هالجوال بس. ما بيطلعوا لمكان.</p><button class="wide se" data-a="wipe" style="margin-top:10px">امسح كلماتي وتقدمي</button>
  <h3>عن التطبيق</h3><p>الكتاب: German A1 Step by Step. الصوت الألماني: Thorsten Müller (CC0)، من مشروع Piper. لفظك بيتسجل على جوالك بس، ما بينبعت لمكان. إلا زر «فهمتك؟»: المتصفح بيبعت صوتك لغوغل ليحوله لكلام مكتوب.</p></div>`;
}
async function getAll(btn) {
  const ids = Object.keys(T).flatMap(k => [k, k + 's']), p = $('.prog'), b = $('i', p); let n = 0, bad = 0; p.hidden = false; btn.disabled = true;
  const work = async () => { while (ids.length) { const id = ids.pop(); try { const r = await fetch(url(id)); if (!r.ok) bad++; else await r.arrayBuffer(); } catch (e) { bad++; } n++; b.style.width = n / (n + ids.length) * 100 + '%'; btn.textContent = `${n} من ${n + ids.length}`; } };
  await Promise.all([1, 2, 3, 4, 5, 6].map(work)); btn.disabled = false; btn.textContent = bad ? `ضل ${bad}، كمّل` : 'كلهم صاروا على جوالك';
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
const shTop = m => `<div class="sht"><button class="ic" data-a="shback" aria-label="${stack.length > 1 ? 'رجوع' : 'سكّر'}">${stack.length > 1 ? I.back : I.x}</button>${m}</div>`;
const act = `<div class="act"><button class="pr" data-a="sn">${I.play}اسمع</button><button data-a="ss">${I.slow}على مهل</button><button data-a="sm">${I.mic}احكيها</button></div><div class="spkbox"></div>`;

function letters(w) {
  return `<div class="big">${w.t.map((t, i) => { const v = D.vow[t[1]], r = t[3], weak = r[0] === 'e' && r[1] === '_' && r !== 'e_acc' && r !== 'e_en_word'; const lo = v && (D.lng[t[1]] || ['ei', 'au', 'eu', 'dbl_v', 'h_long'].includes(r)), dot = v && !lo && !weak && !['er_end', 'er_mid', 'r_a'].includes(r); return r === 'mark' ? `<button class="lt" tabindex="-1"><b>${esc(t[0])}</b><span class="m"></span><small>&nbsp;</small></button>` : `<button class="lt${lo ? ' lo' : dot ? ' kz' : ''}${t[2] ? ' sts' : ''}${t[5] ? ' ex' : ''}${weak ? ' weak' : ''}" data-a="lt" data-n="${i}"><b>${esc(t[0])}</b><span class="m"></span><small>${esc(D.snd[t[1]][0]) || '–'}</small></button>`; }).join('')}</div><p class="key"><i class="kl"></i> طويل <i class="kd"></i> قصير <span class="kr"><i class="kl"></i> الأحمر عليه التشديد</span></p><p class="key">${w.t.some(t => t[5]) ? '<b class="kx">!</b> هالحرف عكس القاعدة. اكبس عليه ليقلك ليش.' : 'اكبس على أي حرف ليقلك ليش.'}</p>`;
}
function wordSheet(o) {
  const w = D.words[o.k], m = !!me.mk[o.k], b = w.b && D.words[w.b]; const c = [];
  if (w.t) c.push(['snd', 'ليش بتنلفظ هيك؟']); if (w.r) c.push(['art', `ليش ${w.g}؟`]); if (w.f || w.n) c.push(['frm', 'ليش هالشكل؟']); if (/^[A-ZÄÖÜ]/.test(w.w) && !w.l) c.push(['cap', 'ليش حرف كبير؟']);
  const f = D.fam[w.b || o.k] || [], ex = pick(f, o.k);
  return shTop(`<button class="mkb${m ? ' is' : ''}" data-a="mk">${m ? 'معلّمة بالأصفر' : 'علّمها بالأصفر'}</button>`) + (w.t ? letters(w) : `<div class="ph1"><span class="dd">${esc(w.w)}</span></div>`) + act
    + `<div class="mean"><div class="a">${esc(w.ar)}</div><div class="e">${esc(w.en)}</div>${w.g ? `<div class="g"><i class="${w.g}">${w.g}</i> ${esc(w.w)}${w.pl && w.pl !== '-' ? ` <span class="pls">الجمع: ${esc(plural(w))}</span>` : w.pl === '-' ? ' <span class="pls">الجمع نفس الشكل</span>' : ''}</div>` : ''}${b && b.w !== w.w ? `<div class="g"><span class="pls">أصلها</span> <span class="w" data-k="${esc(w.b)}" data-c="0" data-e="1">${esc(b.w)}</span></div>` : ''}</div>`
    + `<div class="chips">${c.map(([k, n]) => `<button class="chip${o.c === k ? ' is' : ''}" data-a="chip" data-c="${k}">${bidi(n)}</button>`).join('')}<button class="chip${o.c === 'ask' ? ' is' : ''}" data-a="chip" data-c="ask">سؤال تاني</button></div><div class="ans">${o.c ? chip(o, o.c) : ''}</div>`
    + (ex.length ? `<div class="h5">وين بتلاقيها بالكتاب</div>${ex.map(i => row(i) + `<button class="pls1" data-go="s/${D.sent[i].s}">${placeP(D.sent[i].s)}</button>`).join('')}` : '');
}
function plural(w) {
  const p = w.pl, b = w.w; if (!p) return ''; if (!/^[-¨]/.test(p)) return 'die ' + p;
  let s = b, e = p.replace('¨', '').replace('-', ''); if (p.includes('¨')) { const m = [...b.matchAll(/au|[aou]/gi)], u = { a: 'ä', o: 'ö', u: 'ü', A: 'Ä', O: 'Ö', U: 'Ü', au: 'äu', Au: 'Äu' }; const x = m[m.length - 1]; if (x) s = b.slice(0, x.index) + u[x[0]] + b.slice(x.index + x[0].length); }
  return 'die ' + s + e;
}
function pick(f, k) {                                      // sentences first, the very same form first
  const l = f.filter(i => D.sent[i].de.filter(x => x.k !== undefined).length > 1 && D.sent[i].g !== 'w' && D.sent[i].a); const has = i => D.sent[i].de.some(x => x.k === k);
  return [...l.filter(has), ...l.filter(i => !has(i))].slice(0, 4);
}
const fill = (a, t) => a.map(x => Array.isArray(x) && x[1] === 'l' && 'gpl'.includes(x[0]) && x[0].length === 1 ? { g: [t[0], 'l'], p: D.words[t[4]] ? { k: t[4], t: t[4] } : [t[4] || '', 'l'], l: [D.snd[t[1]][0], 'l'] }[x[0]] : x);
const ttl = (r, t) => r[0].replace('{l}', D.snd[t[1]][0]).replace('{g}', t[0]).replace('{p}', t[4] || '');
function whyLetter(w, n, k) {
  const t = w.t[n], r = D.rules[t[3]], ex = D.rules['x:' + k.toLowerCase()]; const own = t[5] && ex && ['long_x', 'short_x', 'long_sch', 'ch_fr'].includes(t[3]);
  return `<h4><bdi dir="ltr">${esc(t[0])}</bdi><span>${bidi(ttl(r, t))}</span>${t[5] ? '<span class="tag">عكس القاعدة</span>' : ''}</h4><p>${segA(fill(r[1], t))}${own ? ' ' + segA(ex) : ''}</p>`;
}
const DULL = new Set(['plain', 'dbl_c', 's_s', 'r_start', 'mark', 'unstr', 'suffix', 'h', 'r_coda', 'w', 'j']);
function whySound(k) {
  const w = D.words[k]; if (!w.t) return ''; const l = w.t.map((t, i) => [t, i]).filter(([t]) => t[5] || !DULL.has(t[3])); l.sort((a, b) => (b[0][5] || 0) - (a[0][5] || 0) || a[1] - b[1]);
  const seen = new Set(), u = l.filter(([t]) => { const s = t[3] + t[0].toLowerCase(); if (seen.has(s)) return false; seen.add(s); return true; }).slice(0, 5);
  return (u.length ? u.map(([, i]) => `<div class="row">${whyLetter(w, i, k)}</div>`).join('') : '<p>كل حرف هون بينلفظ متل ما هو، ما في شي غريب.</p>') + (w.z ? `<div class="row"><h4>التشديد</h4><p>${segA(w.z[0])}</p></div>` : '');
}
function alike(t, k) {
  const r = [], f = new Set([D.words[k].b || k]); for (const x of D.short) { const w = D.words[x]; if (f.has(w.b || x)) continue; if (w.t.some(y => y[3] === t[3] && y[0].toLowerCase() === t[0].toLowerCase() && (t[3] !== 'hard' || y[1] === t[1]))) { r.push(x); f.add(w.b || x); if (r.length > 3) break; } } return r;
}
function chip(o, c) {
  const w = D.words[o.k]; const src = s => s ? `<button class="src" data-go="s/${s}">القاعدة بكتابك: ${placeP(s)}</button>` : '';
  if (c === 'snd') return `<div class="box">${whySound(o.k)}</div>`;
  if (c === 'art') return `<div class="box"><p>${segA(w.r)}</p>${src('10')}</div>`;
  if (c === 'frm') return `<div class="box">${w.n ? `<p>${segA(w.n)}</p>` : ''}${w.f ? `<p>${segA(w.f[0])}</p>${src(w.f[1])}` : ''}</div>`;
  if (c === 'cap') return `<div class="box"><p>${['Sie', 'Ihr', 'Ihre', 'Ihren', 'Ihnen'].includes(w.w) ? 'لأنها الرسمية، «حضرتك». الحرف الكبير هو اللي بيفرقها عن اللي بمعنى هي أو هنن أو إنتو.' : w.g ? 'لأنها اسم. بالألماني كل اسم شخص أو شي أو فكرة حرفه الأول كبير، وين ما كان بالجملة.' : 'لأنها اسم علم (شخص، بلد، لغة، أو شركة).'}</p>${src('1')}</div>`;
  if (c === 'ask') return `<div class="box"><p>اكتب سؤالك عن <bdi dir="ltr">${esc(w.w)}</bdi>، أو احكيه.</p><form class="asker" data-w="${esc(o.k)}" style="background:var(--paper)"><input name="q" autocomplete="off" enterkeyhint="search" placeholder="ليش…" aria-label="سؤالك"><button type="button" class="ic" data-a="askmic" aria-label="احكي سؤالك">${I.mic}</button></form><div class="out"></div></div>`;
  if (c === 'lt') { const t = w.t[o.n], a = alike(t, o.k); return `<div class="box">${whyLetter(w, o.n, o.k)}<p class="lk">صوتها: ${bidi(D.snd[t[1]][1])}.</p>${a.length ? `<p class="lk">متلها: ${a.map(x => `<span class="w" data-k="${esc(x)}">${esc(D.words[x].w)}</span>`).join('، ')}</p>` : ''}${t[3] === 'plain' ? '' : src(D.rules[t[3]][2])}</div>`; }
  return '';
}
const sm = s => (s || '').replace(/\(.*?\)/g, '').split(/[؛،]/)[0].trim();
function sentSheet(o) {
  const s = D.sent[o.i], ws = s.de.filter(x => x.k !== undefined);
  return shTop('') + `<div class="ph1"><span class="dd">${seg(s.de)}</span></div>` + act + `<div class="mean">${s.ar ? `<div class="a">${esc(s.ar)}</div>` : ''}<div class="e">${esc(s.en)}</div></div>`
    + (ws.length ? `<div class="h5">كلمة كلمة</div><div class="wbw">${ws.map(x => `<button data-a="ow" data-k="${esc(x.k)}"><b>${esc(tx(x.t))}</b><small>${esc(sm((D.words[x.k] || {}).ar))}</small></button>`).join('')}</div>` : '')
    + (s.s ? `<button class="pls1" style="padding-top:16px" data-go="s/${s.s}">${placeP(s.s)}</button>` : '');
}

/* ---------- his own voice ---------- */
const RC = { st: null, mr: null, buf: null, raf: 0, sr: null, n: 0 };
const cur = () => { const o = stack[stack.length - 1]; if (o.k !== undefined) { const w = D.words[o.k]; return { a: w.a, text: w.w, w: [o.k] }; } const s = D.sent[o.i]; return { a: s.a, text: plain(s.de), w: s.de.filter(x => x.k !== undefined).map(x => x.k) }; };
const root = () => $('.big', sheet) || $('.dd', sheet);
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
function speakOpen() {
  const b = $('.spkbox', sheet); if (!b || b.firstChild) return; RC.buf = null;
  b.innerHTML = `<div class="spk"><div class="lane"><button class="pl" data-a="p1" aria-label="صوت الكتاب">${I.play}</button><canvas class="c1"></canvas><span class="nm">الكتاب</span></div><div class="lane me"><span class="hint">صوتك بيطلع هون، تحت صوت الكتاب</span></div><div class="rec"><button class="mic" data-a="rec" aria-label="سجّل صوتك">${I.mic}</button><p class="rt">اكبس واحكيها. بيوقف لحاله لما تسكت.</p></div>${SR ? `<div class="two"><button data-a="hear">فهمتك؟ خلي الجوال يسمعك</button></div>` : ''}<div class="unb"></div></div>`;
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
const micMsg = e => e && (e.name === 'NotAllowedError' || e === 'not-allowed' || e === 'service-not-allowed') ? 'الميكروفون مسكّر لهالتطبيق. من إعدادات الجوال: Apps، بعدها Chrome، بعدها Permissions، بعدها Microphone، واختار Allow.' : 'ما قدرت افتح الميكروفون. سكّر أي تطبيق عم يستخدمه، وجرّب مرة تانية.';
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
  const ch = []; RC.st = st; const mr = RC.mr = new MediaRecorder(st); mr.ondataavailable = e => ch.push(e.data); m.classList.add('live'); p.textContent = 'عم اسمعك… احكي هلأ.';
  mr.onstop = async () => { p.textContent = 'لحظة…'; try { const b = await c.decodeAudioData(await new Blob(ch, { type: mr.mimeType }).arrayBuffer()); mineIs(trim(b)); } catch (e) { p.textContent = 'ما طلع صوت. جرّب مرة تانية.'; } };
  mr.start(); const t0 = performance.now(); let said = 0, quiet = 0, fl = .004, last = t0;
  const max = Math.max(4000, ((T[cur().a] || [1500])[0]) * 4 + 2500);
  const tick = now => {
    if (my !== RC.n) return; an.getFloatTimeDomainData(d); let s = 0; for (const v of d) s += v * v; const v = Math.sqrt(s / d.length); if (now - t0 < 250) fl = Math.max(fl, v * 1.2);
    m.style.setProperty('--v', Math.min(1, v * 9)); const on = v > Math.max(.012, Math.min(fl * 2.2, .05)); if (on) { said += now - last; quiet = 0; } else if (said > 120) quiet += now - last; last = now;
    if ((said > 120 && quiet > 1000) || now - t0 > max) { recStop(false); return; } RC.raf = requestAnimationFrame(tick);
  }; RC.raf = requestAnimationFrame(tick);
}
function mineIs(t) {
  const p = $('.rt', sheet), l = $('.lane.me', sheet); if (!l) return; if (!t) { p.textContent = 'ما سمعت صوتك. قرّب من الجوال وجرّب مرة تانية.'; return; }
  RC.buf = part(t); RC.t = t; l.innerHTML = `<button class="pl" data-a="p2" aria-label="صوتك">${I.play}</button><canvas class="c2"></canvas><span class="nm">إنت</span>`;
  clip(cur().a).then(b => { const x = trim(b); RC.len = Math.max(x ? x.e.length : 0, t.e.length); wave($('.c1', sheet), x, 'navy'); wave($('.c2', sheet), t, 'me'); if (x) { const q = t.e.length / x.e.length; p.textContent = q > 1.9 ? 'إنت أبطأ بكتير من الكتاب، وهاد طبيعي بالأول. اسمع التنين ورا بعض.' : q < .55 ? 'إنت أسرع بكتير من الكتاب. جرّب على مهلك.' : 'اسمع التنين ورا بعض، وقارن.'; } }).catch(() => wave($('.c2', sheet), t, 'me'));
  const tw = $('.two', sheet); if (!$('[data-a=both]', sheet)) { const b = `<button data-a="both">التنين ورا بعض</button>`; tw ? tw.insertAdjacentHTML('afterbegin', b) : $('.rec', sheet).insertAdjacentHTML('afterend', `<div class="two">${b}</div>`); }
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
  const box = $('.unb', sheet); if (RC.sr) { recStop(true); btn.textContent = 'فهمتك؟ خلي الجوال يسمعك'; return; }
  hush(); recStop(true); const o = cur(), r = RC.sr = new SR(); r.lang = 'de-DE'; r.maxAlternatives = 5; r.interimResults = true; r.continuous = false; const lbl = 'فهمتك؟ خلي الجوال يسمعك'; let done = 0; btn.textContent = 'عم اسمعك… احكيها'; box.innerHTML = '';
  const want = cut(o.text.replace(/\(.*?\)|–|\//g, ' '));
  r.onresult = e => {
    let a = []; for (const x of e.results) { const alt = [...x].map(y => y.transcript); a = a.length ? a.flatMap(p => alt.slice(0, 3).map(q => p + ' ' + q)).slice(0, 9) : alt; }
    const best = a.map(t => [t, match(want, cut(t))]).sort((x, y) => y[1].reduce((s, v) => s + v, 0) - x[1].reduce((s, v) => s + v, 0))[0]; if (!best) return; const fin = e.results[e.results.length - 1].isFinal; if (fin) done = 1; understood(box, o, want, best[0].trim(), best[1], fin);
  };
  r.onerror = e => { if (e.error === 'aborted') return; done = 1; box.innerHTML = `<p class="und">${e.error === 'no-speech' ? 'ما سمعت شي. قرّب من الجوال وجرّب مرة تانية.' : e.error === 'network' ? 'هالزر بده نت، لأن غوغل هو اللي بيفهم الصوت.' : e.error === 'language-not-supported' ? 'جوالك ما عنده فهم للألماني بالصوت.' : micMsg(e.error)}</p>`; };
  r.onend = () => { if (RC.sr === r) RC.sr = null; btn.textContent = lbl; if (!done && !box.innerHTML) box.innerHTML = '<p class="und">ما سمعت شي. جرّب مرة تانية.</p>'; };
  try { r.start(); } catch (e) { RC.sr = null; btn.textContent = lbl; }
}
function understood(box, o, want, got, ok, fin) {
  const n = ok.filter(x => x).length, all = n === want.length; const bad = want.findIndex((x, i) => !ok[i]); let tip = '';
  if (fin && !all) { const k = o.w.find(k => nrm(D.words[k].w) === want[bad][1]) || (o.w.length === 1 ? o.w[0] : null), w = k && D.words[k]; if (w && w.t) { let t = null; for (const h of HARD) { t = w.t.find(x => D.sndk[x[1]] === h && x[3] !== 'mark'); if (t) break; } tip = `<p class="tip">ركّز على <bdi dir="ltr">${esc(w.w)}</bdi>${t ? `. حرف <bdi dir="ltr">${esc(t[0])}</bdi>: ${bidi(D.snd[t[1]][1])}` : ''}.</p>`; } }
  box.innerHTML = `<div class="und">${fin ? `<div class="hd1">${all ? 'انفهمت كلها' : n ? `انفهم ${n} من ${want.length}` : 'ما انفهمت لسا'}</div>` : ''}<div class="lst">${want.map((x, i) => `<span class="${ok[i] ? 'ok' : fin ? 'no' : ''}">${esc(x[0])}</span>`).join(' ')}</div>${fin && !all ? `<p>سمع الجوال: <bdi dir="ltr">${esc(got)}</bdi></p>${tip}` : ''}${fin && !all ? '<p class="tip" style="color:var(--soft);font-size:14px">الجوال ممكن يغلط هو كمان، خصوصاً بكلمة لحالها. قارن صوتك فوق.</p>' : ''}</div>`;
}
function askMic(btn) {
  const f = btn.closest('form'), inp = $('input', f); if (!SR) { toast('جوالك ما بيفهم الصوت هون. اكتب سؤالك.'); return; } if (RC.sr) { recStop(true); return; }
  hush(); const r = RC.sr = new SR(); r.lang = 'ar-LB'; r.interimResults = true; btn.style.color = 'var(--red)'; const old = inp.placeholder; inp.placeholder = 'عم اسمعك…';
  r.onresult = e => { inp.value = [...e.results].map(x => x[0].transcript).join(' '); if (e.results[e.results.length - 1].isFinal) f.requestSubmit(); };
  r.onerror = e => { if (e.error !== 'aborted') toast(e.error === 'no-speech' ? 'ما سمعت شي.' : e.error === 'network' ? 'الصوت بده نت.' : micMsg(e.error)); }; r.onend = () => { if (RC.sr === r) RC.sr = null; btn.style.color = ''; inp.placeholder = old; };
  try { r.start(); } catch (e) { RC.sr = null; }
}

/* ---------- marks ---------- */
function mark(k, on) { if (on) me.mk[k] = me.mk[k] || Date.now(); else delete me.mk[k]; save(); $$('#page .w').forEach(e => { if (e.dataset.k === k) e.classList.toggle('mk', !!on); }); }
function openWord(k, o = {}) { if (!D.words[k]) return; if (!me.mk[k] && !D.words[k].l && !me.off[k]) mark(k, 1); open({ k, ...o }); const w = D.words[k]; if (!o.speak && w.a) say(w.a, 0, w.w, $('[data-a=sn]', sheet), root()); }
let tt = 0; function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('is'); clearTimeout(tt); tt = setTimeout(() => e.classList.remove('is'), 4200); }

/* ---------- search ---------- */
function findPage() {
  path = '~f'; page.innerHTML = top(`<form class="asker" style="margin:4px 0;min-height:46px"><input id="fq" autocomplete="off" autocapitalize="off" enterkeyhint="search" placeholder="ألماني أو إنجليزي أو عربي" aria-label="دوّر على كلمة"></form>`) + '<div id="fr"></div>'; const q = $('#fq'), r = $('#fr'); q.focus();
  q.oninput = () => {
    const s = q.value.trim(), n = nrm(s), a = AR(s); if (!s) { r.innerHTML = ''; return; } const ar = /[\u0600-\u06ff]/.test(s);
    const l = Object.entries(D.words).filter(([, w]) => !w.l).map(([k, w]) => { let v = 0; if (ar) { const x = AR(w.ar); v = x === a ? 9 : x.split(/[؛، ]+/).includes(a) ? 7 : x.includes(a) ? 3 : 0; } else { const g = nrm(w.w), e = w.en.toLowerCase(), t = s.toLowerCase(); v = g === n ? 10 : g.startsWith(n) ? 7 : e === t || e === 'to ' + t ? 8 : e.split(/[^a-z']+/).includes(t) ? 6 : g.includes(n) && n.length > 2 ? 4 : e.includes(t) && t.length > 2 ? 2 : 0; } return [k, w, v - w.w.length * .03 - (w.b ? .5 : 0)]; }).filter(x => x[2] > .9).sort((x, y) => y[2] - x[2]).slice(0, 40);
    r.innerHTML = l.length ? l.map(([k, w]) => `<div class="mw" data-k="${esc(k)}"><button class="pl" data-a="pw" aria-label="اسمعها">${I.play}</button><div class="tx" data-a="ow"><b>${head1(k)}</b><small>${esc(w.en)} <bdi>${esc(w.ar)}</bdi></small></div></div>`).join('') : '';
    const sn = ar ? seekS(s, 8).map(x => x.i) : s.length > 2 ? D.sent.map((e, i) => [e, i]).filter(([e]) => e.a && e.de.filter(x => x.k !== undefined).length > 1 && (plain(e.de).toLowerCase().includes(s.toLowerCase()) || (e.en || '').toLowerCase().includes(s.toLowerCase()))).slice(0, 8).map(x => x[1]) : [];
    if (sn.length) r.innerHTML += `<div class="h5">جمل من كتابك</div>${sn.map(i => row(i, ar)).join('')}`;
    if (!l.length && !sn.length) r.innerHTML = '<div class="mt"><b>مو موجودة بكتابك</b>جرّب كلمة تانية أو جزء منها.</div>';
  };
}

/* ---------- every tap ---------- */
document.addEventListener('click', e => {
  const t = e.target; if (t === veil) { history.go(-stack.length); return; }
  const w = t.closest('.w'); if (w) { openWord(w.dataset.k); return; }
  const ph = t.closest('.ph'); if (ph) { open({ i: +ph.dataset.p }); sayS(+ph.dataset.p, 0, $('[data-a=sn]', sheet), root()); return; }
  const g = t.closest('[data-go]'); if (g) { go(g.dataset.go); return; }
  const b = t.closest('[data-a]'); if (!b) { const c = t.closest('td[data-p]'); if (c) { open({ i: +c.dataset.p }); sayS(+c.dataset.p, 0, $('[data-a=sn]', sheet), root()); } return; }
  const a = b.dataset.a, s = b.closest('.s'), o = stack[stack.length - 1];
  switch (a) {
    case 'back': pr = null; if (history.length > 1 && path !== '') history.back(); else go(''); break;
    case 'ps': if (LIST.on) stopList(); sayS(+s.dataset.i, 0, b, $('.dd', s)); break;
    case 'open': open({ i: +s.dataset.i }); break;
    case 'sp': open({ i: +s.dataset.i, speak: 1 }); break;
    case 'all': { const on = LIST.on; stopList(); hush(); if (!on) playList(b.closest('.lst')); break; }
    case 'stoplist': stopList(); hush(); break;
    case 'tslow': me.slow = me.slow ? 0 : 1; save(); barDraw(); break;
    case 'techo': me.echo = me.echo ? 0 : 1; save(); barDraw(); break;
    case 'ar': { const n = b.nextElementSibling; if (n && n.classList.contains('ar1')) n.remove(); else if (b.dataset.ar) b.insertAdjacentHTML('afterend', `<div class="ar1">${bidi(b.dataset.ar)}</div>`); break; }
    case 'show': { const q = b.parentElement, r = D.byId[path.split('/')[1]].b[q.dataset.b].i[q.dataset.j]; q.innerHTML = `<span class="an">${seg(r.a)}</span>${r.s ? `<button class="pl" data-a="pa" data-id="${r.s}" aria-label="اسمعها">${I.play}</button>` : ''}`; break; }
    case 'pa': say(b.dataset.id, 0, $('.an', b.parentElement).textContent, b, $('.an', b.parentElement)); break;
    case 'qa': { const q = b.parentElement, x = $('.ans', q); x.hidden = !x.hidden; q.classList.toggle('op', !x.hidden); b.setAttribute('aria-expanded', !x.hidden); break; }
    case 'done': { const id = b.dataset.s; if (me.done[id]) delete me.done[id]; else me.done[id] = Date.now(); save(); b.classList.toggle('is', !!me.done[id]); b.textContent = me.done[id] ? 'خلصتها' : 'خلصت هالـ Step'; break; }
    case 'shback': history.back(); break;
    case 'mk': { const on = !me.mk[o.k]; mark(o.k, on); if (!on) me.off[o.k] = 1; else delete me.off[o.k]; save(); b.classList.toggle('is', on); b.textContent = on ? 'معلّمة بالأصفر' : 'علّمها بالأصفر'; break; }
    case 'sn': case 'ss': { const c = cur(); recStop(true); say(c.a, a === 'ss', c.text, b, root()); break; }
    case 'sm': speakOpen(); $('.spkbox', sheet).scrollIntoView({ block: 'center', behavior: 'smooth' }); record(); break;
    case 'p1': { const c = cur(); say(c.a, 0, c.text, b, root()); break; }
    case 'p2': if (AU.btn === b) hush(); else sing(RC.buf, [], b); break;
    case 'both': both(); break;
    case 'rec': record(); break;
    case 'hear': listen(b); break;
    case 'lt': { o.c = 'lt'; o.n = +b.dataset.n; $$('.lt', sheet).forEach(x => x.classList.toggle('sel', x === b)); $$('.chip', sheet).forEach(x => x.classList.remove('is')); showAns(o); break; }
    case 'chip': { o.c = b.dataset.c; $$('.chip', sheet).forEach(x => x.classList.toggle('is', x === b)); $$('.lt', sheet).forEach(x => x.classList.remove('sel')); showAns(o); break; }
    case 'ow': openWord(b.dataset.k || b.closest('[data-k]').dataset.k); break;
    case 'pw': { const w1 = D.words[b.closest('[data-k]').dataset.k]; say(w1.a, 0, w1.w, b, null); break; }
    case 'unmk': { const r = b.closest('.mw'); mark(r.dataset.k, 0); me.off[r.dataset.k] = 1; save(); r.remove(); if (!mine().length) route(); break; }
    case 'prac': pr = null; history.pushState({}, ''); practice(); break;
    case 'reveal': pr.open = 1; practice(); break;
    case 'next': practice(1); break;
    case 'know': { const k = pr.l[pr.i]; mark(k, 0); me.off[k] = 1; save(); practice(1); break; }
    case 'askmic': askMic(b); break;
    case 'claude': toClaude(b.dataset.q, b.dataset.s, o && o.k); break;
    case 'copyq': toClaude(b.dataset.q, b.dataset.s, o && o.k, 1); break;
    case 'find': history.pushState({}, ''); findPage(); scrollTo(0, 0); break;
    case 'set': me[b.dataset.k] = b.dataset.v; save(); if (b.dataset.k === 'th') theme(); route(); break;
    case 'getall': getAll(b); break;
    case 'wipe': if (b.dataset.sure) { me = { ...me, done: {}, mk: {}, off: {}, last: '0.1' }; save(); b.dataset.sure = ''; b.textContent = 'انمسحوا'; } else { b.dataset.sure = 1; b.textContent = 'متأكد؟ اكبس مرة تانية ليروحوا'; } break;
    case 'inst': if (inst) { inst.prompt(); inst.userChoice.then(() => { inst = null; route(); }); } break;
  }
});
function showAns(o) { const x = $('#sheet > .ans'); x.innerHTML = chip(o, o.c); const r = x.getBoundingClientRect(), h = sheet.getBoundingClientRect(); if (r.bottom > h.bottom || r.top > h.bottom - 60) x.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, i = $('input', f), q = i.value.trim(); if (!q) return; i.blur(); const box = f.parentElement.querySelector('.out'); if (!box) return;
  const k = f.dataset.w; if (k) { const a = AR(q), w = D.words[k]; const c = /لفظ|صوت|تنقر|بينقر|تشديد|طويل|قصير|تنطق/.test(a) && w.t ? 'snd' : /مذكر|مونث|der|die|das|اداه/.test(a) && w.r ? 'art' : /كبير|كابيتال/.test(a) ? 'cap' : /شكل|نهاي|اخره|تغير|اصل/.test(a) && w.f ? 'frm' : ''; if (c) { box.innerHTML = chip({ k }, c) + claudeBox(q, k); return; } box.innerHTML = `<div class="box" style="margin:12px 0 0;padding:0">${/معن|شو يعني/.test(a) ? `<p><b>${esc(w.ar)}</b> (<bdi dir="ltr">${esc(w.en)}</bdi>)</p>` : ''}</div>`; const d = document.createElement('div'); answer(q + ' ' + w.w, '', d); box.append(d); return; }
  answer(q, f.dataset.s || '', box);
});
const claudeBox = (q, k) => `<div class="two"><button data-a="claude" data-q="${esc(q)}" data-s="${(D.sent[(D.fam[D.words[k].b || k] || [])[0]] || {}).s || ''}">ابعته لكلود</button><button data-a="copyq" data-q="${esc(q)}" data-s="">انسخه</button></div>`;
addEventListener('keydown', e => { if (e.key === 'Escape' && stack.length) history.back(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) { recStop(true); } });

/* ---------- colours, install, start ---------- */
function theme() { const t = me.th === 'auto' ? (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : me.th; document.documentElement.dataset.th = t; $('meta[name=theme-color]').content = t === 'dark' ? '#151B3E' : '#1D2B6B'; }
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', theme);
let inst = null; const standalone = () => matchMedia('(display-mode: standalone)').matches;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); inst = e; if (D && path === '') route(); });
addEventListener('appinstalled', () => { inst = null; if (D && path === '') route(); });

async function start() {
  theme();
  try { const j = f => fetch(f).then(r => r.json());[D, T] = await Promise.all([j('data.json'), j('times.json')]); } catch (e) { page.innerHTML = '<p class="boot">ما قدرت افتح الكتاب. شوف النت، وافتح التطبيق مرة تانية.</p>'; return; }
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
