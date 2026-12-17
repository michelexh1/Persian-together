// Persian Together – tutto quello che riguarda la lingua persiana: scrittura, pronuncia, confronti, tastiera e lettura del corso
const LEVELS = [
  { code: 'ABC', name: 'Alfabeto',    color: '#d97706' },
  { code: 'A1',  name: 'Primi passi', color: '#1f9d55' },
  { code: 'A2',  name: 'Le basi',     color: '#d42f2f' },
];

// ================= pronuncia =================
// TR: testo persiano → come si legge in lettere italiane · TRW: lo stesso, parola per parola
const TR = {}, TRW = {}, NOTR = new Set(), SAYAS = {};
const FA_LET = /[؀-ۿ]/, isFa = s => FA_LET.test(s || '');
const bare = w => w.replace(/[.,!?؟،؛:«»"“”…()]/g, '');
// «فارسی~fârsi» → registra la pronuncia e restituisce solo il testo persiano
function reg(s) {
  s = (s || '').trim(); const i = s.indexOf('~'); if (i < 0) return s;
  const fa = s.slice(0, i).trim(), tr = s.slice(i + 1).trim(); if (!TR[fa]) TR[fa] = tr;
  const a = fa.split(' ').map(bare).filter(Boolean), b = tr.split(' ').map(bare).filter(Boolean);
  if (a.length === b.length) a.forEach((w, k) => { const x = b[k]; if (!TRW[w] || (/-y?e$/.test(TRW[w]) && !/-y?e$/.test(x))) TRW[w] = x.replace(/-y?e$/, ''); });
  return fa;
}
const trOf = s => NOTR.has(s) ? '' : TR[s] || TRW[bare(s)] || '';
const trAll = s => TR[s] || TRW[bare(s)] || ''; // negli esempi la pronuncia si vede sempre, anche nell'alfabeto
const showTr = () => !P || P.tr !== false;
const FA = s => `<span class="fa" lang="fa" dir="rtl">${s}</span>`;                       // s già pulito
const small = tr => tr && showTr() ? `<small class="tl" dir="ltr">${esc(tr)}</small>` : '';
const E = s => isFa(s) ? `<span class="en">${FA(esc(s))}${small(trOf(s))}</span>` : `<span class="en">${esc(s)}</span>`; // testo persiano con la pronuncia sotto
const EX = s => `<span class="en">${FA(esc(s))}${small(trAll(s))}</span>`;
const MIX = s => esc(s).replace(/[؀-ۿ‌‍](?:[؀-ۿ‌‍ ـ،]*[؀-ۿ‌‍])?/g, m => FA(m)); // italiano con parole persiane in mezzo
const TX = o => isFa(o) && !/[a-zà-ù]{3}/i.test(o) ? E(o) : MIX(o);                      // opzione di risposta: persiano o italiano
const TK = w => esc(w) + small(TRW[bare(w)] || '');                                        // tessera da riordinare
// domanda con un vuoto: la direzione la decide la lingua prevalente (senza gli aiuti tra parentesi)
function QF(s, fill) {
  const core = s.replace(/\([^)]*\)/g, ''), n = (core.match(/[؀-ۿ]/g) || []).length, m = (core.match(/[a-zà-ù]/gi) || []).length, gap = fill == null ? '<span class="blank">_____</span>' : `<b class="gok">${esc(fill)}</b>`;
  if (n <= m) return `<span>${MIX(s).replace('___', gap)}</span>`;
  const hint = (s.match(/\s*\(([^)]*)\)\s*$/) || [])[1], body = hint ? s.replace(/\s*\([^)]*\)\s*$/, '') : s;
  return `<span class="en">${FA(esc(body).replace('___', gap))}${hint ? `<small class="qhint">${MIX(hint)}</small>` : ''}</span>`;
}
// trova la parola dentro la frase d'esempio (solo parola intera)
function inEx(ex, w, fn) {
  let hit = false;
  const r = ex.replace(new RegExp('(^|[\\s«"(])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?=$|[\\s.،؟!:؛»")])'), (m, p) => { hit = true; return p + fn(w); });
  return hit ? r : null;
}
const BL = w => `<span class="en">${FA(esc(w.blank).replace('_____', '<span class="blank">_____</span>'))}${w.exIt ? `<small class="qhint">${esc(w.exIt)}</small>` : ''}</span>`;
const exHtml = w => `<span class="en">${FA(inEx(esc(w.ex), esc(w.en), x => '<mark>' + x + '</mark>') || esc(w.ex))}${small(trAll(w.ex))}${w.exIt ? `<small class="exit">${esc(w.exIt)}</small>` : ''}</span>`;

