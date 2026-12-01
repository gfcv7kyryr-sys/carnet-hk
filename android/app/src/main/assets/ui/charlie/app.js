/* Le carnet de Charlie — version interactive (PWA hors ligne) */
(() => {
'use strict';
const C = window.CARNET, CP = C.pages;
let P = CP; // pages affichées : celles du carnet, ou celles d'une histoire
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const W = 1118, H = 794, HALF = 559;

/* ---------- état ---------- */
const KEY = 'carnet-charlie-v1';
const S = (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })();
for (const k of ['ck', 'stars', 'meteo', 'found', 'stickers', 'slots', 'stamps', 'pp', 'media', 'dest', 'polas', 'seen']) S[k] = S[k] || {};
S.cfg = Object.assign({ sound: true, rate: 0.95, mode: 'auto' }, S.cfg || {});
let saveT; const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }, 150); };

/* ---------- IndexedDB pour photos et dessins ---------- */
const idb = (() => {
  let dbp;
  const open = () => dbp || (dbp = new Promise((res, rej) => { const r = indexedDB.open('carnet-charlie', 1); r.onupgradeneeded = () => r.result.createObjectStore('m'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }));
  const tx = (mode, fn) => open().then(db => new Promise((res, rej) => { const t = db.transaction('m', mode); const st = t.objectStore('m'); const q = fn(st); t.oncomplete = () => res(q && q.result); t.onerror = () => rej(t.error); }));
  return { get: k => tx('readonly', s => s.get(k)), set: (k, v) => tx('readwrite', s => s.put(v, k)), del: k => tx('readwrite', s => s.delete(k)), keys: () => tx('readonly', s => s.getAllKeys()) };
})();
const urlCache = {};
async function mediaURL(k) { if (urlCache[k]) return urlCache[k]; const b = await idb.get(k); if (!b) return null; return (urlCache[k] = URL.createObjectURL(b)); }
async function putMedia(k, blob) { if (urlCache[k]) { URL.revokeObjectURL(urlCache[k]); delete urlCache[k]; } await idb.set(k, blob); S.media[k] = Date.now(); save(); }
async function delMedia(k) { if (urlCache[k]) { URL.revokeObjectURL(urlCache[k]); delete urlCache[k]; } await idb.del(k); delete S.media[k]; save(); }
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

/* ---------- sons (synthétisés, aucun fichier) ---------- */
let AC;
function tone(seq) {
  if (!S.cfg.sound) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  let t = AC.currentTime + 0.01;
  for (const [f, d, type = 'sine', v = 0.18] of seq) {
    const o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.015); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + 0.02); t += d * 0.6;
  }
}
function rustle() {
  if (!S.cfg.sound) return;
  try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
  const n = AC.sampleRate * 0.45, buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) { const t = i / n; d[i] = (Math.random() * 2 - 1) * Math.sin(Math.PI * t) ** 2 * (0.6 + 0.4 * Math.sin(t * 40)); }
  const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
  src.buffer = buf; f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.7; g.gain.value = 0.22;
  src.connect(f).connect(g).connect(AC.destination); src.start();
}
const SND = {
  tick: () => tone([[880, .08, 'triangle', .12]]),
  found: () => tone([[784, .12], [1047, .12], [1319, .22]]),
  miss: () => tone([[220, .12, 'triangle', .08]]),
  pop: () => tone([[520, .07, 'square', .06], [1040, .18, 'sine', .16]]),
  stamp: () => tone([[90, .18, 'square', .2], [60, .2, 'sine', .25]]),
  fanfare: () => tone([[523, .16], [659, .16], [784, .16], [1047, .4, 'triangle', .2], [784, .14], [1047, .5, 'triangle', .22]]),
};

/* ---------- toast & confettis ---------- */
let toastT;
function toast(msg, ms = 2200) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), ms); }
const fx = $('#fx'), fxc = fx.getContext('2d'); let parts = [], fxRun = false;
function confetti(n = 120, x = innerWidth / 2, y = innerHeight / 3) {
  const cols = ['#F2C14E', '#C23B2C', '#2B3A67', '#F7E08A', '#3FA796', '#E98FA0'];
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3, r: Math.random() * 6 + 4, c: cols[i % cols.length], a: Math.random() * 6, va: (Math.random() - .5) * .4, life: 120 + Math.random() * 60 });
  if (!fxRun) { fxRun = true; requestAnimationFrame(fxLoop); }
}
function fxLoop() {
  fx.width = innerWidth * devicePixelRatio; fx.height = innerHeight * devicePixelRatio; fxc.scale(devicePixelRatio, devicePixelRatio);
  parts = parts.filter(p => p.life-- > 0 && p.y < innerHeight + 40);
  for (const p of parts) { p.vy += .35; p.vx *= .99; p.x += p.vx; p.y += p.vy; p.a += p.va; fxc.save(); fxc.translate(p.x, p.y); fxc.rotate(p.a); fxc.fillStyle = p.c; fxc.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); fxc.restore(); }
  if (parts.length) requestAnimationFrame(fxLoop); else { fxRun = false; fxc.clearRect(0, 0, fx.width, fx.height); }
}
function centerOf(el) { const r = el.getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }

/* ---------- narration ----------
   La lecture à voix haute arrivera en fichiers audio (voix enregistrées) : en attendant, rien n'est lu. */
function stopSpeak() {}
function say() {}

/* ---------- navigation & affichage ---------- */
const vp = $('#vp'), stage = $('#stage');
let idx = Math.min(+(S.seen.last || 0), P.length - 1), half = +(S.seen.half || 0), board = null, cur = null;
const styleEl = document.createElement('style'); styleEl.textContent = P.map(p => p.css).join('\n'); document.head.appendChild(styleEl);
const hasHalves = el => { const r = el.firstElementChild; return !!r && r.children.length === 2 && [...r.children].every(c => Math.abs(c.offsetWidth - HALF) < 3); };
const single = () => S.cfg.mode === 'single' || (S.cfg.mode === 'auto' && stage.clientWidth / stage.clientHeight < 1.15);
let scale = 1;
function layout() {
  if (!board) return;
  const sw = stage.clientWidth, sh = stage.clientHeight, pad = sw < 700 ? 8 : 70, padV = 14;
  const one = single() && board._halves; const bw = one ? HALF : W;
  scale = Math.min((sw - 2 * (one && sw < 700 ? 8 : pad)) / bw, (sh - 2 * padV - 8) / H);
  const w = bw * scale, h = H * scale;
  Object.assign(vp.style, { width: w + 'px', height: h + 'px', left: (sw - w) / 2 + 'px', top: (sh - h) / 2 + 'px' });
  const tx = one && half ? -HALF * scale : 0;
  board.style.transform = `translateX(${tx}px) scale(${scale})`; board.style.setProperty('--t', board.style.transform);
  $('#prev').disabled = idx === 0 && !(one && half);
  $('#next').disabled = idx === P.length - 1 && !(one && !half && board._halves);
}
/* Page qui se tourne : une feuille (recto = ancienne page, verso = nouvelle) pivote autour de la reliure. */
let flipping = false;
function pageFlip(oldB, wasOne, oldHalf, dir) {
  if (!oldB || !dir || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const w = vp.clientWidth, h = vp.clientHeight, one = single() && board._halves;
  const layer = document.createElement('div'); layer.className = 'flip-layer';
  const face = (src, shift, cls = '') => { const f = document.createElement('div'); f.className = 'flip-face ' + cls; const c = src.cloneNode(true); c.classList.remove('enter'); c.style.left = shift + 'px'; f.appendChild(c); const sh = document.createElement('i'); sh.className = 'flip-shade'; f.appendChild(sh); return f; };
  const place = (el, x, wd) => Object.assign(el.style, { left: x + 'px', width: wd + 'px', height: h + 'px' });
  const anim = [];
  if (!one && !wasOne) {
    const half = w / 2;
    const stat = face(oldB, dir > 0 ? 0 : -half); place(stat, dir > 0 ? 0 : half, half); layer.appendChild(stat);
    const fl = document.createElement('div'); fl.className = 'flip-leaf'; place(fl, dir > 0 ? half : 0, half);
    fl.style.transformOrigin = dir > 0 ? 'left center' : 'right center';
    const front = face(oldB, dir > 0 ? -half : 0), back = face(board, dir > 0 ? 0 : -half, 'back');
    fl.append(front, back); layer.appendChild(fl);
    anim.push(fl.animate([{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${dir > 0 ? -180 : 180}deg)` }], { duration: 700, easing: 'cubic-bezier(.45,.05,.35,1)' }));
    anim.push(front.lastChild.animate([{ opacity: 0 }, { opacity: .45 }], { duration: 350, fill: 'forwards' }));
    anim.push(back.lastChild.animate([{ opacity: .45 }, { opacity: .45, offset: .5 }, { opacity: 0 }], { duration: 700 }));
  } else {
    // une page à la fois : la feuille part vers la gauche (suivante) ou revient de la gauche (précédente)
    const fl = document.createElement('div'); fl.className = 'flip-leaf'; place(fl, 0, w); fl.style.transformOrigin = 'left center';
    if (dir > 0) { fl.append(face(oldB, 0)); layer.appendChild(fl);
      anim.push(fl.animate([{ transform: 'rotateY(0deg)', opacity: 1 }, { transform: 'rotateY(-100deg)', opacity: .2 }], { duration: 600, easing: 'cubic-bezier(.45,.05,.35,1)' })); }
    else { const under = face(oldB, 0); place(under, 0, w); layer.appendChild(under);
      const nf = face(board, 0); fl.append(nf); layer.appendChild(fl);
      anim.push(fl.animate([{ transform: 'rotateY(-100deg)', opacity: .2 }, { transform: 'rotateY(0deg)', opacity: 1 }], { duration: 600, easing: 'cubic-bezier(.45,.05,.35,1)' })); }
  }
  vp.appendChild(layer); flipping = true; rustle();
  Promise.all(anim.map(a => a.finished)).catch(() => {}).then(() => { layer.remove(); flipping = false; });
}
function go(i, h = 0, dir = 0) {
  closeSheet();
  i = Math.max(0, Math.min(P.length - 1, i)); stopSpeak(); closeSheet();
  const oldB = board, wasOne = !!(board && single() && board._halves), oldHalf = half;
  idx = i; half = h; cur = P[i]; if (P === CP) { S.seen.last = i; S.seen.half = h; S.seen[cur.id] = 1; save(); }
  const b = document.createElement('div'); b.className = 'board'; b.dataset.b = cur.id; b.innerHTML = cur.html;
  vp.replaceChildren(b); board = b; b._halves = hasHalves(b);
  if (half && !(single() && b._halves)) half = 0;
  layout(); if (P === CP) enhance(b, cur); else bookPage(i);
  if (dir) pageFlip(oldB, wasOne, oldHalf, dir);
  if (P === CP) $('#ptitle').textContent = cur.kind === 'cover' ? 'Xiao Long et la valise de Mamie Nainai' : cur.title.replace(/·/g, '–').replace(/\s*\(.*?\)\s*/g, ' ');
  dots();
}
function step(d) {
  if (flipping) return;
  const one = single() && board._halves;
  if (d > 0) { if (one && !half) go(idx, 1, 1); else if (idx < P.length - 1) go(idx + 1, 0, 1); }
  else { if (one && half) go(idx, 0, -1); else if (idx > 0) go(idx - 1, single() ? 1 : 0, -1); }
}
$('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
addEventListener('keydown', e => { if (view === 'carnet' && !$$('.ov').some(o => !o.hidden)) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); } });
addEventListener('resize', () => { layout(); });
/* balayage */
let sx = null, sy = 0, st = 0;
stage.addEventListener('pointerdown', e => { if (e.target.closest('.cs-ov,.zone,.nav,.speak')) { sx = null; return; } sx = e.clientX; sy = e.clientY; st = Date.now(); });
stage.addEventListener('pointerup', e => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.abs(dx) > 70 && Math.abs(dx) > 1.6 * Math.abs(dy) && Date.now() - st < 700) step(dx < 0 ? 1 : -1); sx = null; });
function dots() {
  const d = $('#dots'); if (d.children.length !== P.length) d.innerHTML = P.map(() => '<i></i>').join('');
  [...d.children].forEach((x, i) => { x.className = i === idx ? 'on' : (S.seen[P[i].id] ? '' : ''); });
}
/* coordonnées dans la planche (non transformée) */
function local(e, el) { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale]; }
function tapify(el, fn) { el.classList.add('tap'); el.addEventListener('click', e => { e.stopPropagation(); fn(e); }); }

/* ---------- perle de lumière (progression) ---------- */
const nStickers = () => Object.keys(S.stickers).length;
function perle() {
  const n = nStickers(), f = $('#perle-fill'); const hgt = 30 * n / 13;
  f.setAttribute('y', 35 - hgt); f.setAttribute('height', hgt); $('#perle-n').textContent = n + '/13';
  const nb = Object.keys(S.stamps).filter(k => !S.pp[k]).length; const b = $('#pass-badge'); b.hidden = !nb; b.textContent = nb;
}
$('#btn-perle').onclick = () => { const n = nStickers(); toast(n >= 13 ? '✨ La perle brille ! ✨' : `${n} objet${n > 1 ? 's' : ''} retrouvé${n > 1 ? 's' : ''} sur 13`); };

/* ---------- petite feuille d'actions ---------- */
/* petit menu (Changer la photo / Retirer…) : se ferme au moindre toucher en dehors, avec Annuler, ou en changeant de page */
let sheetOff = null;
function sheet(x, y, actions) {
  closeSheet();
  const s = $('#sheet'); s.innerHTML = '';
  [...actions, ['Annuler', () => {}]].forEach(([l, f], i, a) => { const b = document.createElement('button'); b.textContent = l; if (i === a.length - 1) b.className = 'sh-x';
    b.onclick = ev => { ev.stopPropagation(); closeSheet(); f(); }; s.appendChild(b); });
  s.hidden = false; const r = s.getBoundingClientRect(); s.style.left = Math.max(8, Math.min(innerWidth - r.width - 8, x - r.width / 2)) + 'px'; s.style.top = Math.max(8, Math.min(innerHeight - r.height - 8, y + 12)) + 'px';
  const outside = e => { if (!s.contains(e.target)) { e.stopPropagation(); e.preventDefault(); closeSheet(); } };
  const t = setTimeout(() => { ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => document.addEventListener(ev, outside, true)); }, 60);
  sheetOff = () => { clearTimeout(t); ['pointerdown', 'touchstart', 'mousedown'].forEach(ev => document.removeEventListener(ev, outside, true)); };
}
function closeSheet() { const s = $('#sheet'); if (s) s.hidden = true; if (sheetOff) { sheetOff(); sheetOff = null; } }
addEventListener('blur', closeSheet); document.addEventListener('visibilitychange', closeSheet);

/* ---------- photos ---------- */
function pickPhoto() {
  return new Promise(res => { const f = $('#file'); f.value = ''; f.onchange = () => res(f.files[0] || null); f.click(); });
}
async function shrink(file, max = 1400) {
  const url = URL.createObjectURL(file);
  const img = await new Promise((r, j) => { const i = new Image(); i.onload = () => r(i); i.onerror = j; i.src = url; });
  const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight)); const c = document.createElement('canvas');
  c.width = Math.round(img.naturalWidth * k); c.height = Math.round(img.naturalHeight * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
  return new Promise(r => c.toBlob(r, 'image/jpeg', 0.86));
}

/* ======================================================================
   ENRICHISSEMENT D'UNE PLANCHE
   ====================================================================== */
const STAR = '90aed01aded1dd086c542cb7d04067fb', METEO = ['95c50277068f95bf83a1325bc8eda08d', 'e2857b87a4f46827409ba8494d2b1ff8', 'c73b427cd5ab4381eee9dd6758bfaf1e', '06532213f072052f56ec63ed4dfc2601'];
const ownText = el => [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent).join(' ') + ' ' + [...el.children].filter(c => c.tagName === 'BR').map(() => ' ').join('');
function enhance(b, p) {
  const id = p.id;
  /* cases à cocher */
  if (p.kind !== 'cherche') {
    $$('.ck', b).forEach((el, i) => {
      const k = id + ':ck' + i; if (S.ck[k]) el.classList.add('on');
      tapify(el, () => { S.ck[k] = !S.ck[k]; if (!S.ck[k]) delete S.ck[k]; el.classList.toggle('on', !!S.ck[k]); el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); SND.tick(); save(); if (S.ck[k]) { const [x, y] = centerOf(el); confetti(18, x, y); } });
    });
  }
  /* étoiles « J'ai aimé » */
  $$('span', b).filter(s => s.querySelector(`img[src*="${STAR}"]`)).forEach((grp, g) => {
    const imgs = $$('img', grp), k = id + ':st' + g; const paint = () => imgs.forEach((im, j) => im.classList.toggle('lit', j < (S.stars[k] || 0)));
    imgs.forEach((im, j) => { im.classList.add('star'); im.style.width = im.style.height = '26px'; tapify(im, () => { S.stars[k] = S.stars[k] === j + 1 ? 0 : j + 1; paint(); SND.tick(); save(); }); });
    grp.style.gap = '5px'; paint();
  });
  /* météo */
  $$('img', b).forEach(im => {
    const m = METEO.findIndex(h => im.src.includes(h)); if (m < 0) return;
    const k = id + ':me' + m; im.classList.add('meteo'); im.dataset.m = m; if (S.meteo[k]) im.classList.add('lit');
    const lbl = im.parentElement.querySelector('span');
    tapify(im.parentElement, () => { S.meteo[k] = !S.meteo[k]; if (!S.meteo[k]) delete S.meteo[k]; im.classList.toggle('lit', !!S.meteo[k]); SND.pop(); save(); if (S.meteo[k] && lbl) say(lbl.textContent); });
  });
  /* zones « colle ici » (photos) et objet de Mamie */
  let zi = 0;
  $$('div', b).forEach(el => {
    const t = ownText(el).replace(/\s+/g, ' ').trim();
    if (/^(colle ici|ta photo)/i.test(t) && !/de Mamie$/i.test(t) && !/Mamie a oublié/.test(t)) photoZone(el, id + ':ph' + (zi++));
  });
  /* dessins */
  let di = 0;
  $$('div', b).forEach(el => {
    const t = ownText(el).replace(/\s+/g, ' ').trim();
    if (/(^|\s)(dessine|Dessine)/.test(t) && parseFloat(el.style.height) >= 80) drawZone(el, id + ':dr' + (di++), t);
  });
  $$('div', b).filter(el => /text-stroke/.test(el.getAttribute('style') || '')).forEach((el, i) => colorZone(el, id + ':co' + i));
  /* polaroïds : remplacer le dessin par une vraie photo */
  $$('.pola', b).forEach((po, i) => { const im = po.querySelector('img'); if (im) polaroid(po, im, id + ':po' + i); });
  /* mot du jour : petite animation au toucher */
  $$('div', b).filter(el => /Ma Shan Zheng/.test(el.style.fontFamily) && /solid #C23B2C|solid #C8341F|solid #C8102E|solid rgb\(194, 59, 44\)|solid rgb\(200, 52, 31\)|solid rgb\(200, 16, 46\)/.test(el.getAttribute('style') || '')).forEach(el => {
    el.classList.add('zh-say'); const box = el.parentElement; const fr = box.querySelector('.h1:not(:first-child), div[style*="font-size:36px"]');
    const word = $$('div', box.parentElement).find(d => /font-size: ?36px/.test(d.getAttribute('style') || ''));
    tapify(el, () => { el.classList.remove('pop'); void el.offsetWidth; el.classList.add('pop'); SND.pop(); });
  });
  /* tampons des lieux → passeport */
  $$('img', b).filter(im => /^Tampon/.test(im.alt)).forEach(im => stampable(im));
  /* jour-spécifique */
  if (p.kind === 'cherche') cherche(b, p);
  if (p.kind === 'soir') objetTrouve(b, p);
  if (id === 'Prologue2') valise(b);
  if (id === 'Prologue1') { const nm = $$('div', b).find(d => d.textContent.trim() === 'Charlie' && /66px/.test(d.style.fontSize)); }
  if (id === 'Fin') diplome(b);
  if (p.kind === 'cover') { const r = b.firstElementChild; if (r && r.children.length === 2) r.appendChild(r.firstElementChild); }
  /* gabarits A+B : on resserre la page si son contenu déborde */
  $$('.abp-in', b).forEach(el => { fitAbp(el); $$('img', el).forEach(im => { if (!im.complete) im.addEventListener('load', () => fitAbp(el), { once: true }); }); });
}
function fitAbp(el) {
  /* on part d'une mise en page généreuse (photo et texte plus grands) et on resserre jusqu'à ce que tout tienne */
  let s = 1; el.style.setProperty('--s', s);
  while (el.scrollHeight > el.clientHeight + 1 && s > 0.6) { s = +(s - 0.04).toFixed(2); el.style.setProperty('--s', s); }
}

function photoZone(el, k) {
  el.classList.add('zone', 'photo');
  const show = async () => { $$('.fill', el).forEach(x => x.remove()); const u = S.media[k] && await mediaURL(k); if (u) { const im = document.createElement('img'); im.className = 'fill'; im.src = u; el.appendChild(im); } };
  show();
  tapify(el, async e => {
    const doPick = async () => { const f = await pickPhoto(); if (!f) return; await putMedia(k, await shrink(f)); await show(); SND.pop(); const [x, y] = centerOf(el); confetti(40, x, y); };
    if (S.media[k]) sheet(e.clientX, e.clientY, [['Changer la photo', doPick], ['Retirer', async () => { await delMedia(k); show(); }]]); else doPick();
  });
}
function polaroid(po, im, k) {
  const orig = im.getAttribute('src'); const btn = document.createElement('button'); btn.className = 'polacam'; btn.setAttribute('aria-label', 'Mettre ma photo');
  po.appendChild(btn);
  const show = async () => { const u = S.media[k] && await mediaURL(k); im.src = u || orig; };
  show();
  po.classList.add('tap'); po.addEventListener('click', e => { if (e.target !== btn) btn.dispatchEvent(new MouseEvent('click', { bubbles: false, clientX: e.clientX, clientY: e.clientY })); });
  btn.addEventListener('click', async e => {
    e.stopPropagation();
    const doPick = async () => { const f = await pickPhoto(); if (!f) return; await putMedia(k, await shrink(f)); await show(); SND.pop(); };
    if (S.media[k]) sheet(e.clientX, e.clientY, [['Changer la photo', doPick], ['Remettre le dessin', async () => { await delMedia(k); show(); }]]); else doPick();
  });
}
function drawZone(el, k, label) {
  el.classList.add('zone', 'drawz');
  const show = async () => { $$('.fill', el).forEach(x => x.remove()); const u = S.media[k] && await mediaURL(k); if (u) { const im = document.createElement('img'); im.className = 'fill draw'; im.src = u; el.appendChild(im); } };
  show();
  tapify(el, () => openDraw({ key: k, title: label, w: el.offsetWidth, h: el.offsetHeight, onDone: show }));
}
function colorZone(el, k) {
  el.classList.add('zone', 'drawz', 'color'); el.style.position = el.style.position || 'relative';
  const ch = el.textContent.trim();
  const show = async () => { $$('.fill', el).forEach(x => x.remove()); const u = S.media[k] && await mediaURL(k); if (u) { const im = document.createElement('img'); im.className = 'fill'; im.style.objectFit = 'contain'; im.style.background = 'transparent'; im.src = u; el.appendChild(im); el.style.color = 'transparent'; el.style.webkitTextStroke = '0'; } };
  show();
  tapify(el, () => openDraw({ key: k, title: 'Colorie ' + ch, w: el.offsetWidth, h: el.offsetHeight, outline: { text: ch, font: getComputedStyle(el).fontSize }, onDone: show }));
}
function stampable(im) {
  const h = (im.src.match(/([0-9a-f]{32})/) || [])[1]; if (!h) return;
  im.classList.add('stampable');
  const mark = () => { if (!S.stamps[h]) return; const ok = document.createElement('div'); ok.className = 'stamp-ok'; ok.textContent = '✓'; ok.style.left = (im.offsetLeft + im.offsetWidth - 22) + 'px'; ok.style.top = (im.offsetTop - 6) + 'px'; im.parentElement.appendChild(ok); };
  mark();
  tapify(im, () => {
    im.classList.remove('stamped'); void im.offsetWidth; im.classList.add('stamped'); SND.stamp();
    if (!S.stamps[h]) { S.stamps[h] = { alt: im.alt, t: Date.now() }; save(); perle(); mark(); setTimeout(() => toast('Tampon ajouté au passeport !'), 250); const [x, y] = centerOf(im); confetti(30, x, y); }
    else toast('Ce tampon est déjà dans ton passeport');
  });
}

/* ---------- cherche-et-trouve ---------- */
function cherche(b, p) {
  const scene = $$('img', b).find(im => /824px/.test(im.style.width)); if (!scene) return;
  const frame = scene.parentElement; const ov = document.createElement('div'); ov.className = 'cs-ov'; frame.appendChild(ov);
  const rows = $$('.row', b); const found = S.found[p.id] = S.found[p.id] || [];
  const label = i => { const l = rows[i] && rows[i].querySelector('.lbl'); return l ? l.textContent.trim() : ''; };
  const ringIn = (host, i) => { const [x, y, r] = p.spots[i]; const d = document.createElement('div'); d.className = host === ov ? 'cs-ring' : 'cz-ring'; Object.assign(d.style, { left: x + 'px', top: y + 'px', width: 2 * r + 'px', height: 2 * r + 'px' }); host.appendChild(d); };
  const ring = i => ringIn(ov, i);
  const tick = (i, anim) => { const row = rows[i]; if (!row) return; row.classList.add('found'); $$('.ck, div[style*="width:16px"]', row).forEach(c => { c.classList.add(c.classList.contains('ck') ? 'ck' : 'ck2', 'on'); if (anim) { c.classList.remove('pop'); void c.offsetWidth; c.classList.add('pop'); } }); };
  found.forEach(i => { ring(i); tick(i); });
  /* toucher en (x, y), coordonnées du cadre ; renvoie l'indice trouvé, -1 si raté, null si déjà trouvé */
  const hit = (x, y, cx, cy, extra) => {
    let best = -1, bd = 1e9; p.spots.forEach(([sx, sy, r], i) => { const d = Math.hypot(x - sx, y - sy); if (d < r * 1.15 && d / r < bd) { bd = d / r; best = i; } });
    if (best >= 0 && !found.includes(best)) {
      found.push(best); save(); ring(best); tick(best, true); if (extra) extra(best); SND.found(); confetti(40, cx, cy);
      const lbl = label(best); if (lbl) say('Bravo ! ' + lbl.replace(/\d+\s*empreintes/, 'les empreintes'));
      if (found.length === p.spots.length) setTimeout(() => { SND.fanfare(); confetti(220); toast('Bravo ! Tu as tout trouvé !', 3000); say('Bravo Charlie ! Tu as tout trouvé !'); }, 900);
      return best;
    }
    if (best < 0) SND.miss();
    return best < 0 ? -1 : null;
  };
  ov.addEventListener('click', e => {
    e.stopPropagation(); const [x, y] = local(e, ov);
    if (hit(x, y, e.clientX, e.clientY) === -1) { const m = document.createElement('div'); m.className = 'cs-miss'; m.style.left = x + 'px'; m.style.top = y + 'px'; ov.appendChild(m); setTimeout(() => m.remove(), 700); }
  });
  /* plein écran avec zoom (pincer, ou les boutons + et −) */
  const zb = document.createElement('button'); zb.className = 'cz-btn'; zb.setAttribute('aria-label', 'Agrandir l\'image');
  zb.innerHTML = '<svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/></svg>';
  Object.assign(zb.style, { left: frame.offsetLeft + frame.offsetWidth - 34 + 'px', top: frame.offsetTop - 16 + 'px' });
  frame.parentElement.appendChild(zb);
  zb.addEventListener('click', e => { e.stopPropagation(); SND.pop(); openZoom(); });
  function openZoom() {
    let z = $('#czoom'); if (!z) { z = document.createElement('section'); z.id = 'czoom'; document.body.appendChild(z); }
    const W = ov.offsetWidth, Hh = ov.offsetHeight;   // repère des cibles : le calque cs-ov
    z.innerHTML = `<div class="cz-top"><h2>Cherche et trouve</h2><span class="cz-hint">Pince pour zoomer, glisse pour te promener</span>
      <span><button data-z="-1" aria-label="Dézoomer">−</button> <button data-z="1" aria-label="Zoomer">+</button> <button data-z="0">Fermer</button></span></div>
      <div class="cz-vp"><div class="cz-in" style="width:${W}px;height:${Hh}px"></div></div><div class="cz-left"></div>`;
    z.hidden = false;
    const vp = $('.cz-vp', z), inn = $('.cz-in', z), left = $('.cz-left', z);
    const im = scene.cloneNode(); Object.assign(im.style, { position: 'absolute', left: scene.offsetLeft - ov.offsetLeft + 'px', top: scene.offsetTop - ov.offsetTop + 'px', width: scene.offsetWidth + 'px', height: scene.offsetHeight + 'px', transform: 'none' });
    inn.appendChild(im); found.forEach(i => ringIn(inn, i));
    const list = () => { left.innerHTML = p.spots.map((_, i) => `<span class="${found.includes(i) ? 'ok' : ''}">${esc(label(i)) || 'Objet ' + (i + 1)}</span>`).join(''); };
    list();
    let k0 = Math.min(vp.clientWidth / W, vp.clientHeight / Hh), k = k0, tx = (vp.clientWidth - W * k) / 2, ty = (vp.clientHeight - Hh * k) / 2;
    const clamp = () => { k = Math.max(k0, Math.min(k0 * 5, k)); const w = W * k, h = Hh * k;
      tx = w <= vp.clientWidth ? (vp.clientWidth - w) / 2 : Math.min(0, Math.max(vp.clientWidth - w, tx));
      ty = h <= vp.clientHeight ? (vp.clientHeight - h) / 2 : Math.min(0, Math.max(vp.clientHeight - h, ty)); };
    const apply = () => { clamp(); inn.style.transform = `translate(${tx}px,${ty}px) scale(${k})`; };
    const zoomAt = (f, cx, cy) => { const r = vp.getBoundingClientRect(); const px = cx - r.left, py = cy - r.top; tx = px - (px - tx) * f; ty = py - (py - ty) * f; k *= f; apply(); };
    apply();
    const pts = new Map(); let moved = false, pinch = null, last = null;
    vp.onpointerdown = e => { vp.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); moved = false; last = [e.clientX, e.clientY];
      if (pts.size === 2) { const [a, c] = [...pts.values()]; pinch = { d: Math.hypot(a[0] - c[0], a[1] - c[1]), k }; } };
    vp.onpointermove = e => { if (!pts.has(e.pointerId)) return; const prev = pts.get(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2 && pinch) { const [a, c] = [...pts.values()]; const d = Math.hypot(a[0] - c[0], a[1] - c[1]); const f = (pinch.k * d / pinch.d) / k; zoomAt(f, (a[0] + c[0]) / 2, (a[1] + c[1]) / 2); moved = true; return; }
      const dx = e.clientX - prev[0], dy = e.clientY - prev[1]; if (Math.hypot(e.clientX - last[0], e.clientY - last[1]) > 8) moved = true; tx += dx; ty += dy; apply(); };
    vp.onpointerup = vp.onpointercancel = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null;
      if (!moved && e.type === 'pointerup' && pts.size === 0) { const r = vp.getBoundingClientRect(); const x = (e.clientX - r.left - tx) / k, y = (e.clientY - r.top - ty) / k;
        const res = hit(x, y, e.clientX, e.clientY, i => { ringIn(inn, i); list(); });
        if (res === -1) { const m = document.createElement('div'); m.className = 'cs-miss'; m.style.left = x + 'px'; m.style.top = y + 'px'; inn.appendChild(m); setTimeout(() => m.remove(), 700); } } };
    vp.onwheel = e => { e.preventDefault(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX, e.clientY); };
    $('.cz-top', z).onclick = e => { const bt = e.target.closest('[data-z]'); if (!bt) return; const d = +bt.dataset.z;
      if (!d) { z.hidden = true; z.innerHTML = ''; return; } const r = vp.getBoundingClientRect(); zoomAt(d > 0 ? 1.5 : 1 / 1.5, r.left + r.width / 2, r.top + r.height / 2); };
  }
  /* indice : toucher l'image ronde d'une ligne */
  rows.forEach((row, i) => {
    const th = row.firstElementChild; const lbl = row.querySelector('.lbl');
    const hint = ev => { ev.stopPropagation(); if (lbl) say(lbl.textContent.replace(/\d+\s*empreintes/, 'les empreintes')); if (found.includes(i)) return; const [x, y, r] = p.spots[i]; const ang = Math.random() * 6.28, off = r * 1.2; const d = document.createElement('div'); d.className = 'cs-hint'; const R = r * 4.5; Object.assign(d.style, { left: x + Math.cos(ang) * off + 'px', top: y + Math.sin(ang) * off + 'px', width: R + 'px', height: R + 'px' }); ov.appendChild(d); setTimeout(() => d.remove(), 1900); };
    th.addEventListener('click', hint); if (lbl) lbl.addEventListener('click', hint);
  });
}

/* ---------- objet trouvé (soirées) ---------- */
function objetTrouve(b, p) {
  const zone = $$('div', b).find(d => /dashed #F2C14E|dashed rgb\(242, 193, 78\)/.test(d.getAttribute('style') || '')); if (!zone) return;
  const day = p.day, img = 'img/' + C.obj[day - 1] + '.webp';
  zone.style.cursor = 'pointer'; if (getComputedStyle(zone).position === 'static') zone.style.position = 'relative';
  const place = anim => {
    $$('.sticker', zone).forEach(x => x.remove()); [...zone.children].forEach(c => c.style.visibility = 'hidden');
    const s = document.createElement('img'); s.src = img; s.className = 'sticker white'; const w = zone.offsetWidth, h = zone.offsetHeight;
    Object.assign(s.style, { left: '8%', top: '8%', width: '84%', height: '84%', objectFit: 'contain', transform: 'rotate(-6deg)', visibility: 'visible' });
    if (anim) { s.style.setProperty('--fx', '-260px'); s.style.setProperty('--fy', '-320px'); s.classList.add('fly'); }
    zone.appendChild(s);
  };
  if (S.stickers[day]) place(false); else zone.classList.add('glow');
  tapify(zone, () => {
    if (S.stickers[day]) { zone.classList.remove('wiggle'); void zone.offsetWidth; zone.classList.add('wiggle'); say(`C'est ${C.objn[day - 1]} de Mamie !`); return; }
    S.stickers[day] = Date.now(); save(); zone.classList.remove('glow'); place(true); SND.pop();
    setTimeout(() => { const [x, y] = centerOf(zone); confetti(day === 13 ? 300 : 90, x, y); perle(); SND.found(); }, 700);
    setTimeout(() => {
      if (day === 13) { SND.fanfare(); toast('✨ La Perle de Lumière ! ✨', 3500); say('La Perle de Lumière ! Bravo Charlie, tu as sauvé la baie de Hong Kong !'); }
      else { toast('Objet trouvé ! ' + C.objn[day - 1][0].toUpperCase() + C.objn[day - 1].slice(1)); say(`Objet trouvé ! ${C.objn[day - 1]} de Mamie. Va vite le ranger dans sa valise, au début du carnet !`); }
    }, 900);
  });
}
/* ---------- la valise de Mamie (prologue) ---------- */
function valise(b) {
  $$('.slot', b).forEach((sl, i) => {
    const day = i + 1, img = 'img/' + C.obj[i] + '.webp';
    const fill = anim => { const im = document.createElement('img'); im.src = img; im.className = 'sl' + (anim ? ' pop' : ''); sl.appendChild(im); [...sl.childNodes].forEach(n => { if (n !== im && n.style) n.style.opacity = .15; }); sl.style.borderStyle = 'solid'; sl.style.background = '#fff'; };
    if (S.slots[day]) fill(false); else if (S.stickers[day]) sl.classList.add('ready');
    tapify(sl, () => {
      if (S.slots[day]) { say(C.objn[i]); return; }
      if (!S.stickers[day]) { toast(`Retrouve d'abord l'objet du jour ${day} !`); say(`Il faut d'abord retrouver l'objet du jour ${day}.`); return; }
      S.slots[day] = 1; save(); sl.classList.remove('ready'); fill(true); SND.pop(); const [x, y] = centerOf(sl); confetti(50, x, y);
      if (Object.keys(S.slots).length === 13) setTimeout(() => { SND.fanfare(); confetti(260); toast('La valise est pleine !', 3000); }, 500);
    });
  });
}
/* ---------- diplôme ---------- */
function diplome(b) {
  const left = b.firstElementChild && b.firstElementChild.firstElementChild; if (!left) return;
  const n = nStickers();
  if (n < 13 && !S.cfg.unlock) {
    const l = document.createElement('div'); l.className = 'pglock';
    l.innerHTML = `<b>Ton diplôme t'attend !</b>Retrouve les 13 objets de Mamie<br>pour le débloquer.<div class="bar"><i style="width:${n / 13 * 100}%"></i></div><div style="margin-top:8px;font-size:24px">${n} / 13</div>`;
    left.appendChild(l);
  } else if (!S.seen.diploma) { S.seen.diploma = 1; save(); setTimeout(() => { SND.fanfare(); confetti(300); say('Félicitations Charlie ! Tu es une grande exploratrice !'); }, 400); }
}

/* ======================================================================
   DESSIN
   ====================================================================== */
const COLORS = ['#2B2420', '#C23B2C', '#F28C28', '#F2C14E', '#3FA34D', '#3FA796', '#2F6FD0', '#7A4BC2', '#E98FA0', '#8A5A2B', '#FFFFFF'];
function openDraw({ key, title, w, h, outline, onDone, lines, stickers }) {
  const ov = $('#draw'); ov.hidden = false; stopSpeak();
  ov.innerHTML = `<div class="dr-top"><button data-a="cancel">Annuler</button><h2></h2><button class="ok" data-a="ok">C'est fini !</button></div><div class="dr-wrap"><canvas></canvas></div><div class="dr-tools"></div>`;
  $('h2', ov).textContent = title;
  const cv = $('canvas', ov), ctx = cv.getContext('2d'); const wrap = $('.dr-wrap', ov);
  /* résolution du dessin calée sur sa taille à l'écran (et non sur la petite case du carnet) : trait net et fin */
  const dpr = Math.min(2, window.devicePixelRatio || 1), view = Math.min((wrap.clientWidth || 1000) / w, (wrap.clientHeight || 700) / h);
  const K = Math.max(1, Math.min(view * dpr, 2400 / Math.max(w, h))); cv.width = Math.round(w * K); cv.height = Math.round(h * K);
  const li = lines ? Object.assign(document.createElement('img'), { className: 'dr-lines', src: lines, alt: '' }) : null; if (li) wrap.appendChild(li);
  const fit = () => { const k = Math.min(wrap.clientWidth / cv.width, wrap.clientHeight / cv.height); cv.style.width = cv.width * k + 'px'; cv.style.height = cv.height * k + 'px';
    if (li) Object.assign(li.style, { width: cv.style.width, height: cv.style.height, left: cv.offsetLeft + 'px', top: cv.offsetTop + 'px' }); };
  let color = outline ? '#C23B2C' : COLORS[0], size = outline ? 26 : 10, eraser = false; const hist = [];
  const bg = () => { if (outline) { ctx.save(); ctx.font = `${parseFloat(outline.font) * K}px 'Ma Shan Zheng'`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3.5 * dpr; ctx.strokeStyle = '#C23B2C'; ctx.strokeText(outline.text, cv.width / 2, cv.height / 2 + 4 * K); ctx.restore(); } };
  const base = async () => { ctx.clearRect(0, 0, cv.width, cv.height); if (!outline) { ctx.fillStyle = '#FFFCF5'; ctx.fillRect(0, 0, cv.width, cv.height); } const u = S.media[key] && await mediaURL(key); if (u) { const im = new Image(); im.src = u; await im.decode().catch(() => {}); ctx.drawImage(im, 0, 0, cv.width, cv.height); } else bg(); };
  base().then(fit); setTimeout(fit, 50);
  const tools = $('.dr-tools', ov);
  COLORS.forEach(c => { const bt = document.createElement('button'); bt.style.background = c; if (c === '#FFFFFF') bt.style.borderColor = '#ccc'; if (c === color) bt.classList.add('on'); bt.onclick = () => { color = c; eraser = false; $$('button', tools).forEach(x => x.classList.remove('on')); bt.classList.add('on'); }; tools.appendChild(bt); });
  [[6, 8], [14, 14], [28, 22]].forEach(([s, d]) => { const bt = document.createElement('button'); bt.className = 'tool sz'; bt.innerHTML = `<i style="width:${d}px;height:${d}px"></i>`; bt.onclick = () => { size = outline ? s * 2 : s; }; tools.appendChild(bt); });
  const tb = (txt, f, lab) => { const bt = document.createElement('button'); bt.className = 'tool'; bt.textContent = txt; bt.setAttribute('aria-label', lab); bt.onclick = f; tools.appendChild(bt); return bt; };
  const er = tb('🧽', () => { eraser = true; $$('button', tools).forEach(x => x.classList.remove('on')); er.classList.add('on'); }, 'Gomme');
  tb('↩︎', () => { const d = hist.pop(); if (d) ctx.putImageData(d, 0, 0); }, 'Annuler le dernier trait');
  tb('🗑', () => { hist.push(ctx.getImageData(0, 0, cv.width, cv.height)); ctx.clearRect(0, 0, cv.width, cv.height); if (!outline) { ctx.fillStyle = '#FFFCF5'; ctx.fillRect(0, 0, cv.width, cv.height); } bg(); }, 'Tout effacer');
  let sticker = null, tray = null;
  if (stickers) {
    tray = document.createElement('div'); tray.className = 'dr-tray'; tray.hidden = true;
    tray.innerHTML = STICKERS.map(f => `<button data-st="${f}"><img src="img/${f}" alt=""></button>`).join('');
    ov.appendChild(tray);
    const sb = tb('', () => { tray.hidden = !tray.hidden; sb.classList.toggle('on', !tray.hidden); if (tray.hidden) { sticker = null; $$('button', tray).forEach(x => x.classList.remove('on')); } }, 'Autocollants');
    sb.classList.add('stk'); sb.innerHTML = `<img src="img/${STICKERS[0]}" alt="">`;
    tray.onclick = e => { const b = e.target.closest('[data-st]'); if (!b) return; sticker = b.dataset.st; $$('button', tray).forEach(x => x.classList.toggle('on', x === b)); SND.tick(); };
    $$('button', tools).forEach(x => { if (x !== sb) x.addEventListener('click', () => { sticker = null; tray.hidden = true; sb.classList.remove('on'); }); });
  }
  let drawing = false, lx, ly;
  const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
  cv.onpointerdown = e => {
    if (sticker) { const [x, y] = pt(e); hist.push(ctx.getImageData(0, 0, cv.width, cv.height)); const im = new Image(); im.onload = () => { const sw = cv.width * 0.2, sh = sw * im.height / im.width; ctx.drawImage(im, x - sw / 2, y - sh / 2, sw, sh); SND.stamp(); }; im.src = 'img/' + sticker; return; }
    cv.setPointerCapture(e.pointerId); drawing = true; hist.push(ctx.getImageData(0, 0, cv.width, cv.height)); if (hist.length > 25) hist.shift(); [lx, ly] = pt(e); line(e, lx + .1, ly + .1); };
  cv.onpointermove = e => { if (!drawing) return; (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(ev => { const [x, y] = pt(ev); line(ev, x, y); }); };
  cv.onpointerup = cv.onpointercancel = () => { drawing = false; if (outline) bg(); };
  function line(e, x, y) {
    const pr = e.pointerType === 'pen' && e.pressure ? 0.5 + e.pressure : 1;
    const css = cv.width / (cv.getBoundingClientRect().width || cv.width);   // pixels du dessin par pixel d'écran
    ctx.save(); ctx.lineCap = ctx.lineJoin = 'round'; ctx.lineWidth = (outline ? size * 0.5 : size * 1.4) * css * pr;
    if (eraser) { if (outline) ctx.globalCompositeOperation = 'destination-out'; ctx.strokeStyle = outline ? '#000' : '#FFFCF5'; } else ctx.strokeStyle = color;
    if (outline && !eraser) ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(lx, ly); ctx.lineTo(x, y); ctx.stroke(); ctx.restore(); lx = x; ly = y;
  }
  const close = () => { ov.hidden = true; ov.innerHTML = ''; removeEventListener('resize', fit); };
  addEventListener('resize', fit);
  ov.querySelector('[data-a=cancel]').onclick = close;
  ov.querySelector('[data-a=ok]').onclick = () => { if (outline) bg(); cv.toBlob(async bl => { await putMedia(key, bl); close(); await onDone(); SND.found(); confetti(70); toast('Magnifique !'); }, 'image/png'); };
}

/* ======================================================================
   SOMMAIRE
   ====================================================================== */
function openTOC() {
  const ov = $('#toc'), body = $('#toc-body'); const groups = [];
  P.forEach((p, i) => { const g = p.day ? 'Jour ' + p.day : (p.kind === 'fin' ? 'La fin' : 'Le début'); let G = groups.find(x => x.g === g); if (!G) groups.push(G = { g, day: p.day, items: [] }); G.items.push([p, i]); });
  body.innerHTML = groups.map(G => `<div class="toc-day"><h3>${G.g}${G.day && S.stickers[G.day] ? `<img src="img/${C.obj[G.day - 1]}.webp" alt="">` : ''}</h3><div class="toc-grid">${G.items.map(([p, i]) => `<button data-i="${i}" class="${i === idx ? 'cur' : ''}"><img loading="lazy" src="thumbs/${p.id}.webp" alt=""><span>${p.title.replace(/^Jour \d+ · /, '').replace(/^Prologue · /, '')}</span></button>`).join('')}</div></div>`).join('');
  $$('button[data-i]', body).forEach(bt => bt.onclick = () => { ov.hidden = true; go(+bt.dataset.i, 0, 0); });
  ov.hidden = false; const c = $('.cur', body); if (c) c.scrollIntoView({ block: 'center' });
}
$('#btn-menu').onclick = openTOC;
$$('[data-close]').forEach(b => b.onclick = () => { b.closest('.ov').hidden = true; if (b.closest('#pass') && view === 'carnet') go(idx, half); });

/* ======================================================================
   PASSEPORT
   ====================================================================== */
/* Les tampons des lieux, jour par jour : ils arrivent dans le passeport quand le jour s'ouvre. */
const STAMPS = [["e09b984a472a4627bde741222bf77c1a", "Tampon du parc de Kowloon", 1], ["a1997b97f69cd902359e62480d45a81f", "Tampon de la jonque", 1], ["191ccce57991b8a49db66abbea856cb7", "Tampon de la baie de Hong Kong", 1], ["3671d40040f64f852eb743bead929a88", "Tampon du Star Ferry", 2], ["9c9ba128acd553ec36d033de1c5d4c4f", "Tampon du Peak Tram", 2], ["792a788cd1f397406c3fb28bc21bab16", "Tampon du temple Man Mo", 2], ["441d52cf801b2c21a2aa32722e618993", "Tampon de Tai Kwun", 2], ["822f250934e0a4874c4c02ccdcc53bd3", "Tampon du tram ding-ding", 2], ["60575c3ce10c3d25ac8a5e4225fddbb5", "Tampon du Monster Building", 2], ["1310afe6beaf43a03a13afede8ba4ee7", "Tampon du temple Wong Tai Sin", 3], ["dd967608237c3d19ad87f23b7b750a60", "Tampon de Choi Hung", 3], ["ae5dfb14b0eede160ac3cc3155ab44ec", "Tampon du jardin Nan Lian", 3], ["c8c72cb4e84ad7130306b0b4bef97496", "Tampon des Dix Mille Bouddhas", 3], ["0ba3cd895659cc6cf200f8accdcac6d2", "Tampon des ruines de Saint-Paul", 4], ["026f33d4fa23130d5dbc1d678e7b0e23", "Tampon de la place du Sénat", 4], ["dc756c992ce96129ab7d0779410a16aa", "Tampon de la tour Eiffel de Macao", 4], ["8dafd54496b4c0bc86ff7bea900ddf9d", "Tampon du train Hong Kong – Canton", 5], ["061c4846e0b6c55c87ecb30cbc17b1ea", "Tampon de la tour de Canton", 5], ["5caf887d23872dc3f14ec9fd8ab4fbd7", "Tampon de la rivière des Perles", 5], ["d26c4f8e532dd3c99b65da19d343a9af", "Tampon des pandas de Chimelong", 6], ["3a82b9b033a23805ba8e3c5276fbb78c", "Tampon des tigres blancs", 6], ["2156b1f5fb6ed957e489f3b61e32f476", "Tampon du safari", 6], ["b2e6a4c7295d38522ade2e3c83f0d44c", "Tampon des drones de Shenzhen", 7], ["fe467e27d2e4ad9e828c62baf8495f1a", "Tampon des robots", 7], ["7c23f8f7e7e90fadf4a39b9d69957b56", "Tampon de la tour Ping An", 7], ["89b2c1b07fd709e9f576cebac4e458ee", "Tampon des cinq moutons", 8], ["b6945938f8620076fa486ba93cbdc838", "Tampon de la maison Chen", 8], ["18dd13b31f66486a26f7e6d1b9a5c22b", "Tampon de la rivière Li", 9], ["ade6fb1cb00cd3689728a17f50ad7d6e", "Tampon du billet de 20 yuans", 9], ["debcf82a10fdfb0d122460c839d87592", "Tampon des pêcheurs", 9], ["0b3a55e79235923a659952830bd96afd", "Tampon de la colline Xianggong", 11], ["46ba6732a1d59da5c54005e0b5c69337", "Tampon du train du retour", 11], ["dbf6b19e179a562c08444b45e4577d99", "Tampon des manèges", 12], ["823578de2caa79af4cef63ee5f0f3993", "Tampon de la parade", 12], ["789369fedadbc484e72de3f59bda8ade", "Tampon du téléphérique", 13], ["3a75f893d0c7abede4ced1e8938150bd", "Tampon du Grand Bouddha", 13]];
const DEST = [['Hong Kong', '香港'], ['Macao', '澳门'], ['Canton', '广州'], ['Shenzhen', '深圳'], ['Guilin et la rivière Li', '桂林'], ['Huangyao', '黄姚']];
let ppSpread = 0;
function openPass() { $('#pass').hidden = false; stopSpeak(); renderPass(); }
$('#btn-pass').onclick = openPass;
function renderPass() {
  const body = $('#pass-body'); const NSP = 7;
  body.innerHTML = `<div class="pp-book"></div><div class="pp-nav"><button data-d="-1">‹</button><span></span><button data-d="1">›</button></div><div class="pp-tray"></div>`;
  const book = $('.pp-book', body), tray = $('.pp-tray', body);
  $('.pp-nav span', body).textContent = ppSpread === 0 ? 'Identité' : `Pages ${ppSpread * 2 - 1}-${ppSpread * 2}`;
  $$('.pp-nav button', body).forEach(bt => bt.onclick = () => { ppSpread = Math.max(0, Math.min(NSP - 1, ppSpread + +bt.dataset.d)); renderPass(); });
  if (ppSpread === 0) {
    book.innerHTML = `<div class="pp-page"><div class="pp-id"><div class="ph">${'<span>ta photo</span>'}</div><div class="l">Prénom</div><div class="v" style="font-family:'Caveat Brush'">Charlie</div><div class="l">Profession</div><div class="v">grande exploratrice</div><div class="l">Pays</div><div class="v">Royaume des dragons</div><div class="l">Valable</div><div class="v">pour toujours !</div></div></div><div class="pp-page"><div class="vh"><span>DESTINATIONS</span><b>旅行</b></div><div class="pp-id pp-dest" style="padding-top:16%">${DEST.map(([a, z], i) => `<div data-i="${i}" class="${S.dest[i] ? 'on' : ''}"><i></i>${a}<b>${z}</b></div>`).join('')}</div></div>`;
    const ph = $('.ph', book); const k = 'pp:photo';
    (async () => { const u = S.media[k] && await mediaURL(k); if (u) ph.innerHTML = `<img src="${u}" alt="">`; })();
    ph.onclick = async () => { const f = await pickPhoto(); if (!f) return; await putMedia(k, await shrink(f, 900)); renderPass(); };
    $$('.pp-dest div', book).forEach(d => d.onclick = () => { const i = d.dataset.i; S.dest[i] = !S.dest[i]; if (!S.dest[i]) delete S.dest[i]; d.classList.toggle('on'); SND.tick(); save(); if (S.dest[i]) say(DEST[i][0]); });
  } else {
    const pages = [ppSpread * 2 - 1, ppSpread * 2];
    book.innerHTML = pages.map(n => `<div class="pp-page" data-n="${n}"><div class="wm">龙</div><div class="vh"><span>VISAS</span><b>签证</b></div><div class="num">${n}</div></div>`).join('');
    Object.entries(S.pp).forEach(([h, v]) => { const pg = book.querySelector(`[data-n="${v.n}"]`); if (pg) pg.appendChild(stampEl(h, v)); });
  }
  const free = Object.keys(S.stamps).filter(h => !S.pp[h]);
  const toWin = STAMPS.filter(([h, , d]) => !S.stamps[h] && open(d));
  tray.innerHTML = free.length || toWin.length ? '' : `<div class="empty">${Object.keys(S.stamps).length ? 'Tous les tampons sont collés. Bravo !' : 'Les tampons des lieux arrivent ici, jour après jour : un toucher pour les gagner, puis on les fait glisser dans le passeport.'}</div>`;
  free.forEach(h => { const im = document.createElement('img'); im.src = `img/${h}.webp`; im.alt = S.stamps[h].alt || ''; im.draggable = false; dragFrom(im, h); tray.appendChild(im); });
  toWin.forEach(([h, alt]) => { const im = document.createElement('img'); im.src = `img/${h}.webp`; im.alt = alt; im.draggable = false; im.className = 'pp-win';
    im.onclick = () => { S.stamps[h] = { alt, t: Date.now() }; save(); SND.stamp(); const [x, y] = centerOf(im); confetti(30, x, y); toast('Tampon gagné : ' + alt.replace(/^Tampon (du |de la |de l'|des |de )?/, '')); renderPass(); };
    tray.appendChild(im); });
  perle();
}
function stampEl(h, v) {
  const im = document.createElement('img'); im.src = `img/${h}.webp`; im.className = 'pp-stamp'; im.draggable = false;
  Object.assign(im.style, { left: v.x * 100 + '%', top: v.y * 100 + '%', transform: `translate(-50%,-50%) rotate(${v.r}deg)` });
  dragFrom(im, h, true); return im;
}
function dragFrom(src, h, placed) {
  src.addEventListener('pointerdown', e => {
    if (ppSpread === 0) { toast('Va sur une page « Visas » pour coller tes tampons'); return; }
    e.preventDefault(); const book = $('.pp-book'); const pr = book.getBoundingClientRect(); const ghost = src.cloneNode(); const gw = pr.width / 2 * 0.3;
    Object.assign(ghost.style, { position: 'fixed', width: gw + 'px', height: 'auto', left: 0, top: 0, zIndex: 90, pointerEvents: 'none', transform: `translate(${e.clientX - gw / 2}px,${e.clientY - gw / 2}px) scale(1.1)`, filter: 'drop-shadow(0 8px 10px rgba(0,0,0,.35))' });
    document.body.appendChild(ghost); if (placed) src.style.opacity = .25; let t0 = Date.now();
    const mv = ev => { ghost.style.transform = `translate(${ev.clientX - gw / 2}px,${ev.clientY - gw / 2}px) scale(1.1)`; };
    const up = ev => {
      removeEventListener('pointermove', mv); removeEventListener('pointerup', up); ghost.remove();
      const pg = document.elementsFromPoint(ev.clientX, ev.clientY).find(x => x.classList && x.classList.contains('pp-page') && x.dataset.n);
      if (placed && Date.now() - t0 < 250 && !pg) { src.style.opacity = 1; return; }
      if (pg) { const r = pg.getBoundingClientRect(); S.pp[h] = { n: +pg.dataset.n, x: (ev.clientX - r.left) / r.width, y: (ev.clientY - r.top) / r.height, r: placed && S.pp[h] ? S.pp[h].r : Math.round(Math.random() * 16 - 8) }; SND.stamp(); }
      else if (placed) { delete S.pp[h]; }
      save(); renderPass();
    };
    addEventListener('pointermove', mv); addEventListener('pointerup', up);
  });
}

/* ======================================================================
   PARENTS (appui long sur la roue)
   ====================================================================== */
(() => {
  const g = $('#btn-gear'); let t;
  const start = e => { e.preventDefault(); g.classList.add('hold'); t = setTimeout(() => { g.classList.remove('hold'); openParent(); }, 1400); };
  const end = () => { clearTimeout(t); g.classList.remove('hold'); };
  g.addEventListener('pointerdown', start); g.addEventListener('pointerup', end); g.addEventListener('pointerleave', end);
  g.addEventListener('click', () => toast('Garde le doigt appuyé (parents)'));
})();
function openParent() {
  const ov = $('#parent'), b = $('#parent-body'); ov.hidden = false;
  b.innerHTML = `
  <label>Sons <input type="checkbox" id="o-sound" ${S.cfg.sound ? 'checked' : ''}></label>
  <label>Affichage <select id="o-mode"><option value="auto">automatique</option><option value="single">une page à la fois</option><option value="double">double page</option></select></label>
  <label>Diplôme débloqué <input type="checkbox" id="o-unlock" ${S.cfg.unlock ? 'checked' : ''}></label>
  <button class="pb" id="o-exit">Changer de profil<small>Revenir à l'écran des profils de la tablette.</small></button>
  <p class="pnote">Pour remettre le carnet à neuf : réglages du carnet de voyage, profil de Jonas ou d'Éric, section Charlie.</p>`;
  $('#o-mode').value = S.cfg.mode;
  $('#o-sound').onchange = e => { S.cfg.sound = e.target.checked; save(); };
  $('#o-mode').onchange = e => { S.cfg.mode = e.target.value; save(); go(idx, 0); };
  $('#o-unlock').onchange = e => { S.cfg.unlock = e.target.checked; save(); };
  $('#o-exit').onclick = () => parent.postMessage('kids-exit', location.origin);
}

/* ======================================================================
   ESPACE DE CHARLIE : accueil, histoires, coloriages, chansons.
   Tout vit dans le carnet : même papier, mêmes polices, même bandeau, mêmes pages qui se tournent.
   ====================================================================== */
const STICKERS = ['14566025ac14b0d813a10bb276b2ba4d.webp', 'cc459c3c89deea0b0695c95393b90600.webp', '1a6e3ec341e432f8fbe1450b9930caca.webp', 'a8c68e21c846af149b3a667dabc7cf5b.webp', '8e6572d12c801b5cce63a832874d65f2.webp', '196a0daceefb6dbcd3b114637210fffd.webp', '2309a78711eb78d27a76af5bc053a617.webp', '368ba0e58182f131fe1087897e8ad72c.webp', '929ae064e41947acbb076154a70158ac.webp', '63d3ed5786f9d1c0cd7f272c804e72d1.webp', 'a18aa4c83de2f7e4fbeb57943f9ea3a5.webp', 'd5c28042f1fb4df4a3d40e2405b1749d.webp', '1d21ded010cbf0b3b1bc2750de40f75c.webp', 'f1058ad4e7f01079f268807cb36ebd6c.webp', 'b1f78e8d6bdd1cc96cfe3b4fe0eb317f.webp', '0fad1ae0c9a4a58fd1d9b211c6478673.webp'];
const T = (() => { try { return parent.TravelKids || null; } catch (e) { return null; } })();
const PK = () => (T && T.pack()) || {};
const esc = t => String(t ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const im = x => !x ? '' : x.startsWith('charlie/') ? x.slice(8) : '/pack/' + x;
const rot = i => [-3, 2, -1.5, 3, -2, 1.2][i % 6];
const kv = document.createElement('main'); kv.id = 'kv'; document.body.insertBefore(kv, $('#dots'));
let view = 'home', book = null;
function setView(v, html, title) {
  view = v; document.body.dataset.view = v;
  kv.hidden = v === 'carnet';
  if (!kv.hidden) { kv.innerHTML = html; kv.scrollTop = 0; }
  if (title != null) $('#ptitle').textContent = title;
}
const door = (k, t, ico) => `<button class="ch-tile" data-go="${k}"><span class="ch-ico"><img src="img/${ico}.webp" alt=""></span><b>${t}</b></button>`;
const sealed = (day) => `<button class="ab-item locked" data-lock><span class="ab-moon lock"><b>${day}</b></span><span class="ab-lbl">Jour ${day}</span><small>${T ? esc(T.doorText(day)) : ''}</small></button>`;
const open = day => !day || !T || T.dayOpen(day);
const lanterns = n => `<span class="ab-lant" aria-hidden="true">${'<i></i>'.repeat(n)}</span>`;
function home() {
  stopBook(); stopSong();
  const n = T ? T.daysToTrip() : 0, d = T ? T.tripDay() : 0;
  const big = n > 0 ? `<small>Encore</small>${n}<small>dodo${n > 1 ? 's' : ''}</small>` : d ? `<small>Jour</small>${d}<small>du voyage</small>` : '';
  setView('home', `<div class="ch-home">
      <h1 class="ch-title">Le carnet de Charlie</h1>
      <div class="ch-hero"><img src="img/accueil-baie.webp" alt="">
        <div class="ch-over gl">${big ? `<div class="ch-big">${big}</div>` : '<div class="ch-big t">Les souvenirs du voyage</div>'}<span class="k">Hong Kong · Macao · Chine du Sud</span></div></div>
      <div class="ch-tiles">
        ${door('livre', 'Mon carnet', 'ico-carnet')}
        ${door('cahier', 'Xiao Long', 'ico-boussole')}
        ${door('stories', 'Histoires du soir', 'ico-lune')}
        ${door('pass', 'Passeport', 'ico-passeport')}
        ${door('color', 'Coloriages', 'ico-crayons')}
        ${door('songs', 'Musique', 'ico-note')}
      </div></div>`, '');
}
/* Les deux livres du voyage, chacun dans son cadre : le double du carnet papier, et le cahier d'aventures de Xiao Long et Mamie Nainai. */
function openBook(k) { stopBook(); stopSong(); setView(k, `<iframe class="ab-frame" src="${k}/index.html" title=""></iframe>`, k === 'livre' ? 'Mon carnet de voyage' : 'Xiao Long et Mamie Nainai'); }
function openCarnet() { stopSong(); P = CP; setView('carnet', '', null); go(Math.min(+(S.seen.last || 0), CP.length - 1), +(S.seen.half || 0)); }
function stories() {
  stopBook(); stopSong();
  const st = PK().kids?.stories || [];
  setView('stories', `<div class="ab-page"><header class="ab-head"><span class="ab-kicker">Une nouvelle histoire chaque soir du voyage</span><h1>Les histoires de Xiao Long</h1></header>
    <div class="ab-grid">${st.map((s, i) => open(s.day) ? `<button class="ab-item" data-story="${i}"><span class="ab-moon"><img src="${im(s.cover)}" alt="" loading="lazy"></span><span class="ab-lbl">Jour ${s.day}</span><small>${esc(s.title.replace(/^Jour \d+ · /, ''))}</small></button>` : sealed(s.day)).join('')}</div></div>`, 'Histoires');
}
/* Une histoire = un petit livre : planches 1118 × 794 (image à gauche, texte à droite), même moteur que le carnet. */
const clean = t => t.replace(/\[[^\]]*\]\s*/g, '').replace(/\s+([,.!?…»])/g, ' $1').trim();
function storyPage(s, p, n) {
  const last = n === s.pages.length - 1, total = s.pages.length;
  const end = last ? `<div class="abs-end"><span class="abs-fin">Fin</span>${T && T.eveningDodo() ? '<button class="kbtn" data-kact="sleep">Bonne nuit, Xiao Long</button>' : ''}</div>` : '';
  const dots = Array.from({ length: total }, (_, k) => `<i class="${k === n ? 'on' : ''}"></i>`).join('');
  return `<div class="sb-page abs${p.pos ? ' ' + p.pos : ''}"><img class="abs-img" src="${im(p.img)}" alt="">
    <div class="abs-panel">${n === 0 ? `<span class="abs-seal"><small>JOUR</small><b>${s.day}</b></span>` : ''}
      <div class="abs-txt">${clean(p.text).split('\n').map(l => `<p>${esc(l)}</p>`).join('')}</div>${end}<div class="abs-dots">${dots}</div></div></div>`;
}
/* Histoire du soir : l'image en plein écran sous la barre du haut, des flèches, un fondu d'une page à l'autre. */
const ARROW = d => `<svg viewBox="0 0 24 24"><path d="${d < 0 ? 'M15 4l-8 8 8 8' : 'M9 4l8 8-8 8'}"/></svg>`;
function openStory(i) {
  const s = (PK().kids?.stories || [])[i]; if (!s || !open(s.day)) return;
  stopBook(); book = { s, n: -1, audio: new Audio(), auto: false, timer: 0 };
  const hasAudio = s.pages.some(p => p.audio);
  setView('book', `<div class="sb"><div class="sb-stage"></div>
    <button class="nav sb-nav" data-bp="-1" aria-label="Page précédente">${ARROW(-1)}</button>
    <button class="nav sb-nav next" data-bp="1" aria-label="Page suivante">${ARROW(1)}</button>
    ${hasAudio ? `<button class="sb-play" data-bplay aria-label="Écouter ou mettre en pause" hidden>${ICO.play}</button>
    <div class="sb-start"><div class="sb-card" role="dialog" aria-label="Histoire du soir"><button class="sb-x" data-sbx aria-label="Fermer"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      <div class="sb-q">Histoire du soir</div>
      <button class="sb-opt" data-bmode="auto"><i class="sb-ic"><svg viewBox="0 0 28 28" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M4 12v4M9 8v12M14 4v20M19 8v12M24 12v4"/></svg></i><span class="sb-tx"><b>Xiao Long raconte</b><small>l'histoire se lit toute seule</small></span></button>
      <button class="sb-opt alt" data-bmode="read"><i class="sb-ic"><svg viewBox="0 0 28 28" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="M14 7C11 5 7 5 3.5 6v15c3.500-1 7.500-1 10.500 1 3-2 7-2 10.500-1V6C21 5 17 5 14 7zM14 7v15"/></svg></i><span class="sb-tx"><b>On lit ensemble</b><small>on tourne les pages à son rythme</small></span></button></div></div>` : ''}</div>`,
    s.title.replace(/^Jour \d+ · /, ''));
  const st = $('.sb-stage', kv); let x0 = null;
  st.addEventListener('pointerdown', e => { x0 = e.clientX; });
  st.addEventListener('pointerup', e => { if (x0 == null) return; const dx = e.clientX - x0; x0 = null; if (Math.abs(dx) > 50) bookPage(book.n + (dx < 0 ? 1 : -1)); });
  /* lecture automatique : à la fin de l'audio d'une page, on passe à la suivante */
  book.audio.addEventListener('ended', () => { if (!book || !book.auto) return; playUI(); if (book.n < book.s.pages.length - 1) book.timer = setTimeout(() => bookPage(book.n + 1), 1400); });
  book.audio.addEventListener('play', playUI); book.audio.addEventListener('pause', playUI);
  bookPage(0);
}
const ICO = {
  play: '<svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>',
  pause: '<svg viewBox="0 0 24 24"><path d="M7 5h4v14H7zM13 5h4v14h-4z"/></svg>',
  ear: '<svg viewBox="0 0 24 24"><path d="M4 14v-2a8 8 0 0116 0v2"/><rect x="3" y="13" width="4" height="7" rx="2"/><rect x="17" y="13" width="4" height="7" rx="2"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M12 6c-2-1.5-5-2-8-1.5V19c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V4.5C17 4 14 4.5 12 6zM12 6v14.5"/></svg>',
  speak: '<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM16 9a4 4 0 010 6M18.5 6.5a7.5 7.5 0 010 11"/></svg>'
};
function playUI() {
  const b = $('.sb-play', kv); if (!b || !book) return;
  const on = !book.audio.paused && !book.audio.ended; b.innerHTML = on ? ICO.pause : ICO.play; b.classList.toggle('on', on);
}
function playPage() {
  if (!book) return; clearTimeout(book.timer); const p = book.s.pages[book.n]; book.audio.pause();
  if (p && p.audio) { book.audio.src = '/pack/' + p.audio; book.audio.currentTime = 0; book.audio.play().catch(() => {}); }
  else { book.audio.removeAttribute('src'); playUI(); }  /* page sans audio : un parent la lit, on tourne à la main, et la lecture racontée reprend à la page suivante */
}
function bookPage(n) {
  if (!book) return; const s = book.s; if (n < 0 || n >= s.pages.length || n === book.n) return;
  const p = s.pages[n], st = $('.sb-stage', kv); if (!st) return;
  book.n = n; if (n && !book.auto) SND.tick(); clearTimeout(book.timer);
  const old = $$('.sb-page', st), el = document.createElement('div');
  el.innerHTML = storyPage(s, p, n); const pg = el.firstElementChild; st.appendChild(pg);
  requestAnimationFrame(() => requestAnimationFrame(() => pg.classList.add('on')));
  setTimeout(() => old.forEach(o => o.remove()), 450);
  $('.sb-nav[data-bp="-1"]', kv).classList.toggle('off', n === 0);
  $('.sb-nav[data-bp="1"]', kv).classList.toggle('off', n === s.pages.length - 1);
  book.audio.pause();
  if (book.auto) playPage(); else playUI();
}
function stopBook() { if (book) { clearTimeout(book.timer); book.audio.pause(); book.audio.src = ''; book = null; } }
document.addEventListener('visibilitychange', () => { if (document.hidden && book) { clearTimeout(book.timer); book.audio.pause(); } });
kv.addEventListener('click', e => { const b = e.target.closest('[data-kact]'); if (b && b.dataset.kact === 'sleep' && T) { stopBook(); T.sleep(); } });
vp.addEventListener('click', e => { const b = e.target.closest('[data-kact]'); if (b && b.dataset.kact === 'sleep' && T) { stopBook(); T.sleep(); } });
/* Coloriages : le dessin du jour, l'atelier du carnet, des autocollants. */
let colItems = [];
function colors() {
  stopBook(); stopSong();
  const cl = PK().kids?.coloriages || [];
  colItems = [{ id: 'blank', title: 'Page blanche' }].concat(cl.map((c, n) => ({ id: 'c' + n, title: c.title, src: c.src, day: c.day })));
  setView('color', `<div class="ab-page"><header class="ab-head"><span class="ab-kicker">Un nouveau dessin chaque jour, et plein d'autocollants</span><h1>Coloriages</h1></header>
    <div class="ab-grid">${colItems.map((c, i) => open(c.day) ? `<button class="ab-item" data-col="${i}"><span class="ab-sheet"><img class="mine" data-colk="col:${c.id}" alt="">${c.src ? `<img src="${im(c.src)}" alt="">` : ''}</span><span class="ab-lbl">${esc(c.title)}</span></button>` : sealed(c.day)).join('')}</div></div>`, 'Coloriages');
  $$('[data-colk]', kv).forEach(async el => { const u = S.media[el.dataset.colk] && await mediaURL(el.dataset.colk); if (u) el.src = u; else el.remove(); });
}
function openColor(i) { const c = colItems[i]; if (!c) return; openDraw({ key: 'col:' + c.id, title: c.title, w: 1500, h: 1000, lines: c.src ? im(c.src) : null, stickers: true, onDone: colors }); }
/* Chansons : seulement celles de Xiao Long pour l'instant. */
const au = new Audio(); let songs = [], song = -1;
function songsView() {
  stopBook();
  const a = PK().album, ch = a && (a.chapters || []).find(c => /Xiao Long/.test(c.title));
  songs = ch ? ch.tracks : [];
  setView('songs', `<div class="ab-page ab-songs"><div class="ab-songs-l"><span class="ab-moon big"><img src="../${esc(ch?.jacket || 'album/disque-8.webp')}" alt=""></span></div>
    <div class="ab-songs-r"><header class="ab-head left"><span class="ab-kicker">L'album du voyage</span><h1>Les chansons de Xiao Long</h1></header>
      <div class="ab-tracks">${songs.map((t, i) => `<button class="ab-track" data-song="${i}"><span class="ab-play"></span><b>${esc(t.title)}</b><small>${Math.floor(t.seconds / 60)}:${String(t.seconds % 60).padStart(2, '0')}</small></button>`).join('') || '<p class="ab-kicker">Les chansons arrivent bientôt.</p>'}</div>
      <div class="k-player"${song < 0 ? ' hidden' : ''}><button class="k-big" data-sp aria-label="Lecture ou pause"></button><div class="k-bar"><i></i></div></div></div></div>`, 'Chansons');
  songUI();
}
function playSong(i) { const t = songs[i]; if (!t) return; if (T) T.pauseParent(); if (song !== i) { song = i; au.src = '/pack/' + t.src; } au.play().catch(() => {}); songUI(); }
function stopSong() { au.pause(); }
function songUI() {
  $$('[data-song]', kv).forEach(b => { b.classList.toggle('on', +b.dataset.song === song); b.classList.toggle('playing', +b.dataset.song === song && !au.paused); });
  const pl = $('.k-player', kv); if (pl) { pl.hidden = song < 0; $('.k-big', pl).classList.toggle('playing', !au.paused); }
}
au.addEventListener('timeupdate', () => { const i = $('.k-bar i', kv); if (i && au.duration) i.style.width = (100 * au.currentTime / au.duration) + '%'; });
['play', 'pause'].forEach(ev => au.addEventListener(ev, songUI));
au.addEventListener('ended', () => { if (song + 1 < songs.length) playSong(song + 1); else { song = -1; songUI(); } });
kv.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { SND.pop(); return ({ carnet: openCarnet, livre: () => openBook('livre'), cahier: () => openBook('cahier'), pass: openPass, stories, color: colors, songs: songsView })[g.dataset.go](); }
  const s = e.target.closest('[data-story]'); if (s) { SND.pop(); return openStory(+s.dataset.story); }
  const c = e.target.closest('[data-col]'); if (c) return openColor(+c.dataset.col);
  const l = e.target.closest('[data-lock]'); if (l) { l.classList.remove('wiggle'); void l.offsetWidth; l.classList.add('wiggle'); SND.miss(); return; }
  const bp = e.target.closest('[data-bp]'); if (bp && book) return bookPage(book.n + +bp.dataset.bp);
  if (e.target.closest('[data-sbx]')) { stopSpeak(); return stories(); }
  const bm = e.target.closest('[data-bmode]'); if (bm && book) { book.auto = bm.dataset.bmode === 'auto'; $('.sb-start', kv)?.remove(); const pl = $('.sb-play', kv); if (pl) pl.hidden = false; if (book.auto) playPage(); return; }
  if (e.target.closest('[data-bplay]') && book) { if (!book.audio.paused) { clearTimeout(book.timer); book.audio.pause(); } else if (book.audio.src && !book.audio.ended && book.audio.currentTime > 0) book.audio.play().catch(() => {}); else playPage(); return; }
  const so = e.target.closest('[data-song]'); if (so) return playSong(+so.dataset.song);
  if (e.target.closest('[data-sp]')) { if (au.paused) au.play().catch(() => {}); else au.pause(); }
});

/* ---------- démarrage ---------- */
document.fonts && document.fonts.ready.then(() => layout());
go(idx, half); perle(); home();
$('#btn-home').onclick = () => { stopSpeak(); if (view === 'book') return stories(); home(); };
window.addEventListener('message', e => { if (e.origin === location.origin && e.data === 'kids-home') home(); });
})();