// ================= confronti =================
// toglie segnetti, punteggiatura e differenze di tastiera (ي/ی, ك/ک, spazio e mezzo spazio): conta solo la parola
const norm = s => String(s ?? '').normalize('NFD').replace(/[ً-ٰٟ̀-ͯـ]/g, '').replace(/ي|ى/g, 'ی').replace(/ك/g, 'ک').replace(/ة/g, 'ه')
  .replace(/[۰-۹]/g, d => d.charCodeAt(0) - 0x6F0).replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).toLowerCase()
  .replace(/[’‘`']/g, '').replace(/[^a-z0-9ء-ی‌ ]/g, ' ').replace(/[؟،؛]/g, ' ')
  .replace(/(^| )(ن?می)[ ‌]+/g, '$1$2').replace(/[ ‌]+(ها(?:ی|یم|یت|یش)?|تر|ترین)(?= |$)/g, '$1').replace(/‌/g, '').replace(/ +/g, ' ').trim();
// pronuncia scritta in lettere italiane, con le varianti più comuni messe insieme (oo = u, q = gh, x = kh…)
const nl = s => String(s).toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/aa/g, 'a').replace(/oo|ou/g, 'u').replace(/ee/g, 'i').replace(/q/g, 'gh').replace(/x/g, 'kh').replace(/w/g, 'v').replace(/(.)\1+/g, '$1');
// chi non ha la tastiera persiana può scrivere come si pronuncia: se è giusto vale come la parola in persiano
function ty(v, target) {
  if (isFa(v) || !/[a-z]/i.test(v) || NOTR.has(target)) return v;
  const tr = TR[target] || TRW[bare(target)]; if (!tr) return v;
  const a = nl(v), b = nl(tr); return a === b || lev(a, b) <= Math.floor(b.length / 6) ? target : v;
}
const letterMask = s => s.length < 2 ? '_' : s.split(' ').map(w => w.replace(/[ء-يٰ-ی]/g, (c, k) => k === 0 ? c : ' _').replace(/‌/g, '')).join('   ');
// suoni uguali scritti con lettere diverse: per il microfono contano come la stessa lettera
const phonWord = w => w.replace(/[ثص]/g, 'س').replace(/[ذضظ]/g, 'ز').replace(/ط/g, 'ت').replace(/ح/g, 'ه').replace(/غ/g, 'ق').replace(/[عء]/g, '') || w;

// ================= tastiera persiana sullo schermo =================
const KB_ROWS = ['ضصثقفغعهخحجچ', 'شسیبلاتنمکگ', 'ظطزژرذدپوآئ؟'];
const KB_PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
let KB_OPEN = localStorage.getItem('pt_kb') ? localStorage.getItem('pt_kb') === '1' : true;
function kbInsert(inp, ch) {
  if (inp.readOnly) return; const a = inp.selectionStart ?? inp.value.length, b = inp.selectionEnd ?? a;
  if (ch === '⌫') { const s = a === b ? Math.max(0, a - 1) : a; inp.value = inp.value.slice(0, s) + inp.value.slice(b); inp.setSelectionRange(s, s); }
  else { inp.value = inp.value.slice(0, a) + ch + inp.value.slice(b); inp.setSelectionRange(a + ch.length, a + ch.length); }
  inp.dispatchEvent(new Event('input', { bubbles: true }));
}
function addKeyboard(inp) {
  inp.dataset.kb = 1; inp.setAttribute('autocapitalize', 'off');
  const box = document.createElement('div'); box.className = 'fakb';
  const draw = () => {
    if (KB_PHONE) KB_OPEN ? inp.setAttribute('inputmode', 'none') : inp.removeAttribute('inputmode'); // sul telefono non si aprono due tastiere insieme
    box.innerHTML = `<button type="button" class="btn ghost sm kbt">⌨️ ${KB_OPEN ? 'Nascondi la tastiera persiana' : 'Mostra la tastiera persiana'}</button>` + (KB_OPEN ? KB_ROWS.map(r => `<div class="kbr" dir="ltr">${[...r].map(c => `<button type="button" class="kbk" data-c="${c}">${c}</button>`).join('')}</div>`).join('')
      + `<div class="kbr" dir="ltr"><button type="button" class="kbk wide" data-c="‌" title="Mezzo spazio">½ spazio</button><button type="button" class="kbk space" data-c=" ">spazio</button><button type="button" class="kbk wide" data-c="⌫">⌫</button></div>` : '');
    box.querySelector('.kbt').onclick = () => { KB_OPEN = !KB_OPEN; localStorage.setItem('pt_kb', KB_OPEN ? '1' : '0'); draw(); };
    box.querySelectorAll('.kbk').forEach(b => { b.onmousedown = e => e.preventDefault(); b.onclick = () => kbInsert(inp, b.dataset.c); });
  };
  draw(); (inp.closest('.row') || inp).insertAdjacentElement('afterend', box);
}
new MutationObserver(() => document.querySelectorAll('[data-fa]:not([data-kb])').forEach(addKeyboard)).observe(document.documentElement, { childList: true, subtree: true });

// ================= lettere =================
const NOJOIN = 'اآدذرزژو', ZWJ = '‍';
const letterForms = c => /[۰-۹]/.test(c) ? null : NOJOIN.includes(c) ? [['da sola', c], ['dopo un\'altra', ZWJ + c]] : [['da sola', c], ['inizio', c + ZWJ], ['in mezzo', ZWJ + c + ZWJ], ['fine', ZWJ + c]];
const formsHtml = c => { const f = letterForms(c); return f ? `<div class="forms">${f.slice().reverse().map(([n, x]) => `<span><b class="fa" lang="fa" dir="rtl">${x}</b><small>${n}</small></span>`).join('')}</div>` : ''; };

// ================= lettura del corso =================
const WORDS = [], PHRASES = [], ITEM = {}, UNITS = [], GRAMMAR = [], READINGS = [], RECAP = {}, PHRASE_CATS = [];
const LESSONS = LEVELS.map(() => []);
const rows = s => s.trim().split('\n').map(l => l.trim()).filter(Boolean);
rows(CATEGORIE).forEach(l => { const [id, lv, icon, name] = l.split('|'); PHRASE_CATS.push({ id, lv: +lv, icon, name }); });
const DIALOGS = [], STORIES = [];
rows(DIALOGHI).forEach(l => {
  const f = l.split('|'); if (l[0] === '#') return DIALOGS.push({ id: f[0].slice(1), lv: +f[1], icon: f[2], it: f[3], steps: [] });
  DIALOGS[DIALOGS.length - 1].steps.push({ npc: reg(f[0]), task: { it: f[1] }, model: reg(f[2]), keys: f[3].split(';').map(g => g.split('/')) });
});
rows(STORIE).forEach(l => {
  const f = l.split('|'); if (l[0] === '#') return STORIES.push({ id: f[0].slice(1), lv: +f[1], icon: f[2], title: f[3], steps: [] });
  STORIES[STORIES.length - 1].steps.push({ npc: reg(f[0]), it: f[1], ok: reg(f[2]), no: [reg(f[3]), reg(f[4])] });
});
CORSO.forEach((src, lv) => {
  let u = null, L = null, cat = '', n = 0;
  const item = x => { const old = ITEM[x.key]; if (old) return old; (x.type === 'w' ? WORDS : PHRASES).push(x); return ITEM[x.key] = x; };
  const lesson = o => { L = { items: [], unit: u, lv, i: LESSONS[lv].length, ...o }; LESSONS[lv].push(L); return L; };
  rows(src).forEach(line => {
    const k = line[0], f = line.split('|');
    if (k === '-') {
      const [a, ...r] = line.slice(1).trim().split('|');
      if (L.let) { // lettera
        const c = a; NOTR.add(c); SAYAS[c] = r[2]; TR[c] = r[0];
        L.items.push(item({ key: 'w:' + c, type: 'w', en: c, it: `«${r[0]}» – ${r[1]}`, lv, i: n++, ex: reg(r[3]), exIt: r[4], blank: null, let: true, name: r[0] }));
      } else if (L.kind === 'w') {
        const en = reg(a), ex = reg(r[1] || ''); if (lv === 0) NOTR.add(en); // nell'alfabeto si impara a leggere: la pronuncia non si vede
        L.items.push(item({ key: 'w:' + en, type: 'w', en, it: r[0], ex, exIt: r[2] || '', lv, i: n++, blank: ex && ex !== en ? inEx(ex, en, () => '_____') : null }));
      } else L.items.push(item({ key: 'p:' + reg(a), type: 'p', en: reg(a), it: r[0], cat: cat || 'path', lv, i: n++ }));
      return;
    }
    if (f[0] === 'U') { u = { lv, icon: f[1], it: f[2], n: UNITS.filter(x => x.lv === lv).length + 1 }; UNITS.push(u); }
    else if (line === 'L') { const j = LESSONS[lv].length; lesson({ kind: 'w', let: true, id: 'l:' + lv + ':' + u.n + ':' + LESSONS[lv].filter(x => x.let && x.unit === u).length }); }
    else if (line === 'W') lesson({ kind: 'w', id: 'w:' + lv + ':' + u.n + ':' + LESSONS[lv].filter(x => x.kind === 'w' && !x.let && x.unit === u).length });
    else if (f[0] === 'P') { cat = f[1]; lesson({ kind: 'p', id: 'p:' + lv + ':' + u.n + ':' + cat }); }
    else if (f[0] === 'G') { const g = { id: f[1], lv, icon: f[2], it: f[3], x: null, tip: null, tb: [], qs: [] }; GRAMMAR.push(g); lesson({ kind: 'g', g, id: 'g:' + g.id }); }
    else if (f[0] === 'X') L.g.x = { it: f[1] };
    else if (f[0] === '!') L.g.tip = { it: f[1] };
    else if (f[0] === 'T') L.g.tb.push([f[1], f[2], reg(f[3])]);
    else if (f[0] === 'Q') L.g.qs.push({ q: f[1], opts: f[2].split(';'), ans: null, why: { it: f[3] } });
    else if (f[0] === 'M') { cat = ''; lesson({ kind: 'p', mix: f[1], asks: [], id: 'x:' + f[1] }); }
    else if (f[0] === 'A') L.asks.push({ q: reg(f[1]), it: f[2], keys: f[3].split(';').map(g => g.split('/')), model: reg(f[4]) });
    else if (f[0] === 'R') { const r = { id: f[1], lv, icon: f[2], title: f[3], sents: [], it: '', qs: [], ask: null }; READINGS.push(r); lesson({ kind: 'r', r, id: 'r:' + r.id }); }
    else if (k === 'E') L.r.sents.push(reg(line.slice(2)));
    else if (k === 'I') L.r.it = line.slice(2);
    else if (k === '?') { const [q, ...o] = line.slice(2).split('|'); L.r.qs.push({ q: reg(q), opts: o.map(reg) }); }
    else if (k === '>') { const [q, it, m] = line.slice(2).split('|'); L.r.ask = { q: reg(q), it, model: reg(m) }; }
    else if (f[0] === 'D') lesson({ kind: 'd', d: DIALOGS.find(x => x.id === f[1]), id: 'd:' + f[1] });
    else if (f[0] === 'S') lesson({ kind: 's', s: STORIES.find(x => x.id === f[1]), id: 's:' + f[1] });
    else if (f[0] === 'V' || f[0] === 'Z') lesson({ kind: f[0].toLowerCase(), tid: f[1], id: f[0].toLowerCase() + ':' + f[1] });
    else console.warn('riga del corso non capita:', line);
  });
});
READINGS.forEach(r => { r.en = r.sents.join(' '); });
rows(FRASI_PIU).forEach((l, i) => { const [cat, a, it] = l.split('|'), en = reg(a), key = 'p:' + en; if (!ITEM[key]) { const x = ITEM[key] = { key, type: 'p', en, it, cat, lv: PHRASE_CATS.find(c => c.id === cat).lv, i: 1000 + i }; PHRASES.push(x); } });
{ let pos = 0; LESSONS.forEach(ls => ls.forEach(x => x.items.forEach(it => { if (it.pos == null) { it.pos = pos++; it.les = x.id; } }))); PHRASES.forEach(p => { if (p.pos == null) p.pos = pos++; }); }

const IRREGULAR = rows(VERBI).map(l => { const [lv, a, b, c, it] = l.split('|'), v = { lv: +lv, base: reg(a), past: reg(b), pp: reg(c), it }; const j = x => `${x[0]} – ${x[1]} – ${x[2]}`; TR[j([v.base, v.past, v.pp])] = j([TR[v.base], TR[v.past], TR[v.pp]]); return v; });
const PITFALLS = { it: rows(ERRORI).map(l => l.split('|').map(reg).join('|')) };
const MINPAIRS = rows(COPPIE).map(l => { const [a, b, s] = l.split('|'); return { a: reg(a), b: reg(b), s }; }), SOUND_TIPS = SUONI;
const SWEET = rows(DOLCI).map(l => { const [a, it] = l.split('|'); return { en: reg(a), it }; });
const TEST_BANK = rows(TEST).map(l => {
  const [lv, skill, txt, q, o, hint] = l.split('|'), x = { lv: +lv, skill, q, hint: hint || '' }, s = reg(txt);
  if (s) x[skill === 'listen' ? 'say' : 'text'] = s;
  if (o[0] === '=') x.ans = o.slice(1).split('/'); else x.opts = o.split(';');
  return x;
});
