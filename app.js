'use strict';
/* Persian Together – app per imparare il persiano in due (interfaccia italiano / فارسی) */

// ================= utilità =================
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const escRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const rand = a => a[Math.floor(Math.random() * a.length)];
const DAY = 86400000;
const dstr = d => { const x = new Date(d); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
const today = () => dstr(Date.now());
const sod = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d.getTime(); };
const recLang = () => 'fa-IR';
function lev(a, b) {
  const m = a.length, n = b.length; const d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
// icone "caramella": l'emoji all'inizio di titoli, schede e pulsanti va in uno <span class="ico">
const EMO_RE = /^(\s*)((?:\p{Extended_Pictographic}|\p{Regional_Indicator})(?:\uFE0F|\u200D(?:\p{Extended_Pictographic})|\p{Regional_Indicator})*\uFE0F?)/u;
function candify(root) {
  root.querySelectorAll('h1, h2, h3, nav button, .btn, .seg button, .switch button, .seg2 button, .stats span, .newstile b').forEach(el => {
    if (el.querySelector(':scope > .ico')) return;
    const n = [...el.childNodes].find(x => x.nodeType === 3 ? x.textContent.trim() : true);
    if (!n || n.nodeType !== 3) return;
    const m = n.textContent.match(EMO_RE); if (!m) return;
    const sp = document.createElement('span'); sp.className = 'ico'; sp.textContent = m[2];
    n.textContent = n.textContent.slice(m[0].length);
    el.insertBefore(sp, n);
    if (m[1]) el.insertBefore(document.createTextNode(m[1]), sp);
  });
}
const html = s => { $('#app').innerHTML = s; candify($('#app')); addReportBtn(); };
// ================= segnala un errore =================
// Senza server: il pulsante apre l'app della posta con già scritto cosa c'era sullo schermo.
// Finché CONTACT_EMAIL è vuoto il pulsante non compare.
var CONTACT_EMAIL = '';
function addReportBtn() {
  const play = CONTACT_EMAIL && $('#app .play'); if (!play) return;
  const b = document.createElement('button'); b.className = 'btn ghost sm repbtn'; b.textContent = '⚠️ ' + t('Segnala un errore'); b.onclick = reportError;
  play.appendChild(b);
}
function reportError() {
  // tutto il testo dell'esercizio (domanda, opzioni, risposta) tranne la barra in alto e questo pulsante
  let what = $('#app .play').innerText;
  $$('#app .play .playhead, #app .play .repbtn').forEach(e => { what = what.replace(e.innerText, ''); });
  what = what.replace(/\n\s*\n+/g, '\n').trim().slice(0, 900);
  const head = $('#app .playhead b');
  const body = `${t('Scrivi qui cosa non va:')}\n\n\n---\n${head ? head.innerText + '\n' : ''}${what}\n---\nPersian Together v${APP_VERSION} · ${LEVELS[P.level].code} · ${lang()}`;
  location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Persian Together · ' + t('Errore da correggere'))}&body=${encodeURIComponent(body)}`;
}
const INTERVALS = [0, 1, 3, 7, 14, 30, 60]; // giorni per "scatola"
const NEVER = 4102444800000; // anno 2100: parola segnata come facile, non torna nel ripasso
const SESSION = 15; // carte per sessione di ripasso: circa 1-2 minuti // percentuale per sbloccare il livello successivo
const AVATARS = ['🦊', '🐼', '🐱', '🐶', '🦁', '🐸', '🐵', '🦄', '🐧', '🐨', '🐯', '🐙', '🌸', '🌻', '⭐', '🚀'];

// ================= interfaccia =================
let P = null;
const lang = () => 'it';
function t(s, v) { let r = s; if (v) for (const k in v) r = r.split('{' + k + '}').join(v[k]); return r; }
const mean = x => x.it;
const val = (x, f) => f === 'en' ? x.en : mean(x);
const M = s => `<span>${MIX(s)}</span>`;
const fmtDate = ts => new Date(ts).toLocaleDateString('it-IT');
const BACK = () => '←';

// parole, frasi, lezioni: lingua.js le legge da corso_*.js ed extra.js

// ================= salvataggio =================
const store = {
  list() { try { return JSON.parse(localStorage.getItem('pt_profiles') || '[]'); } catch { return []; } },
  setList(l) { localStorage.setItem('pt_profiles', JSON.stringify(l)); },
  load(id) { try { return migrateProfile(JSON.parse(localStorage.getItem('pt_p_' + id) || 'null')); } catch { return null; } },
  save(p) {
    localStorage.setItem('pt_p_' + p.id, JSON.stringify(p));
    const l = store.list(); const e = l.find(x => x.id === p.id);
    if (e) { e.name = p.name; e.avatar = p.avatar; e.lang = p.lang; } else l.push({ id: p.id, name: p.name, avatar: p.avatar, lang: p.lang });
    store.setList(l);
  },
  remove(id) { localStorage.removeItem('pt_p_' + id); store.setList(store.list().filter(x => x.id !== id)); },
};
const save = () => { if (P) store.save(P); };
const upgradeSnap = d => d, migrateProfile = p => p;

function newProfile(name, avatar, lng = 'it') {
  return {
    id: 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name, avatar, lang: lng, tr: true, created: Date.now(), level: 0, xp: 0, days: {}, cards: {},
    goal: 50, newPerDay: 10, newLog: {}, badges: {}, best: {}, partner: null,
    coupleWeekly: 700, voice: true, sounds: true, duels: [], learnLog: {}, time: {}, theme: 'auto', lessons: {}, lvv: 2, lsv: 2, stats: { reviews: 0, games: 0, perfect: 0 },
  };
}

// ================= ripetizione dilazionata =================
function grade(key, q) { // 0 non la sapevo, 1 difficile, 2 la sapevo, 3 facile
  const c = P.cards[key] || (P.cards[key] = { box: 0, due: 0, r: 0, w: 0, first: Date.now() }); const was = c.box;
  if (q === 0) { c.box = 0; c.w++; c.due = Date.now(); }
  else {
    if (q === 1) c.box = Math.max(1, c.box);
    else if (q === 2) c.box = Math.min(6, c.box + 1);
    else c.box = 6;
    c.r++;
    // facile = la so già: non torna più nel ripasso. la sapevo = almeno fra 3 giorni
    c.due = q === 3 ? NEVER : sod() + (q === 1 ? 1 : Math.max(3, INTERVALS[c.box])) * DAY;
    if (q === 3) c.known = 1; else delete c.known;
  }
  c.last = Date.now();
  if (was < 3 && c.box >= 3 && !c.lg) { c.lg = 1; P.learnLog = P.learnLog || {}; P.learnLog[today()] = (P.learnLog[today()] || 0) + 1; }
}
function nextLabel(key, q) {
  const box = P.cards[key]?.box || 0;
  if (q === 0) return t('ora');
  if (q === 3) return t('non la rivedi più');
  const nb = q === 1 ? 1 : Math.min(6, box + 1);
  const d = q === 1 ? 1 : Math.max(3, INTERVALS[nb]);
  return d === 1 ? t('domani') : t('{n} giorni', { n: d });
}
function markWeak(key) {
  const c = P.cards[key];
  if (c) { c.box = Math.max(0, c.box - 1); c.due = Date.now(); c.w++; delete c.known; } // se la sbagli di nuovo non è più "facile"
  else P.cards[key] = { box: 0, due: Date.now(), r: 0, w: 1, first: Date.now() };
}
function markGood(key) { const c = P.cards[key]; if (c && c.due <= Date.now()) grade(key, 2); later(() => offerRev(key), 0); }
// pulsante "Ripassa «parola»" dopo una risposta giusta: la parola torna nel ripasso anche se la sai
const REV_FAST = 'match time anagram'.split(' '); // giochi a tempo: niente pulsanti in mezzo
function offerRev(key) {
  const it = ITEM[key], fb = $('#app .play #fb'); if (!it || !fb || DUEL_PLAY) return;
  if (currentView === 'games' && REV_FAST.includes(CUR_GAME)) return;
  const c = P.cards[key]; if (c && c.due <= Date.now()) return; // è già nel ripasso di oggi
  $$('#app .revadd').forEach(b => b.parentNode.removeChild(b));
  fb.insertAdjacentHTML('afterend', revBtnHtml(key));
}
// il pulsante stesso (anche dentro le domande dei quiz, che passano subito alla domanda dopo)
const revBtnHtml = (key, hideWord) => ITEM[key] ? `<button class="btn ghost sm revadd" data-k="${esc(key)}">🔁 ${hideWord ? t('Ripassa questa parola') : `${t('Ripassa')} «${FA(esc(ITEM[key].en))}»`}</button>` : '';
document.addEventListener('click', e => {
  const b = e.target.closest && e.target.closest('.revadd'); if (!b || b.disabled) return;
  addToReview(b.dataset.k); b.disabled = true; b.textContent = '✓ ' + t('Tornerà nel prossimo ripasso'); sfx('tap');
});
function addToReview(key) {
  const c = P.cards[key];
  if (c) { c.due = Date.now(); c.box = Math.min(c.box, 1); }
  else P.cards[key] = { box: 0, due: Date.now(), r: 0, w: 0, first: Date.now() };
  save();
}

// ================= parole aggiunte a mano =================
// P.mine = [{ k: chiave, at: quando, en, m }]: en e m (significato) solo per le parole che l'app non ha
function loadMine() { // le parole scritte dall'utente esistono solo nel suo profilo
  Object.keys(ITEM).forEach(k => { if (ITEM[k].mine) delete ITEM[k]; });
  (P?.mine || []).forEach(x => { if (x.m) ITEM[x.k] = { key: x.k, type: 'w', en: x.en, it: x.m, fa: x.m, lv: 0, i: 0, ex: '', blank: null, mine: true }; });
}
const mineList = () => (P.mine || []).filter(x => ITEM[x.k]).map(x => ITEM[x.k]);
// tutto quello che può tornare nel ripasso: parole fino al tuo livello, frasi, e quelle aggiunte a mano (anche di livelli più alti)
const revPool = () => [...wordPool(), ...PHRASES, ...mineList().filter(x => x.mine || (x.type === 'w' && x.lv > P.level))];
// «Ripassale»: prima le parole aggiunte a mano (da più tempo non viste), poi quelle che sbagli di più
function reviewList() {
  const mine = mineList().map(x => [x.key, P.cards[x.key]]).filter(([, c]) => c && !c.known).sort((a, b) => (a[1].last || 0) - (b[1].last || 0)), has = new Set(mine.map(([k]) => k));
  return [...mine, ...myHardList().filter(([k]) => !has.has(k))];
}
function addMine(en, m) { // m vuoto = parola che l'app ha già
  en = en.trim().replace(/\s+/g, ' '); m = (m || '').trim().replace(/\s+/g, ' ');
  const own = m ? null : findApp(en); if (!m && !own) return null;
  const k = own ? own.key : 'm:' + en.toLowerCase();
  P.mine = [m ? { k, at: Date.now(), en, m } : { k, at: Date.now() }, ...(P.mine || []).filter(x => x.k !== k)];
  loadMine(); addToReview(k); delete P.cards[k].known; save(); return ITEM[k];
}
function delMine(k) {
  const own = ITEM[k] && ITEM[k].mine, c = P.cards[k];
  P.mine = (P.mine || []).filter(x => x.k !== k);
  if (c && (own || (!c.r && !c.w))) delete P.cards[k]; // una parola dell'app già studiata tiene i suoi progressi
  loadMine(); save();
}
const findApp = s => { const n = norm(s); return n ? [...WORDS, ...PHRASES].find(x => norm(x.en) === n) : null; };
function suggestApp(s) { // cerca in persiano e nel significato
  const n = norm(s), q = s.trim().toLowerCase(); if (q.length < 2) return [];
  const sc = x => { const e = norm(x.en), m = mean(x).toLowerCase(), p = nl(TR[x.en] || ''); return (n && e === n) || (!isFa(s) && p && p === nl(s)) ? 0 : m.split(/\s*[,;،]\s*/).includes(q) ? 1 : n && e.startsWith(n) ? 2 : m.startsWith(q) ? 3 : x.type === 'p' && n.length > 3 && e.includes(n) ? 5 : 9; };
  const seen = new Set(), all = [...WORDS, ...PHRASES].map(x => [sc(x), x]).filter(([k]) => k < 9), some = all.some(([k]) => k < 5);
  return all.filter(([k]) => k < 5 || !some) // le frasi che contengono la parola solo se non c'è di meglio
   .sort((a, b) => a[0] - b[0] || a[1].en.length - b[1].en.length).map(([, x]) => x).filter(x => !seen.has(x.key) && seen.add(x.key)).slice(0, 5);
}
function mineModal() {
  const m = modal(`<h2>➕ ${t('Aggiungi parole da ripassare')}</h2>
    <div class="formgrid"><label class="wide">${t('Parola o frase in persiano')}<input class="txt" id="mw" dir="auto" data-fa autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="80"></label>
      <div class="wide minesug" id="ms"><span class="muted">${t('Se non sai come si dice, scrivila nella tua lingua: la cerco tra le parole dell\'app.')}</span></div>
      <label class="wide">${t('Cosa significa')}<input class="txt" id="mm" dir="auto" autocomplete="off" maxlength="120" placeholder="${t('Solo se la parola non è tra quelle proposte')}"></label></div>
    <div class="feedback" id="mf"></div>
    <div class="row" style="justify-content:flex-end"><button class="btn primary" id="ma">➕ ${t('Aggiungi')}</button></div><div id="ml"></div>`);
  const w = m.querySelector('#mw'), tr = m.querySelector('#mm'), fb = m.querySelector('#mf'), sug = m.querySelector('#ms'), hint = sug.innerHTML;
  const say = (txt, ok) => { fb.className = 'feedback ' + (ok ? 'ok' : 'ko'); fb.innerHTML = txt; };
  const home = () => { const c = $('.hardmini'); if (c) { c.outerHTML = hardMini(); candify($('.hardmini')); } };
  const list = () => {
    const xs = mineList();
    m.querySelector('#ml').innerHTML = xs.length ? `<h3 style="margin:14px 0 8px">✍️ ${t('Le tue parole')} (${xs.length})</h3><div class="plist minelist">${xs.map(x => `<div class="prow"><div style="min-width:0;flex:1"><div class="en">${E(x.en)}</div><div class="it" dir="auto">${esc(mean(x))}</div></div><span class="st">${P.cards[x.key]?.known ? '✅ ' : ''}<button class="btn ghost sm" data-del="${esc(x.key)}" title="${t('Togli dalla lista')}" aria-label="${t('Togli dalla lista')}">🗑️</button></span></div>`).join('')}</div>` : '';
    m.querySelectorAll('[data-del]').forEach(b => b.onclick = () => { delMine(b.dataset.del); list(); home(); });
    candify(m.querySelector('#ml'));
  };
  const add = (en, mm) => {
    const x = addMine(en, mm); if (!x) return false;
    sfx('ok'); say('✓ ' + t('Aggiunta: {w}', { w: E(x.en) + ' = ' + M(mean(x)) }), true); w.value = tr.value = ''; sug.innerHTML = hint; list(); home(); w.focus(); return true;
  };
  w.oninput = () => {
    fb.textContent = ''; const xs = suggestApp(w.value);
    sug.innerHTML = xs.length ? xs.map((x, i) => `<button class="btn sm" data-s="${i}">➕ <span>${E(x.en)}</span> · <span class="muted" dir="auto">${esc(mean(x))}</span></button>`).join('') : w.value.trim().length < 2 ? hint : `<span class="muted">${t('Questa non è nell\'app: scrivi tu cosa significa.')}</span>`;
    candify(sug); sug.querySelectorAll('[data-s]').forEach(b => b.onclick = () => add(xs[+b.dataset.s].en, ''));
  };
  const go_ = () => {
    if (!w.value.trim()) { say(t('Scrivi prima la parola.')); return w.focus(); }
    if (!isFa(w.value)) { say(t('Qui serve la parola scritta in persiano.')); return w.focus(); }
    if (!add(w.value, tr.value)) { say(t('Scrivi anche cosa significa.')); tr.focus(); }
  };
  m.querySelector('#ma').onclick = go_; w.onkeydown = tr.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); go_(); } };
  list(); w.focus();
}

// ================= valori derivati =================
const learnedOf = (p, type) => Object.entries(p.cards).filter(([k, c]) => c.box >= 3 && (!type || k[0] === type)).length;
const learned = type => learnedOf(P, type);
const lvName = i => t(LEVELS[i].name);
function checkUnlock() {
  let up = false;
  while (P.level < LEVELS.length - 1 && lessonsDone(P.level) === LESSONS[P.level].length && examOk(P.level)) { P.level++; up = true; }
  if (up) { toast(t('🎉 Nuovo livello sbloccato: {l}!', { l: LEVELS[P.level].code + ' – ' + lvName(P.level) })); confetti(); sfx('win'); save(); }
}
function streakOf(has) {
  const d = new Date(); if (!has(dstr(d))) d.setDate(d.getDate() - 1);
  let n = 0; while (has(dstr(d))) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const myStreak = () => streakOf(k => (P.days[k] || 0) > 0);
function weekKeys() { const d = new Date(); const back = (d.getDay() + 6) % 7; const ks = []; for (let i = back; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); ks.push(dstr(x)); } return ks; }
const wordPool = () => WORDS.filter(w => w.lv <= P.level);
let DUEL_PLAY = null; // sfida in corso con un gioco normale
const gameLv = () => DUEL_PLAY ? DUEL_PLAY.d.lvl : P.level;
const gamePool = () => DUEL_PLAY ? WORDS.filter(w => w.lv <= DUEL_PLAY.d.lvl) : metInPath(WORDS, 24);
const dueCount = pool => { const now = Date.now(); return pool.filter(x => P.cards[x.key] && P.cards[x.key].due <= now).length; };
const newLeft = () => Math.max(0, P.newPerDay - (P.newLog[today()] || 0));
const newAvail = pool => Math.min(newLeft(), pool.filter(x => !P.cards[x.key]).length);

function addXP(n) {
  if (n <= 0) return;
  const d = today(); const before = P.days[d] || 0;
  P.days[d] = before + n; P.xp += n;
  if (before < P.goal && before + n >= P.goal) { toast(t('🎯 Obiettivo di oggi raggiunto!')); confetti(); sfx('win'); }
  checkBadges(); save(); topbar();
}

// ================= medaglie =================
// Ogni medaglia: categoria, test, e (se si può contare) il progresso [fatto, obiettivo] per "Quasi tue".
// Le segrete si vedono come ❓ finché non le conquisti.
const studyDays = () => Object.keys(P.days).filter(k => P.days[k] > 0).sort();
const lessonsTotal = (min = 1) => Object.values(P.lessons || {}).filter(s => s >= min).length;
const myDuels = () => (P.duels || []).filter(d => d.res && d.res[P.id]);
const duelsWon = () => myDuels().filter(d => { try { return duelOutcome(d).win > 0; } catch { return false; } }).length;
const nFriends = () => Object.keys(P.friends || {}).length;
const studiedToday = () => (P.days[today()] || 0) > 0;
const hourNow = () => new Date().getHours();
const lvIdx = code => LEVELS.findIndex(L => L.code === code);
const cnt = (id, icon, name, desc, cat, get, goal) => ({ id, icon, name, desc, cat, test: () => get() >= goal, prog: () => [Math.min(goal, get()), goal] });
const BADGES = [
  // primi passi: si conquistano subito
  { id: 'first', icon: '🌱', name: 'Primo passo', desc: 'Completa il primo ripasso', cat: 'start', test: () => P.stats.reviews > 0 },
  cnt('lesson1', '🗺️', 'Prima lezione', 'Completa la prima lezione del percorso', 'start', () => lessonsTotal(), 1),
  cnt('game1', '🎮', 'Primo gioco', 'Finisci il primo gioco', 'start', () => P.stats.games, 1),
  { id: 'test', icon: '📝', name: 'Mi metto alla prova', desc: "Fai il test d'ingresso", cat: 'start', test: () => !!P.placement },
  { id: 'goal1', icon: '🎯', name: 'Centro!', desc: "Raggiungi l'obiettivo di un giorno", cat: 'start', test: () => Object.values(P.days).some(v => v >= P.goal) },
  { id: 'today1', icon: '📅', name: 'Giornata completa', desc: 'Finisci tutta la lezione di oggi', cat: 'start', test: () => (P.stats.todays || 0) > 0 },
  // costanza
  cnt('s3', '🔥', 'Tre di fila', '3 giorni consecutivi', 'streak', () => myStreak(), 3),
  cnt('s7', '🔥', 'Una settimana', '7 giorni consecutivi', 'streak', () => myStreak(), 7),
  cnt('s14', '🔥', 'Due settimane', '14 giorni consecutivi', 'streak', () => myStreak(), 14),
  cnt('s30', '🏆', 'Un mese intero', '30 giorni consecutivi', 'streak', () => myStreak(), 30),
  cnt('s100', '💎', 'Cento giorni', '100 giorni consecutivi', 'streak', () => myStreak(), 100),
  cnt('d10', '📆', '10 giorni di studio', 'Studia in 10 giorni diversi', 'streak', () => studyDays().length, 10),
  cnt('d50', '📆', '50 giorni di studio', 'Studia in 50 giorni diversi', 'streak', () => studyDays().length, 50),
  cnt('goal10', '🎯', 'Obiettivo x10', "Raggiungi l'obiettivo del giorno 10 volte", 'streak', () => Object.values(P.days).filter(v => v >= P.goal).length, 10),
  cnt('today10', '📅', 'Dieci giornate complete', 'Finisci la lezione di oggi 10 volte', 'streak', () => P.stats.todays || 0, 10),
  // parole e frasi
  cnt('w10', '📒', 'Prime 10 parole', '10 parole imparate', 'words', () => learned(), 10),
  cnt('w50', '📗', '50 parole', '50 parole imparate', 'words', () => learned(), 50),
  cnt('w150', '📘', '150 parole', '150 parole imparate', 'words', () => learned(), 150),
  cnt('w250', '📕', '250 parole', '250 parole imparate', 'words', () => learned(), 250),
  cnt('w500', '📚', '500 parole', '500 parole imparate', 'words', () => learned(), 500),
  cnt('w1000', '🏛️', '1000 parole', '1000 parole imparate', 'words', () => learned(), 1000),
  cnt('ph25', '💬', 'Chiacchierone', '25 frasi imparate', 'words', () => learned('p'), 25),
  cnt('ph100', '🗣️', 'Parlo come un nativo', '100 frasi imparate', 'words', () => learned('p'), 100),
  cnt('rev100', '🧠', '100 ripassi', 'Ripassa 100 carte', 'words', () => P.stats.reviews, 100),
  cnt('rev1000', '🧠', '1000 ripassi', 'Ripassa 1000 carte', 'words', () => P.stats.reviews, 1000),
  // lezioni e livelli
  cnt('l5', '🧭', '5 lezioni', 'Completa 5 lezioni', 'levels', () => lessonsTotal(), 5),
  cnt('l20', '🧭', '20 lezioni', 'Completa 20 lezioni', 'levels', () => lessonsTotal(), 20),
  cnt('l50', '🧭', '50 lezioni', 'Completa 50 lezioni', 'levels', () => lessonsTotal(), 50),
  cnt('star10', '⭐', 'Tre stelle', 'Prendi 3 stelle in 10 lezioni', 'levels', () => lessonsTotal(3), 10),
  cnt('exam1', '🎓', 'Primo attestato', 'Supera un esame di livello', 'levels', () => Object.keys(P.exams || {}).length, 1),
  cnt('exam3', '📜', 'Collezionista di attestati', 'Supera 3 esami di livello', 'levels', () => Object.keys(P.exams || {}).length, 3),
  { id: 'lvA1', icon: '🔤', name: 'So leggere!', desc: "Completa l'alfabeto e sblocca l'A1", cat: 'levels', test: () => P.level >= lvIdx('A1') },
  { id: 'lvA2', icon: '🌿', name: 'Livello A2', desc: "Sblocca l'A2", cat: 'levels', test: () => P.level >= lvIdx('A2') },
  { id: 'lvB1', icon: '🌳', name: 'Livello B1', desc: "Sblocca il B1", cat: 'levels', test: () => P.level >= lvIdx('B1') },
  { id: 'lvB1p', icon: '🏔️', name: 'Livello B1+', desc: "Sblocca il B1+", cat: 'levels', test: () => P.level >= lvIdx('B1+') },
  { id: 'lvB2', icon: '🦅', name: 'Livello B2', desc: "Sblocca il B2", cat: 'levels', test: () => P.level >= lvIdx('B2') },
  { id: 'lvB2p', icon: '🕌', name: 'Livello B2+', desc: "Sblocca il B2+", cat: 'levels', test: () => P.level >= lvIdx('B2+') },
  { id: 'lvC1', icon: '👑', name: 'Livello C1', desc: "Sblocca il C1", cat: 'levels', test: () => P.level >= lvIdx('C1') },
  cnt('xp1k', '✨', '1000 XP', 'Guadagna 1000 XP', 'levels', () => P.xp, 1000),
  cnt('xp5k', '🌟', '5000 XP', 'Guadagna 5000 XP', 'levels', () => P.xp, 5000),
  cnt('xp20k', '💫', '20000 XP', 'Guadagna 20000 XP', 'levels', () => P.xp, 20000),
  // giochi
  cnt('g10', '🕹️', '10 partite', 'Finisci 10 giochi', 'games', () => P.stats.games, 10),
  cnt('g50', '🕹️', '50 partite', 'Finisci 50 giochi', 'games', () => P.stats.games, 50),
  cnt('g200', '🎰', 'Giocatore incallito', 'Finisci 200 giochi', 'games', () => P.stats.games, 200),
  cnt('perfect', '💯', 'Perfetto', 'Un quiz senza errori', 'games', () => P.stats.perfect, 1),
  cnt('perfect10', '💯', 'Perfezionista', '10 quiz senza errori', 'games', () => P.stats.perfect, 10),
  cnt('speed', '⚡', 'Fulmine', '30 punti nella sfida a tempo', 'games', () => P.best.time || 0, 30),
  cnt('speed60', '🌩️', 'Saetta', '60 punti nella sfida a tempo', 'games', () => P.best.time || 0, 60),
  cnt('anag', '🔤', 'Mago delle lettere', '30 punti negli anagrammi', 'games', () => P.best.anagram || 0, 30),
  // insieme: partner e amici
  { id: 'couple', icon: '💞', name: 'Insieme', desc: 'Collega il partner', cat: 'together', test: () => !!P.partner },
  cnt('cs7', '💑', 'Coppia costante', '7 giorni di fila insieme', 'together', () => coupleStreak(), 7),
  cnt('cs30', '💍', 'Inseparabili', '30 giorni di fila insieme', 'together', () => coupleStreak(), 30),
  { id: 'cw', icon: '🥂', name: 'Settimana top', desc: 'Obiettivo settimanale di coppia', cat: 'together', test: () => !!P.partner && coupleWeekXP() >= P.coupleWeekly },
  cnt('friend1', '🤝', 'Primo amico', 'Aggiungi un amico', 'together', nFriends, 1),
  cnt('friend3', '👥', 'Compagnia', 'Aggiungi 3 amici', 'together', nFriends, 3),
  cnt('duel1', '⚔️', 'Sfidante', 'Gioca la prima sfida', 'together', () => myDuels().length, 1),
  cnt('win1', '🥇', 'Prima vittoria', 'Vinci una sfida', 'together', duelsWon, 1),
  cnt('win10', '🏅', 'Campione', 'Vinci 10 sfide', 'together', duelsWon, 10),
  cnt('duel25', '🛡️', 'Sempre in gara', 'Gioca 25 sfide', 'together', () => myDuels().length, 25),
  { id: 'msg1', icon: '💌', name: 'Bigliettino', desc: 'Scrivi un messaggio al partner o agli amici', cat: 'together', test: () => !!P.msg || (P.stats.msgs || 0) > 0 },
  { id: 'wg', icon: '🎁', name: 'Scommessa', desc: 'Proponi un obiettivo di gruppo con premio', cat: 'together', test: () => !!P.wg },
  // segrete
  { id: 'owl', icon: '🦉', name: 'Gufo notturno', desc: 'Studia dopo le 23', cat: 'secret', secret: true, test: () => studiedToday() && (hourNow() >= 23 || hourNow() < 4) },
  { id: 'early', icon: '🐓', name: 'Mattiniero', desc: 'Studia prima delle 7', cat: 'secret', secret: true, test: () => studiedToday() && hourNow() >= 4 && hourNow() < 7 },
  { id: 'weekend', icon: '🏖️', name: 'Anche nel weekend', desc: 'Studia sabato e domenica dello stesso weekend', cat: 'secret', secret: true,
    test: () => studyDays().some(k => { const d = new Date(k + 'T12:00'); return d.getDay() === 6 && (P.days[dstr(d.getTime() + DAY)] || 0) > 0; }) },
  { id: 'back', icon: '🔄', name: 'Bentornato!', desc: 'Torna a studiare dopo almeno una settimana di pausa', cat: 'secret', secret: true,
    test: () => studyDays().some((k, i, all) => i > 0 && (new Date(k + 'T12:00') - new Date(all[i - 1] + 'T12:00')) / DAY >= 7) },
  { id: 'marathon', icon: '🏃', name: 'Maratona', desc: '300 XP in un giorno solo', cat: 'secret', secret: true, test: () => Object.values(P.days).some(v => v >= 300) },
  { id: 'nowruz', icon: '🌷', name: 'Nowruz', desc: 'Studia nel giorno del capodanno persiano', cat: 'secret', secret: true, test: () => studyDays().some(k => /-03-(20|21)$/.test(k)) },
  { id: 'xmas', icon: '🌷', name: 'Nowruz mobârak!', desc: 'Studia il giorno del capodanno persiano', cat: 'secret', secret: true, test: () => studyDays().some(k => /-03-2[01]$/.test(k)) },
  { id: 'love', icon: '💘', name: 'San Valentino', desc: 'Studiate tutti e due a San Valentino', cat: 'secret', secret: true,
    test: () => { const d = partnerData(); return !!d && Object.keys(P.days).some(k => /-02-14$/.test(k) && P.days[k] > 0 && (d.days[k] || 0) > 0); } },
  { id: 'twins', icon: '👯', name: 'Anime gemelle', desc: 'Fate lo stesso numero di XP nello stesso giorno', cat: 'secret', secret: true,
    test: () => { const d = partnerData(); return !!d && Object.keys(P.days).some(k => P.days[k] >= 20 && d.days[k] === P.days[k]); } },
  { id: 'comeback', icon: '🦸', name: 'Rimonta', desc: 'Vinci una sfida dopo averne perse 3 di fila', cat: 'secret', secret: true,
    test: () => { let lost = 0; for (const d of myDuels().filter(d => { try { return duelOutcome(d).done; } catch { return false; } }).sort((a, b) => (a.res[P.id].at || 0) - (b.res[P.id].at || 0))) { const w = duelOutcome(d).win; if (w > 0 && lost >= 3) return true; lost = w < 0 ? lost + 1 : 0; } return false; } },
];
const BADGE_CATS = [['start', '🌱', 'Primi passi'], ['streak', '🔥', 'Costanza'], ['words', '📚', 'Parole e frasi'], ['levels', '🗺️', 'Lezioni e livelli'], ['games', '🎮', 'Giochi'], ['together', '👥', 'Insieme'], ['secret', '❓', 'Segrete']];
function checkBadges() {
  const fresh = [];
  BADGES.forEach(b => {
    if (!P.badges[b.id]) { let ok = false; try { ok = b.test(); } catch { } if (ok) { P.badges[b.id] = Date.now(); fresh.push(b); } }
  });
  if (!fresh.length) return;
  save();
  // tante insieme (per esempio dopo l'aggiornamento): un solo avviso; poche: festa per ognuna
  if (fresh.length > 3) return setTimeout(() => toast('🏅 ' + t('Hai conquistato {n} medaglie! Guardale nel Profilo.', { n: fresh.length })), 400);
  fresh.forEach((b, k) => setTimeout(() => medalPop(b), 400 + k * 2600));
}
function medalPop(b) {
  const d = document.createElement('div'); d.className = 'medalpop';
  d.innerHTML = `<div class="mpi">${b.icon}</div><div><div class="mpk">${b.secret ? '🤫 ' + t('Medaglia segreta!') : '🏅 ' + t('Nuova medaglia!')}</div><b>${t(b.name)}</b><div class="mpd">${t(b.desc)}</div></div>`;
  d.onclick = () => d.remove(); document.body.appendChild(d); candify(d); sfx('win');
  setTimeout(() => d.classList.add('out'), 2300); setTimeout(() => d.remove(), 2700);
}
// riquadro medaglie: le ultime conquistate, quelle quasi raggiunte, e la tendina con tutte
function badgesCard(owned, mine) {
  const has = id => Array.isArray(owned) ? owned.includes(id) : !!owned[id];
  const got = BADGES.filter(b => has(b.id)), tot = BADGES.length;
  const tile = (b, prog) => { const on = has(b.id), hide = b.secret && !on;
    const p = prog && b.prog ? b.prog() : null;
    return `<div class="badge ${on ? '' : 'off'} ${hide ? 'secret' : ''} ${p && !on ? 'near' : ''}"><div class="bi">${hide ? '❓' : b.icon}</div><b>${hide ? t('Medaglia segreta') : t(b.name)}</b><span>${hide ? t('Scoprila studiando…') : t(b.desc)}</span>
      ${p ? `<div class="bprog"><div style="width:${p[0] / p[1] * 100}%"></div></div><span class="bnum">${p[0]}/${p[1]}</span>` : ''}</div>`; };
  const recent = mine ? got.slice().sort((x, y) => owned[y.id] - owned[x.id]).slice(0, 4) : got.slice(-4).reverse();
  const near = mine ? BADGES.filter(b => !has(b.id) && b.prog).map(b => ({ b, r: b.prog()[0] / b.prog()[1] })).sort((x, y) => y.r - x.r).slice(0, 3).map(x => x.b) : [];
  return `<div class="card"><div class="spread"><h2>🏅 ${t('Medaglie')}</h2><b>${got.length}/${tot}</b></div>
    <div class="pbar" style="--c:#f59e0b;margin:6px 0 14px"><div style="width:${got.length / tot * 100}%"></div></div>
    ${recent.length ? `<h3 class="bh">${t('Ultime conquistate')}</h3><div class="badges">${recent.map(b => tile(b)).join('')}</div>` : `<p class="muted">${t('Ancora nessuna medaglia: la prima arriva con il primo ripasso!')}</p>`}
    ${near.length ? `<h3 class="bh">${t('Quasi tue')}</h3><div class="badges">${near.map(b => tile(b, true)).join('')}</div>` : ''}
    <details class="ball"><summary>${t('Tutte le medaglie')} (${got.length}/${tot})</summary>
      ${BADGE_CATS.map(([c, ic, nm]) => { const bs = BADGES.filter(b => b.cat === c);
        return `<h3 class="bh">${ic} ${t(nm)} <span class="muted">${bs.filter(b => has(b.id)).length}/${bs.length}</span></h3><div class="badges">${bs.map(b => tile(b, mine && !has(b.id))).join('')}</div>`; }).join('')}
    </details></div>`;
}

// ================= voce =================
let EN_VOICE = null, EN_LOCAL = null, VOICES = [];
let VOICE_HELD = '', NET_BAD = false; // la voce già sentita resta quella; se la voce online si blocca si passa a quella del dispositivo
// voci persiane: Edge su Windows ha Dilara e Farid (online, molto naturali). Molti telefoni non ne hanno: allora resta la pronuncia scritta
const VOICE_RANK = v => /natural/i.test(v.name) ? 0 : /online|google/i.test(v.name) ? 1 : 2;
function loadVoices() {
  if (!window.speechSynthesis) return;
  const had = !!EN_VOICE;
  VOICES = speechSynthesis.getVoices().filter(v => /^(fa|per|fas|prs)\b/i.test(v.lang.replace('_', '-'))).sort((a, b) => VOICE_RANK(a) - VOICE_RANK(b) || (a.voiceURI < b.voiceURI ? -1 : 1));
  EN_LOCAL = VOICES.find(v => v.localService) || null;
  EN_VOICE = VOICES.find(v => v.voiceURI === VOICE_HELD) || (NET_BAD && EN_LOCAL) || VOICES[0] || null;
  if (!had && EN_VOICE && currentView === 'home' && !$('#app .play')) VIEWS.home(); // le voci arrivano un attimo dopo l'apertura
}
if (window.speechSynthesis) { speechSynthesis.onvoiceschanged = loadVoices; loadVoices(); }

const voiceVol = () => +(localStorage.getItem('pt_vol') || 1); // volume della voce e degli effetti dentro l'app (0.25–1)
const effRate = r => r;
const spoken = s => SAYAS[s] || String(s).replace(/ ?\([^)]*\)/g, '').replace(/_{2,}/g, '، ').replace(/\s*–\s*/g, '، ');
let UTT = 0; // numero dell'ultima lettura chiesta: quelle vecchie non parlano più
function hush() { UTT++; if (window.speechSynthesis) speechSynthesis.cancel(); }
function utter(s, rate) {
  s = SAYAS[s] || s; if (!EN_VOICE) return;
  const mk = (p, v) => { const u = new SpeechSynthesisUtterance(spoken(p, v)); u.lang = (v?.lang || recLang()).replace('_', '-'); if (v) u.voice = v; u.rate = effRate(rate, v); u.pitch = 1; u.volume = voiceVol(); return u; };
  const busy = speechSynthesis.speaking || speechSynthesis.pending; hush(); const me = UTT;
  // Chrome (anche su Android) taglia le frasi lunghe dopo circa 15 secondi: i testi lunghi li legge una frase alla volta
  const parts = s.length > 180 ? (s.match(/[^.!?؟]+[.!?؟]+["”]?|[^.!?؟]+$/g) || [s]).map(x => x.trim()).filter(Boolean) : [s];
  const from = (n, v) => parts.slice(n).forEach((p, j) => {
    const u = mk(p, v);
    if (v) u.onstart = () => { VOICE_HELD = v.voiceURI; };
    // le voci "Natural" hanno bisogno di internet: se non va, continua con la voce del dispositivo e tiene quella, senza andare avanti e indietro
    if (v && !v.localService && EN_LOCAL) u.onerror = e => {
      if (me !== UTT || e.error === 'interrupted' || e.error === 'canceled') return;
      NET_BAD = true; VOICE_HELD = ''; EN_VOICE = EN_LOCAL; speechSynthesis.cancel(); from(n + j, EN_LOCAL);
    };
    speechSynthesis.speak(u);
  });
  // se stava già parlando, un attimo di pausa: altrimenti sul telefono si mangia l'inizio della parola
  if (busy) setTimeout(() => { if (me === UTT) from(0, EN_VOICE); }, 90); else from(0, EN_VOICE);
}
// se l'app va in secondo piano la voce si ferma (e su Android non resta bloccata quando torni)
document.addEventListener('visibilitychange', () => { if (document.hidden) hush(); });
function speak(s) {
  if (!P || !P.voice || !EN_VOICE) return;
  utter(s, 1);
}
function setVol(v) { localStorage.setItem('pt_vol', v); sayNow('سلام! صدای من این‌طور است.'); stay(); }
const SAY = [];
let AC = null;
function sfx(type) {
  if (!P || P.sounds === false) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state !== 'running') AC.resume().catch(() => { }); // dopo essere tornati nell'app (o prima del primo tocco) l'audio è in pausa
    const seq = { ok: [[660, .07], [990, .12]], ko: [[200, .2]], win: [[523, .1], [659, .1], [784, .1], [1047, .3]], tap: [[520, .04]] }[type];
    let t0 = AC.currentTime;
    seq.forEach(([f, d]) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type === 'ko' ? 'triangle' : 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(.13 * voiceVol(), t0); g.gain.exponentialRampToValueAtTime(.001, t0 + d);
      o.connect(g).connect(AC.destination); o.start(t0); o.stop(t0 + d + .02); t0 += d * .9;
    });
  } catch { }
}
const sayBtn = s => EN_VOICE && isFa(s) ? `<button class="say" title="${t('Ascolta')}" onclick="event.stopPropagation();speak(SAY[${SAY.push(s) - 1}])">🔊</button>` : '';

// ================= interfaccia di base =================
let timers = [];
function clearTimers() { if (window.CUR_REC) { try { CUR_REC.abort(); } catch { } CUR_REC = null; } timers.forEach(x => { clearInterval(x); clearTimeout(x); }); timers = []; document.onkeydown = null; }
const later = (fn, ms) => timers.push(setTimeout(fn, ms));
function toast(msg) { const d = document.createElement('div'); d.className = 'toast'; d.textContent = msg; $('#toasts').appendChild(d); setTimeout(() => d.remove(), 3200); }
function confetti() {
  const em = ['🎉', '✨', '⭐', '💜', '🎊', '💛'];
  for (let i = 0; i < 28; i++) {
    const s = document.createElement('span'); s.className = 'confetti'; s.textContent = rand(em);
    s.style.left = Math.random() * 100 + 'vw'; s.style.animationDuration = (1.6 + Math.random() * 1.6) + 's'; s.style.animationDelay = Math.random() * .4 + 's';
    document.body.appendChild(s); setTimeout(() => s.remove(), 3800);
  }
}
const NAV = [['home', '🏠', 'Home'], ['games', '🎮', 'Giochi'], ['phrases', '💬', 'Frasi'], ['together', '👥', 'Insieme'], ['profile', '👤', 'Profilo'], ['settings', '⚙️', 'Impostazioni']]; // scheda 'about' (La nostra storia) pronta ma nascosta: da aggiungere qui quando Michele e Atieh decidono
let currentView = '';
function topbar() {
  applyTheme();
  if (!P) { $('#top').hidden = true; return; }
  const dx = P.days[today()] || 0; const pct = Math.min(100, dx / P.goal * 100);
  $('#top').hidden = false;
  $('#top').innerHTML = `<div class="bar"><div class="brand" onclick="go('home')"><img class="logo" src="icon-logo-192.png" alt=""> <span dir="ltr">Persian Together</span></div>
    <div class="stats"><span title="${t('Giorni di fila')}">🔥 ${myStreak()}</span><span title="XP">⭐ ${P.xp}</span>
    <span class="lvl">${LEVELS[P.level].code}</span>
    <button class="me" onclick="go('profile')">${P.avatar} ${esc(P.name)}</button></div></div>
    <div class="goalbar" title="${dx}/${P.goal} XP"><div style="width:${pct}%"></div></div>
    <nav>${NAV.map(([v, ic, l]) => `<button class="${v === currentView || (v === 'together' && ['couple', 'friends', 'partner'].includes(currentView)) ? 'active' : ''}" onclick="go('${v}')">${ic} ${t(l)}</button>`).join('')}</nav>`;
  candify($('#top'));
  const a = $('nav .active'); if (a && IS_PHONE) a.scrollIntoView({ inline: 'center', block: 'nearest' });
}
const VIEWS = {};
// ridisegna le impostazioni senza tornare in cima (e senza interrompere la voce di prova)
function stay() { const y = window.scrollY; currentView = 'settings'; topbar(); VIEWS.settings(); window.scrollTo(0, y); }
function go(view, ...args) {
  endDuelPlay(); clearTimers(); SAY.length = 0;
  hush();
  currentView = view; topbar();
  VIEWS[view](...args); window.scrollTo(0, 0);
}
function pickFile(cb) {
  const inp = $('#filein'); inp.value = '';
  if (IS_PHONE) inp.removeAttribute('accept'); // sul telefono i file arrivati da WhatsApp spesso non risultano ".json": li mostriamo tutti
  inp.onchange = async () => {
    const f = inp.files[0]; if (!f) return;
    let d = null; try { const txt = await f.text(); try { d = JSON.parse(txt); } catch { d = await parseShared(txt); } } catch { }
    if (d) cb(d); else toast(t('File non valido'));
  };
  inp.click();
}
const IS_PHONE = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// --- installazione sul telefono ---
let INSTALL_EVT = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); INSTALL_EVT = e; });
window.addEventListener('appinstalled', () => { INSTALL_EVT = null; localStorage.setItem('pt_installed', '1'); document.querySelectorAll('.installtip').forEach(x => x.remove()); installedScreen(); });
const IS_STANDALONE = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const IS_IOS = /iPhone|iPad|iPod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
function installCard() {
  if (!location.protocol.startsWith('http') || !IS_PHONE || IS_STANDALONE() || +localStorage.getItem('pt_noinstall') > Date.now()) return '';
  return `<div class="card installtip"><div class="spread"><div><h2>📲 ${t('Installa l\'app sul telefono')}</h2><p class="muted">${t('Così la apri dall\'icona, a schermo intero, anche senza internet.')}</p></div>
    <div class="row"><button class="btn primary" onclick="installApp()">📲 ${t('Installa')}</button><button class="btn ghost" onclick="localStorage.setItem('pt_noinstall', Date.now() + 7 * DAY); this.closest('.card').remove()">${t('Non ora')}</button></div></div></div>`;
}
async function installApp() {
  if (INSTALL_EVT) {
    INSTALL_EVT.prompt(); const r = await INSTALL_EVT.userChoice; INSTALL_EVT = null;
    if (r.outcome === 'accepted') installedScreen();
    return;
  }
  const steps = !IS_PHONE ? [t('Apri questa pagina con Google Chrome o Microsoft Edge.'), t('Clicca l\'icona di installazione a destra nella barra dell\'indirizzo (oppure menu ⋮ › Trasmetti, salva e condividi › Installa).'), t('Conferma con «Installa»: Persian Together si apre in una finestra sua e la trovi nel menu Start.')]
    : IS_IOS ? [t('Apri questa pagina con Safari.'), t('Premi il tasto Condividi (il quadrato con la freccia verso l\'alto).'), t('Scegli «Aggiungi alla schermata Home», poi «Aggiungi».'), t('Chiudi Safari e apri Persian Together dall\'icona sulla schermata Home.')]
    : [t('Apri questa pagina con Google Chrome.'), t('Premi i tre puntini ⋮ in alto a destra.'), t('Scegli «Installa app» (oppure «Aggiungi a schermata Home» e poi «Installa»).'), t('Apri Persian Together dall\'icona: si vede a schermo intero, senza la barra dell\'indirizzo.')];
  const m = modal(`<h2>📲 ${t('Come installarla')}</h2><ol class="isteps">${steps.map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="mx">${t('Ho capito')}</button></div>`);
  m.querySelector('#mx').onclick = () => m.remove();
}
// una pagina web non può togliersi da sola dal telefono: spieghiamo come fare, dopo aver salvato un backup
// all'apertura dal link: scegli subito se installare o continuare nel browser
// dopo l'installazione il browser resta aperto: spieghiamo di aprire l'app dall'icona (un sito non può aprirla da solo)
function installedScreen(already) {
  if (document.querySelector('.gate.done')) return;
  document.querySelectorAll('.modal-bg').forEach(x => x.remove());
  const m = modal(`<div class="gate done"><div class="gate-ic"><img src="icon-logo-192.png" alt=""></div>
    <h2>${already ? '✅ ' + t('L\'app è già installata') : '🎉 ' + t('App installata!')}</h2>
    <p>${t('Chiudi questa pagina e apri Persian Together dall\'icona sulla schermata Home (o tra le tue app): si apre a schermo intero.')}</p>
    ${!already && !IS_IOS ? `<p class="muted">${t('Su Android puoi anche premere «Apri» nel messaggio che compare in basso.')}</p>` : ''}
    <button class="btn ghost" id="gw">🌐 ${t('Continua sul web')}</button>
    ${already ? `<button class="btn ghost sm" id="gre">${t('Non ce l\'hai più? Installala di nuovo')}</button>` : ''}</div>`);
  const close = () => { sessionStorage.setItem('pt_web', '1'); m.remove(); };
  m.onclick = e => { if (e.target === m) close(); };
  m.querySelector('#gw').onclick = close;
  const re = m.querySelector('#gre'); if (re) re.onclick = () => { localStorage.removeItem('pt_installed'); m.remove(); installApp(); };
}
async function appAlreadyInstalled() {
  if (localStorage.getItem('pt_installed') === '1') return true;
  if (navigator.getInstalledRelatedApps) { try { return (await navigator.getInstalledRelatedApps()).length > 0; } catch (e) { } }
  return false;
}
// prima apertura: prima si sceglie la lingua, poi arriva la proposta di installare (già nella lingua giusta)

async function installGate() {
  if (!location.protocol.startsWith('http') || IS_STANDALONE() || sessionStorage.getItem('pt_web')) return;
  if (await appAlreadyInstalled()) return installedScreen(true);
  const m = modal(`<div class="gate"><div class="gate-ic"><img src="icon-logo-192.png" alt=""></div>
    <h2><span dir="ltr">Persian Together</span></h2>
    <p class="muted">${t('Installala: la apri dall\'icona, a schermo intero, anche senza internet.')}</p>
    <button class="btn primary lg" id="gi">📲 ${t('Installa l\'app')}</button>
    <button class="btn ghost" id="gw">🌐 ${t('Continua sul web')}</button></div>`);
  const close = () => { sessionStorage.setItem('pt_web', '1'); m.remove(); };
  m.onclick = e => { if (e.target === m) close(); };
  m.querySelector('#gw').onclick = close;
  m.querySelector('#gi').onclick = () => { m.remove(); installApp(); };
}
// versione per PC: l'icona creata da INSTALLA.bat apre il sito con ?pc=1 (le versioni vecchie aprivano il file)
if (/[?&]pc=1\b/.test(location.search)) localStorage.setItem('pt_pc', '1');
const IS_PCAPP = location.protocol === 'file:' || localStorage.getItem('pt_pc') === '1';
function uninstallApp() {
  const steps = IS_IOS ? [t('Tieni premuta l\'icona di Persian Together sulla schermata Home.'), t('Scegli «Rimuovi app», poi «Elimina app».')]
    : IS_PHONE ? [t('Tieni premuta l\'icona di Persian Together sulla schermata Home.'), t('Scegli «Disinstalla» (o trascinala su «Disinstalla») e conferma.')]
    : !IS_PCAPP ? [t('Apri Persian Together dall\'icona sul computer.'), t('Premi i tre puntini ⋮ in alto a destra e scegli «Disinstalla Persian Together».')]
    : [t('Premi «Disinstalla adesso» qui sotto.'), t('Il computer chiede se aprire Windows PowerShell: premi «Apri».'), t('Nella finestra che si apre scrivi «s» e premi Invio. Poi ti chiede se cancellare anche i progressi: rispondi «n» per tenerli.'), t('Se non succede niente: apri il menu Start e cerca «Disinstalla Persian Together».')];
  const m = modal(`<h2>🗑️ ${t('Disinstallare l\'app')}</h2>
    <p class="muted" style="margin-top:8px">⚠️ ${t('Disinstallando l\'app i tuoi progressi potrebbero essere cancellati. Prima salva un backup: potrai ripristinarlo quando la reinstalli.')}</p>
    <div class="row" style="margin-top:10px"><button class="btn primary" id="mb">💾 ${t('Salva un backup')}</button></div>
    <ol class="isteps">${steps.map(x => `<li>${x}</li>`).join('')}</ol>
    <div class="row" style="justify-content:flex-end;margin-top:12px">${IS_PCAPP ? `<a class="btn danger" href="persiantogether-disinstalla:">🗑️ ${t('Disinstalla adesso')}</a>` : ''}<button class="btn" id="mx">${IS_PCAPP ? t('Annulla') : t('Ho capito')}</button></div>`);
  localStorage.removeItem('pt_installed');
  m.querySelector('#mb').onclick = () => exportBackup();
  m.querySelector('#mx').onclick = () => m.remove();
}
function download(name, obj) {
  if (IS_PHONE && navigator.share) {
    // Chrome su Android non lascia condividere i file .json: sul telefono li mandiamo come testo (.txt), che WhatsApp accetta e l'app sa leggere
    const tname = name.replace(/\.json$/i, '.txt');
    const f = window.File ? new File([JSON.stringify(obj)], tname, { type: 'text/plain' }) : null;
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: tname }).catch(() => { }); return 'shared'; }
  }
  const b = new Blob([JSON.stringify(obj)], { type: 'application/json' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const safeName = s => (s.replace(/[^\w]+/g, '_').replace(/^_+|_+$/g, '') || 'profilo');
function ring(v, max) {
  const r = 42, c = 2 * Math.PI * r, p = Math.min(1, v / max);
  return `<div class="ring"><svg width="110" height="110" viewBox="0 0 110 110"><circle cx="55" cy="55" r="${r}" fill="none" stroke="#e6e2d9" stroke-width="12"/>
    <circle cx="55" cy="55" r="${r}" fill="none" stroke="${p >= 1 ? '#16a34a' : '#f59e0b'}" stroke-width="12" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - p)}" transform="rotate(-90 55 55)"/>
    <text x="55" y="61" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${Math.round(p * 100)}%</text></svg>
    <div><div class="big" style="margin:0">${v}<small> / ${max} XP</small></div></div></div>`;
}
function levelsPath() {
  return `<div class="path">${LEVELS.map((L, i) => {
    const n = LESSONS[i].length, d = lessonsDone(i), locked = i > P.level;
    return `<div class="lv ${i === P.level ? 'cur' : ''} ${locked ? 'locked' : ''}" style="--c:${L.color}" onclick="openLevel(${i})" title="${locked ? t('Bloccato') : t('Apri le lezioni')}">
      <b>${locked ? '🔒 ' : d === n ? '✅ ' : ''}${L.code}</b><div class="nm">${lvName(i)}</div>
      <div class="pbar"><div style="width:${Math.round(d / n * 100)}%"></div></div>
      <div class="muted" style="font-size:.78rem;margin-top:4px">${t('{a}/{b} lezioni', { a: d, b: n })}</div></div>`;
  }).join('')}</div>`;
}

// ================= percorso a lezioni =================
// ogni livello è diviso in lezioni da ~2 minuti; si sbloccano in ordine e finirle tutte (≥80%) apre il livello dopo
const LESSON_PASS = 0.8;
// percorso lineare: un esempio si mostra solo quando la regola che usa è già stata spiegata
const ruleDone = g => !!(P.lessons || {})['g:' + g] || LESSONS.findIndex(ls => ls.some(l => l.id === 'g:' + g)) < P.level;
const exOk = w => !!w.ex && (!w.need || ruleDone(w.need));
// per giochi e ripassi: solo quello già incontrato nel percorso; chi è all'inizio riceve le prime cose del percorso, in ordine
function metInPath(list, min) {
  const ok = x => x.lv < P.level || !!P.cards[x.key] || !!(P.lessons || {})[x.les];
  const met = list.filter(ok); if (met.length >= min) return met;
  return [...met, ...list.filter(x => !ok(x) && x.lv <= P.level).sort((a, b) => a.pos - b.pos).slice(0, min - met.length)];
}
const phrasePool = () => DUEL_PLAY ? PHRASES.filter(p => p.lv <= DUEL_PLAY.d.lvl) : metInPath(PHRASES, 10);
// frasi di context.js: {parola nuova} e [forma giusta;sbagliata;sbagliata]
const ctxSplit = s => s.split(/(\{[^{}]*\})/).filter(Boolean).map(x => x[0] === '{' ? { w: 1, s: x.slice(1, -1).split('=')[0] } : { s: x });
const ctxRight = s => s.replace(/\[([^\];]*);[^\]]*\]/g, '$1');
const ctxPlain = c => ctxSplit(c.en).map(x => ctxRight(x.s)).join('');
const ctxHtml = (c, gap) => FA(ctxHtml0(c, gap)) + (gap ? '' : small(trAll(ctxPlain(c))));
const ctxHtml0 = (c, gap) => ctxSplit(c.en).map(x => { // gap: 'w' = manca la parola nuova, 'g' = manca la forma del verbo
  if (x.w && gap === 'w') return '<span class="blank">_____</span>';
  const h = x.s.split(/(\[[^\]]*\])/).map(y => y[0] === '[' ? (gap === 'g' ? '<span class="blank">_____</span>' : esc(ctxRight(y))) : esc(y)).join('');
  return x.w ? `<mark class="neww">${h}</mark>` : h; }).join('').replace(/(<span class="blank">_____<\/span>)([,.?!;:]+)/g, '<span style="white-space:nowrap">$1$2</span>');
const isVerb = x => /^\S*[aei]r(e|si|sene)\b/.test(x.it || ''); // dalla traduzione: andare, vestirsi…
const ctxOpts = c => (c.en.match(/\[([^\]]*)\]/) || ['', ''])[1].split(';').filter(Boolean);
const ctxWord = c => { const w = ctxRight(ctxSplit(c.en).find(x => x.w).s); return /^[A-Z][a-z]/.test(w) && !/^[A-Z]/.test(c.w.en) ? w[0].toLowerCase() + w.slice(1) : w; };
const ctxOnce = xs => { const seen = new Set(); return shuffle(xs).filter(c => !seen.has(c.src) && seen.add(c.src)); }; // una domanda per frase
const sameMean = (a, b) => { const k = x => mean(x).toLowerCase().split(/\s*[,/();،]\s*/).filter(Boolean), m = k(b); return k(a).some(x => m.includes(x)); };
const ctxGram = (c, g) => { const o = ctxOpts(c); return { sub: '📗 ' + t('Scegli la forma giusta'), prompt: ctxHtml(c, 'g') + `<div class="muted ctxtr" dir="auto">${MIX(gTx(c))}</div>`, ltr: true, opts: o, right: o[0], full: E(ctxPlain(c)), sayFull: ctxPlain(c), g, few: true }; };
const ctxFill = (c, ctx) => ({ sub: '✏️ ' + t('Quale parola manca?'), prompt: ctxHtml(c, 'w') + `<div class="muted ctxtr" dir="auto">${MIX(gTx(c))}</div>`, ltr: true, few: true, key: c.w.key, right: ctxWord(c), sayFull: ctxPlain(c), full: E(ctxPlain(c)),
  opts: [ctxWord(c), ...shuffle(ctx.filter(x => x.src !== c.src && !sameMean(x.w, c.w) && ctxWord(x) !== ctxWord(c))).sort((a, b) => (isVerb(b.w) === isVerb(c.w)) - (isVerb(a.w) === isVerb(c.w))).map(ctxWord).filter((w, i, a) => a.indexOf(w) === i).slice(0, 3)] });
const unitName = u => lang() === 'fa' ? u.fa : u.it;
const lessonStars = (lv, i) => (P.lessons || {})[LESSONS[lv][i].id] || 0;
const kindIcon = k => ({ p: '💬', g: '📗', r: '📖', d: '🗣️', s: '🎭', v: '🎯', z: '🔁', c: '✏️', m: '🧩', j: '🏋️' })[k] || '📘';
const lessonTitle = l => l.kind === 'j' ? 'Palestra dei verbi: ' + TEMPI[l.tense] : l.kind === 'm' && l.rtitle ? l.rtitle : l.kind === 'm' ? t('Parole che conosci, frasi nuove') : l.kind === 'v' ? t('Mini-verifica') : l.kind === 'z' ? t('Riepilogo delle unità {a}-{b}', { a: Math.max(1, l.unit.n - 2), b: l.unit.n }) : l.kind === 'g' ? gTitle(l.g) : l.kind === 'r' ? l.r.title : l.kind === 'd' ? (lang() === 'fa' ? l.d.fa : l.d.it) : l.kind === 's' ? t(l.s.title) : l.let ? l.items.map(x => x.en).join(' · ') : l.items.slice(0, 3).map(x => l.kind === 'w' ? x.en : mean(x)).join(' · ');
const lessonLabel = l => ({ j: 'Tabella ed esercizi', m: t('{n} frasi', { n: new Set(l.ctx?.map(c => c.src)).size }), g: t('Grammatica'), r: t('Lettura'), d: t('Dialogo'), s: t('Storia'), v: t('{n} domande', { n: 10 }), z: t('{n} domande', { n: 20 }) })[l.kind] || (l.kind === 'c' ? t('Esercizi con parole nuove') : l.mix ? t('Metti insieme') : l.kind === 'p' ? t('Frasi') : l.let ? (/[۰-۹]/.test(l.items[0].en) ? t('Cifre') : t('Lettere')) : t('Parole')) + ' · ' + l.items.length;
const gTx = o => o ? o.it : ''; // \u200f: una spiegazione in farsi che comincia con una parola persiana resta da destra a sinistra
const gTitle = g => lang() === 'fa' ? g.fa : g.it;
const gForm = f => f;
const gLabel = l => l === '+' ? '✅ ' + t('Affermativa') : l === '-' ? '❌ ' + t('Negativa') : l === '?' ? '❓ ' + t('Domanda') : MIX(t(l));
function gTheoryHtml(g) {
  return `<h2>${g.icon} ${esc(gTitle(g))}</h2><p dir="auto" style="line-height:1.7;margin-top:8px">${MIX(gTx(g.x))}</p>
    ${g.uses ? `<h3 class="gsub">📌 ${t('Quando si usa')}</h3><ol class="guses">${g.uses.map(u => `<li><b dir="auto">${esc(lang() === 'fa' ? u.fa : u.it)}</b>
      <div class="gex"><i>${E(u.en)}</i> ${sayBtn(u.en)}<div class="muted" dir="auto">${esc(lang() === 'fa' ? u.tfa : u.tit)}</div></div></li>`).join('')}</ol>` : ''}
    ${g.keys ? `<div class="gkeys"><b>🔍 ${t('Parole spia')}</b><div dir="ltr">${g.keys.split(/,\s*/).map(k => `<span>${esc(k)}</span>`).join('')}</div></div>` : ''}
    ${g.tb.length ? `<h3 class="gsub">🧩 ${t('Come si forma')}</h3>` : ''}
    <table class="gtable"><tbody>${g.tb.map(r => `<tr><th>${gLabel(r[0])}</th><td><b>${TX(r[1])}</b></td><td>${EX(r[2])} ${sayBtn(r[2])}</td></tr>`).join('')}</tbody></table>
    ${g.tip ? `<div class="gtip" dir="auto">⚠️ ${MIX(gTx(g.tip))}</div>` : ''}`;
}
const lessonsDone = lv => LESSONS[lv].filter(l => lessonStars(lv, l.i) > 0).length;
const lessonOpen = (lv, i) => lv <= P.level && (lv < P.level || i === 0 || lessonStars(lv, i - 1) > 0 || lessonStars(lv, i) > 0);
const nextLesson = lv => LESSONS[lv].find(l => !lessonStars(lv, l.i) && lessonOpen(lv, l.i));
let PATH_LV = null;
// livelli già superati facendo le lezioni, ma con qualche lezione nuova o spostata lì: la segnalo, altrimenti non si vedrebbe
const newBelow = () => LEVELS.map((L, i) => ({ i, left: LESSONS[i].length - lessonsDone(i), done: lessonsDone(i) })).filter(x => x.i < P.level && x.left > 0 && x.done > x.left * .5);
function openLevel(lv) {
  if (lv > P.level) return toast('🔒 ' + t('Completa tutte le lezioni del livello {l} per sbloccare il successivo.', { l: LEVELS[P.level].code }));
  PATH_LV = lv; PATH_ALL = false; go('path');
}
let PATH_ALL = false;
const toPath = () => requestAnimationFrame(() => { const el = document.getElementById('percorso'); if (el) window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70); });
// il percorso ora vive nella Home: chi apre "path" (fine lezione, esame, Esci) arriva alla Home, già sul percorso
VIEWS.path = () => { currentView = 'home'; topbar(); VIEWS.home(); toPath(); };
function pathSection() {
  const lv = PATH_LV ?? P.level, L = LEVELS[lv], ls = LESSONS[lv], done = lessonsDone(lv), nx = nextLesson(lv);
  const at = nx ? nx.i : ls.length - 1, from = Math.max(0, Math.min(at - 2, ls.length - 8)), shown = PATH_ALL ? ls : ls.slice(from, from + 8);
  const tile = l => { const st = lessonStars(lv, l.i), open = lessonOpen(lv, l.i);
    return `<button class="lesson ${st ? 'done' : ''} ${open ? '' : 'locked'} ${nx === l ? 'next' : ''}" style="--c:${L.color}" ${open ? `onclick="startLesson(${lv},${l.i})"` : 'disabled'}>
      <div class="ln">${open ? kindIcon(l.kind) : '🔒'} ${t('Lezione {n}', { n: l.i + 1 })}</div>
      <div class="lw">${MIX(lessonTitle(l))}</div>
      <div class="ls">${st ? '⭐'.repeat(st) + '☆'.repeat(3 - st) : open ? lessonLabel(l) : ''}</div></button>`; };
  const go1 = nx ? `<button class="btn primary lg" onclick="startLesson(${lv},${nx.i})">▶️ ${t('Continua: {l} lezione {n}', { l: L.code, n: nx.i + 1 })}</button>`
    : examOpen(lv) && !examOk(lv) ? `<button class="btn primary lg" onclick="examIntro(${lv})">🎓 ${t('Fai l\'esame {l}', { l: L.code })}</button>` : '';
  return `<div class="card pathcard" id="percorso"><div class="spread"><h2>🗺️ ${t('Il tuo percorso')}</h2>${go1}</div>
    <div class="seg lvseg">${LEVELS.map((X, i) => `<button class="${i === lv ? 'on' : ''}" onclick="openLevel(${i})">${i > P.level ? '🔒 ' : lessonsDone(i) === LESSONS[i].length && examOk(i) ? '✅ ' : ''}${X.code}</button>`).join('')}</div>
    ${newBelow().filter(x => x.i !== lv).map(x => `<div class="spread" style="margin:8px 0"><span>🆕 ${t('Nel livello {l} ci sono lezioni nuove da fare: {n}', { l: LEVELS[x.i].code, n: x.left })}</span><button class="btn sm" onclick="openLevel(${x.i})">${t('Vai')} ${LEVELS[x.i].code}</button></div>`).join('')}
    <div class="spread"><b style="color:${L.color}">${L.code} · ${lvName(lv)}</b><span class="muted">${t('{a} lezioni completate su {b}', { a: done, b: ls.length })}</span></div>
    <div class="pbar" style="--c:${L.color};margin:6px 0 8px"><div style="width:${done / ls.length * 100}%"></div></div>
    <p class="muted" style="margin:0 0 12px">${lv < P.level ? t('Livello già superato: puoi rifare queste lezioni quando vuoi per ripassare.') : t('{n} parole e frasi imparate', { n: learned() })}</p>
    <div class="lessons">${shown.map((l, k) => (k === 0 || l.unit !== shown[k - 1].unit ? `<div class="unit" style="--c:${L.color}">${l.unit.icon} <b>${t('Unità {n}', { n: l.unit.n })}</b> · <span dir="auto">${esc(unitName(l.unit))}</span></div>` : '') + tile(l)).join('')}</div>
    ${ls.length > 8 ? `<div style="text-align:center;margin:-8px 0 12px"><button class="btn ghost sm" onclick="PATH_ALL=${!PATH_ALL};go('path')">${PATH_ALL ? '▲ ' + t('Mostra meno') : '▼ ' + t('Mostra tutte le lezioni ({n})', { n: ls.length })}</button></div>` : ''}
    ${examTile(lv)}</div>`;
}
// due frasi uguali: accetta le forme corte e lunghe (I'm = I am), un errore di battitura e he/she o his/her quando l'italiano o il farsi non li distingue
function sameSentence(a, b) { // accetta la frase in persiano o come si pronuncia, e un errore di battitura nelle parole lunghe
  const x = norm(ty(a, b)).split(' '), y = norm(b).split(' ');
  return x.join('') === y.join('') || (x.length === y.length && x.every((w, k) => w === y[k] || (y[k].length > 4 && lev(w, y[k]) === 1)));
}
const shortPrompt = s => s.split(' ').length <= 7;
// domande miste su un gruppo di lezioni: regole, parole e frasi, ognuna ricorda da quale lezione viene
function mixedQs(ls, n, used = new Set()) {
  const canHear = !!(window.speechSynthesis && EN_VOICE), out = [];
  const add = (q, l, id) => { if (out.length >= n || used.has(id)) return false; used.add(id); const r = q.onRes; out.push(Object.assign(q, { src: l, onRes: ok => { if (r) r(ok); } })); return true; };
  const gs = shuffle(ls.filter(l => l.kind === 'g')), ps = shuffle(ls.filter(l => l.kind === 'p').flatMap(l => l.items.map(x => [x, l]))), cs = shuffle(ls.filter(l => 'cm'.includes(l.kind)).flatMap(l => l.ctx.map(c => [c, l]))), ws = shuffle(ls.filter(l => 'wc'.includes(l.kind)).flatMap(l => l.items.map(x => [x, l])));
  const mc = (x, kind) => kind === 'e' ? { sub: t('Come si dice in persiano?'), prompt: M(mean(x)), opts: [x.en, ...distract(x, 'en')], right: x.en, full: E(x.en), sayFull: x.en, key: x.key }
    : { sub: kind === 'l' ? '🎧 ' + t('Ascolta e scegli il significato') : t('Cosa significa?'), prompt: kind === 'l' ? '🎧' : E(x.en), say: x.en, autoSay: kind === 'l', opts: [mean(x), ...distract(x, 'm')], right: mean(x), full: pair(E(x.en), M(mean(x))), optsLtr: false, key: x.key };
  const write = x => ({ sub: '✍️ ' + t('Scrivi in persiano'), prompt: M(mean(x)) + `<div class="mask" dir="ltr" style="font-size:1rem">${esc(letterMask(x.en))}</div>`, ans: [x.en], lenient: x.type === 'w', sent: x.type === 'p', tr: mean(x), right: x.en, full: E(x.en), sayFull: x.en, key: x.key });
  const gMax = gs.length ? Math.round(n * .4) : 0; let gi = 0, tries = 0; const pools = gs.map(l => shuffle(l.g.qs.slice()));
  while (gs.length && gi < gMax && tries++ < 60) { const j = tries % gs.length, q = pools[j].pop(); if (q && add(gQ(q, gs[j].g), gs[j], gs[j].id + q.q)) gi++; }
  const pMax = out.length + Math.round(n * .3);
  for (const [x, l] of ps) { if (out.length >= pMax) break; add(shortPrompt(x.en) && l.mix && out.length % 2 ? write(x) : mc(x, canHear ? 'l' : 'e'), l, x.key); }
  const cMax = out.length + Math.round(n * .2); // dal B1: metà sulla forma giusta, metà sulla parola che manca, nelle frasi degli esercizi
  for (const [c, l] of cs) { if (out.length >= cMax) break; add(out.length % 2 && ctxOpts(c).length ? ctxGram(c, l.rule) : ctxFill(c, l.ctx), l, c.w.key); }
  ws.forEach(([x, l], k) => add(k % 3 === 2 ? write(x) : mc(x, k % 3 ? 'e' : 'm'), l, x.key));
  ps.forEach(([x, l]) => add(mc(x, 'e'), l, x.key));
  return shuffle(out);
}
const learnLessons = ls => ls.filter(l => 'gpwcm'.includes(l.kind));
// mini-verifica: 10 domande sull'unità. Riepilogo: 20 domande = scegliere la forma giusta tra tutte + ultime 3 unità + unità più vecchie + errori personali
function checkQs(L) {
  const ls = LESSONS[L.lv];
  if (L.kind === 'v') return mixedQs(learnLessons(ls.filter(l => l.unit === L.unit)), 10);
  const near = learnLessons(ls.filter(l => l.unit.n > L.unit.n - 3 && l.unit.n <= L.unit.n)), far = learnLessons(ls.filter(l => l.unit.n <= L.unit.n - 3)), used = new Set();
  const choose = (RECAP[L.tid] || []).map(q => Object.assign(gQ(q, {}), { g: null, onRes: null, sub: '🧠 ' + t('Quale forma serve qui?') }));
  const hard = [...near, ...far].flatMap(l => l.items.filter(x => { const c = P.cards[x.key]; return c && c.w > 0 && c.box < 3; }).map(x => [x, l])).sort((a, b) => P.cards[b[0].key].w - P.cards[a[0].key].w).slice(0, 4);
  const mine = hard.length ? mixedQs([{ kind: 'w', items: [] }, ...hard.map(([x, l]) => ({ kind: x.type, items: [x], src: l }))], 4, used).map(q => Object.assign(q, { src: q.src.src || q.src })) : [];
  const older = far.length ? mixedQs(far, 5, used) : [];
  return shuffle([...choose, ...mine, ...older, ...mixedQs(near, 20 - choose.length - mine.length - older.length, used)]);
}
function lessonQs(L) {
  const canHear = window.speechSynthesis && EN_VOICE;
  return shuffle(L.items).map((x, k) => {
    const kinds = L.kind === 'p' ? ['m', 'e', canHear ? 'l' : 'm'] : ['m', 'e', x.blank && exOk(x) ? 'f' : 'e', canHear ? 'l' : 'm'];
    const ty = kinds[k % kinds.length];
    if (ty === 'f') return { sub: t('Completa la frase'), sentence: true, en: true, prompt: BL(x), reveal: E(x.blank), options: shuffle([x.en, ...distract(x, 'en')]), answer: x.en, answerEn: x.en, key: x.key, sayAfter: x.ex };
    if (ty === 'e') return { sub: t('Come si dice in persiano?'), prompt: M(mean(x)), options: shuffle([x.en, ...distract(x, 'en')]), answer: x.en, answerEn: x.en, key: x.key, sayAfter: x.en, en: false };
    if (ty === 'l') return { sub: '🎧 ' + t('Ascolta e scegli il significato'), prompt: '🎧', say: x.en, reveal: E(x.en), options: shuffle([mean(x), ...distract(x, 'm')]), answer: mean(x), key: x.key };
    return { sub: t('Cosa significa?'), prompt: E(x.en), say: x.en, options: shuffle([mean(x), ...distract(x, 'm')]), answer: mean(x), key: x.key };
  });
}
function startLesson(lv, i) {
  clearTimers(); currentView = 'home'; PATH_LV = lv; topbar(); window.scrollTo(0, 0);
  const L = LESSONS[lv][i]; const items = L.items; const S = { ok: 0, n: 0, wrong: [] };
  const canHear = window.speechSynthesis && EN_VOICE, canSpeak = !!SR;
  const steps = L.kind === 'j' ? ['jtab', 'jquiz', 'jwrite'] : 'vz'.includes(L.kind) ? ['cintro', 'check'] : L.kind === 'm' ? (L.back ? ['gap', 'gform', 'order', 'trad'] : L.uso ? ['order', 'trad', 'dictate', 'pron'] : ['meet', 'gform', 'gap']).filter(x => (canHear || x !== 'dictate') && (canSpeak || x !== 'pron')) : L.kind === 'c' ? ['meet', 'gform', 'gap', 'order', 'dictate', 'pron'].filter(x => (canHear || x !== 'dictate') && (canSpeak || x !== 'pron')) : L.asks && L.asks.length ? ['intro', 'quiz', 'listen', 'order', 'trad', 'mine'].filter(x => canHear || x !== 'listen') : L.kind === 'd' || L.kind === 's' ? ['ext'] : L.kind === 'r' ? 'read rquiz ask'.split(' ') : L.kind === 'g' ? ['theory', 'gquiz', 'gbuild'] : (L.kind === 'p' ? ['intro', 'quiz', 'listen', 'order', 'dictate', 'pron'] : L.let ? ['intro', 'forms', 'match', 'quiz', 'listen', 'spell'] : ['intro', 'match', 'quiz', 'listen', 'dictate', 'spell', 'pron'])
    .filter(x => x !== 'forms' || L.items.some(y => letterForms(y.en)))
    .filter(x => (canHear || (x !== 'listen' && x !== 'dictate')) && (canSpeak || x !== 'pron'));
  let st = -1;
  const title = () => `${kindIcon(L.kind)} ${LEVELS[lv].code} · ${t('Lezione {n}', { n: i + 1 })} · ${t('passo {a}/{b}', { a: st + 1, b: steps.length })}`;
  const next = () => { st++; window.scrollTo(0, 0); if (st >= steps.length) return finish(); ({ intro, match, quiz, spell, order, listen, dictate, pron, theory, gquiz, gbuild, read, rquiz, ask, ext, trad, forms, mine, cintro, check, meet, gform, gap, jtab, jquiz, jwrite })[steps[st]](); };
  // dialogo o storia dentro il percorso: alla fine conta come una lezione
  const ext = () => (L.kind === 'd' ? playDialog : playStory)(L[L.kind].id, (ok, n) => { S.ok = ok; S.n = n; next(); });
  // --- lettura: testo, domande, poi rispondi tu ---
  const R = L.r;
  const sentences = R ? R.sents : [];
  const readHtml = () => `<div class="reading fread">${sentences.map((s, k) => `<span class="rsent" data-k="${k}">${E(s)}</span>`).join('')}</div>`;
  const bindRead = () => $$('.rsent').forEach(b => b.onclick = () => { $$('.rsent').forEach(x => x.classList.remove('on')); b.classList.add('on'); speak(sentences[+b.dataset.k]); });
  const read = () => {
    SAY.length = 0;
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      <div class="card"><h2 dir="ltr">${R.icon} ${esc(R.title)} ${sayBtn(R.en)}</h2><p class="muted">${t('Leggi con calma. Tocca una frase per ascoltarla.')}</p>
      ${readHtml()}
      <button class="trbtn" style="margin-top:10px" onclick="this.nextElementSibling.hidden=false;this.remove()">🌐 ${t('Traduci')}</button><div class="tr" hidden dir="auto">${esc(R.it)}</div></div>
      <div style="text-align:center;margin-bottom:20px"><button class="btn primary lg" id="go">${t('Rispondi alle domande')} ▶️</button></div></div>`);
    bindRead(); $('#go').onclick = next;
  };
  const rquiz = () => qRun({ qs: R.qs.map(q => ({ sub: '📖 ' + t('Leggi e rispondi'), prompt: `<details class="rmore"><summary>📖 ${t('Rileggi il testo')}</summary>${readHtml()}</details><div>${E(q.q)}</div>`,
    opts: q.opts, right: q.opts[0], full: E(q.opts[0]) })), S, head: (k, n) => playHead(title(), k, n, 'path'), onDone: next });
  const ask = () => { // domanda aperta: non conta per le stelle, serve a parlare di sé
    if (!R.ask) return next();
    SAY.length = 0; let done = false;
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      <div class="card qcard"><div class="qsub">🗣️ ${t('Ora parla di te')}</div>
        <div class="qprompt sentence">${E(R.ask.q)} ${sayBtn(R.ask.q)}</div><div class="muted" dir="auto" style="margin:-4px 0 12px">${MIX(gTx(R.ask))}</div>
        <textarea class="txt" id="ti" dir="auto" data-fa rows="3" spellcheck="false" style="width:100%;box-sizing:border-box" placeholder="${t('Rispondi in persiano, a voce o scrivendo…')}"></textarea>
        <div class="row" style="justify-content:center;margin-top:10px">${SR ? `<button class="mic sm" id="mic" title="${t('Parla')}">🎤</button>` : ''}<button class="btn primary" id="ok">${t('Fatto')}</button><button class="btn ghost" id="skip">${t('Salta')}</button></div>
        <div class="feedback" id="fb"></div><div style="text-align:center"><button class="btn primary" id="nx" hidden>${t('Avanti')}</button></div></div></div>`);
    speak(R.ask.q);
    const show = good => {
      done = true; $('#ok').hidden = $('#skip').hidden = true; if ($('#mic')) $('#mic').hidden = true; $('#ti').readOnly = true;
      if (good) { addXP(8); sfx('ok'); }
      $('#fb').className = 'feedback' + (good ? ' ok' : ''); $('#fb').innerHTML = (good ? '✓ ' + t('Bravo! Parlare di te è il modo migliore per imparare.') + '<br>' : '') + `<span class="muted">${t('Un esempio di risposta:')}</span> ${E(R.ask.model)} ${sayBtn(R.ask.model)}`;
      nextBtnId('nx', next);
    };
    const submit = () => {
      if (done) return; const v = $('#ti').value.trim(), w = v.split(/\s+/).filter(x => /[a-z\u0600-\u06FF]/i.test(x));
      if (w.length < 3) { $('#fb').className = 'feedback ko'; $('#fb').textContent = t('Prova a dire almeno una frase intera (3 parole o più).'); return; }
      show(true);
    };
    $('#ok').onclick = submit; $('#skip').onclick = () => { if (!done) show(false); };
    if ($('#mic')) $('#mic').onclick = () => {
      if (done) return; let rec; try { rec = new SR(); } catch { return; }
      CUR_REC = rec; rec.lang = recLang(); $('#mic').classList.add('on'); $('#fb').className = 'feedback'; $('#fb').textContent = t('Ti ascolto…');
      rec.onresult = e => { const tx = e.results[0][0].transcript; const ti = $('#ti'); ti.value = (ti.value ? ti.value.trim() + ' ' : '') + tx; $('#fb').textContent = ''; };
      rec.onerror = e => { $('#fb').textContent = e.error === 'not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.") : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'aborted' ? '' : t('Non ho sentito niente, riprova.'); };
      rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
      micStart(rec);
    };
  };
  // --- traduci scrivendo tutta la frase; al primo errore arrivano le iniziali, al secondo la risposta ---
  const trad = () => {
    const xs = shuffle(sents.filter(x => L.kind === 'm' ? x.en.split(' ').length <= 9 : shortPrompt(x.en))).slice(0, L.uso ? 4 : 3); let k = 0;
    const draw = () => {
      if (k >= xs.length) return next();
      const x = xs[k]; let tries = 0, done = false; SAY.length = 0; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, xs.length, 'path')}
        <div class="card qcard"><div class="qsub">✍️ ${t('Scrivi la frase in persiano')}</div><div class="qprompt sentence">${M(mean(x))}</div><div class="mask" id="mk" dir="ltr" style="font-size:1rem"></div>
        <input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}"><div class="feedback" id="fb"></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button></div></div></div>`);
      const inp = $('#si'); inp.focus();
      const check = () => {
        if (done) { k++; return draw(); }
        if (!norm(inp.value)) return;
        const good = sameSentence(inp.value, x.en, mean(x));
        if (!good && !tries++) { $('#mk').textContent = letterMask(x.en); $('#fb').className = 'feedback ko'; $('#fb').textContent = t('Quasi: guarda le iniziali e riprova.'); sfx('ko'); return inp.focus(); }
        done = true; S.n++; inp.readOnly = true;
        if (good) { S.ok++; later(() => offerRev(x.key), 0); inp.classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + t('Giusto!') + ' ' + E(x.en); addXP(6); sfx('ok'); }
        else { inp.classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Era: {w}', { w: E(x.en) }); S.wrong.push(pair(M(mean(x)), E(x.en))); markWeak(x.key); sfx('ko'); }
        speak(x.en); $('#go').textContent = t('Avanti');
      };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    draw();
  };
  // --- ora tocca a te: una frase tua, a voce o scritta. Non toglie stelle ---
  const mine = () => {
    let k = 0;
    const draw = () => {
      if (k >= L.asks.length) return next();
      const a = L.asks[k]; let tries = 0, done = false; SAY.length = 0; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, L.asks.length, 'path')}
        <div class="card qcard"><div class="qsub">🗣️ ${t('Ora tocca a te')}</div>${a.q ? `<div class="qprompt sentence">${E(a.q)} ${sayBtn(a.q)}</div>` : ''}
        <div class="${a.q ? 'muted' : 'qprompt sentence'}" dir="auto" style="margin-bottom:12px">${MIX(gTx(a))}</div>
        <textarea class="txt" id="ti" dir="auto" data-fa rows="2" spellcheck="false" style="width:100%;box-sizing:border-box" placeholder="${t('Rispondi in persiano, a voce o scrivendo…')}"></textarea>
        <div class="row" style="justify-content:center;margin-top:10px">${SR ? `<button class="mic sm" id="mic" title="${t('Parla')}">🎤</button>` : ''}<button class="btn primary" id="ok">${t('Controlla')}</button><button class="btn ghost" id="skip">${t('Salta')}</button></div>
        <div class="feedback" id="fb"></div><div style="text-align:center"><button class="btn primary" id="nx" hidden>${t('Avanti')}</button></div></div></div>`);
      if (a.q) speak(a.q);
      const end = good => {
        done = true; $('#ok').hidden = $('#skip').hidden = true; if ($('#mic')) $('#mic').hidden = true; $('#ti').readOnly = true;
        if (good) { addXP(8); sfx('ok'); }
        $('#fb').className = 'feedback' + (good ? ' ok' : ''); $('#fb').innerHTML = (good ? '✓ ' + t('Bravo! Hai usato la forma giusta.') + '<br>' : '') + `<span class="muted">${t('Un esempio di risposta:')}</span> ${E(a.model)} ${sayBtn(a.model)}`;
        nextBtnId('nx', () => { k++; draw(); });
      };
      $('#ok').onclick = () => {
        if (done) return; const v = $('#ti').value; if (!norm(v)) return;
        if (keysOk(v, a.keys)) return end(true);
        if (tries++) return end(false);
        const miss = a.keys.filter(g => !keysOk(v, [g])).map(g => g.slice(0, 3).map(E).join(' / ')).join(' + ');
        $('#fb').className = 'feedback ko'; $('#fb').innerHTML = t('Ci siamo quasi: nella frase serve {w}', { w: miss }); sfx('ko');
      };
      $('#skip').onclick = () => { if (!done) end(false); };
      if ($('#mic')) $('#mic').onclick = () => {
        if (done) return; let rec; try { rec = new SR(); } catch { return; }
        CUR_REC = rec; rec.lang = recLang(); $('#mic').classList.add('on'); $('#fb').className = 'feedback'; $('#fb').textContent = t('Ti ascolto…');
        rec.onresult = e => { const ti = $('#ti'); if (!ti) return; ti.value = e.results[0][0].transcript; $('#fb').textContent = ''; };
        rec.onerror = e => { if (!$('#fb')) return; $('#fb').textContent = e.error === 'not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.") : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'aborted' ? '' : t('Non ho sentito niente, riprova.'); };
        rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
        micStart(rec);
      };
    };
    draw();
  };
  // --- dal B1: la parola nuova si incontra nella frase. Provare a indovinarla non toglie stelle ---
  const sents = L.ctx ? ctxOnce(L.ctx).map(c => ({ key: c.w.key, type: 'p', lv, en: ctxPlain(c), it: c.it, fa: c.fa })) : items;
  const meet = () => {
    let k = 0;
    const draw = () => {
      if (k >= L.ctx.length) return next();
      const c = L.ctx[k], x = c.w, txt = ctxPlain(c), opts = shuffle([mean(x), ...distract(x, 'm')]); let done = false; SAY.length = 0; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, L.ctx.length, 'path')}
        <div class="card qcard"><div class="qsub">🔎 ${t('Cosa significa qui la parola evidenziata?')}</div><div class="qprompt sentence" dir="ltr">${ctxHtml(c)} ${sayBtn(txt)}</div>
        ${k ? '' : `<p class="muted">${t('Prova a capirla dalla frase: qui non perdi stelle.')}</p>`}<div id="fb"></div></div>${optsHtml(opts, false)}</div>`);
      speak(txt);
      const pick = j => {
        if (done) return; done = true; const b = $$('.opt'), right = opts[j] === mean(x);
        b[j].classList.add(right ? 'right' : 'wrong'); if (!right) b[opts.indexOf(mean(x))].classList.add('right'); if (right) { addXP(2); sfx('ok'); }
        $('#fb').innerHTML = `<div class="gwhy ok"><b>${pair(E(x.en), M(mean(x)))}</b> ${sayBtn(x.en)}<div dir="auto">${MIX(gTx(c))}</div><button class="btn primary" id="nx" style="margin-top:12px" hidden>${t('Avanti')} ▶</button></div>`;
        nextBtnId('nx', () => { k++; draw(); });
      };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const n = +e.key; if (!done && n >= 1 && n <= opts.length) pick(n - 1); };
    };
    draw();
  };
  const cRun = qs => qRun({ qs, S, head: (k, n) => playHead(title(), k, n, 'path'), onDone: next });
  const gform = () => cRun(ctxOnce(L.ctx.filter(c => ctxOpts(c).length)).slice(0, 8).map(c => ctxGram(c, L.rule)));
  const gap = () => cRun(ctxOnce(L.ctx).slice(0, L.kind === 'm' ? 10 : 5).map(c => ctxFill(c, L.ctx)));
  // --- palestra dei verbi: il tempo appena spiegato, con tutti i verbi conosciuti ---
  const jverbs = () => { const vs = Object.values(VERBS).filter(v => v.lv <= lv && !(v.inf === 'بودن' && ['pres', 'impf', 'prog', 'progp', 'cong'].includes(L.tense)) && !(v.inf === 'داشتن' && L.tense !== 'past' && L.tense !== 'ppf' && L.tense !== 'perf')), here = shuffle(vs.filter(v => v.lv === lv)); return [...here, ...shuffle(vs.filter(v => v.lv < lv))]; };
  const jask = (v, p) => `<div>${esc(v.it)} <span class="muted">·</span> <b>${PERSONE[p]}</b></div><div style="font-size:1rem">${E(v.inf)}</div>`;
  const jtab = () => {
    SAY.length = 0; const vs = jverbs().slice(0, 2), hasNeg = !/^prog/.test(L.tense);
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      ${vs.map(v => `<div class="card gcard"><h2>${esc(v.it)} · ${TEMPI[L.tense]}</h2><div class="muted" style="margin-bottom:6px">${E(v.inf)}</div><table class="gtable vtable"><thead><tr><th></th><th>Sì</th>${hasNeg ? '<th>No</th>' : ''}</tr></thead><tbody>
        ${PERSONE.map((n, p) => `<tr><th>${n}</th><td>${E(conj(v, L.tense, p)[0])} ${sayBtn(conj(v, L.tense, p)[0])}</td>${hasNeg ? `<td>${E(conj(v, L.tense, p, 1)[0])}</td>` : ''}</tr>`).join('')}</tbody></table></div>`).join('')}
      <div style="text-align:center;margin-bottom:20px"><button class="btn primary lg" id="go">${t('Inizia gli esercizi')} ▶️</button></div></div>`);
    $('#go').onclick = next;
  };
  const jq = (v, k, typed) => {
    const p = Math.floor(Math.random() * 6), neg = k % 4 === 3 && !/^prog/.test(L.tense), right = conj(v, L.tense, p, neg)[0];
    const w = [...new Set([...shuffle([0, 1, 2, 3, 4, 5].filter(x => x !== p)).map(x => conj(v, L.tense, x, neg)[0]).slice(0, 2), conj(v, ALTRO[L.tense], p, neg)[0], ...[0, 1, 2, 3, 4, 5].map(x => conj(v, L.tense, x, neg)[0])])].filter(x => x !== right).slice(0, 3);
    return { sub: (typed ? '✍️ Scrivi il verbo' : '🏋️ Scegli il verbo') + ' · ' + TEMPI[L.tense] + (neg ? ' · <b>negativo</b>' : ''), prompt: jask(v, p), g: L.rule, right, full: E(right), sayFull: right, ...(typed ? { ans: [right] } : { opts: [right, ...w] }) };
  };
  const jquiz = () => { const vs = jverbs(); cRun(Array.from({ length: 10 }, (_, k) => jq(vs[k % vs.length], k))); };
  const jwrite = () => { const vs = jverbs(); cRun(Array.from({ length: 4 }, (_, k) => jq(vs[(k + 3) % vs.length], k, true))); };
  // --- mini-verifica e riepilogo ---
  const cintro = () => {
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      <div class="card result"><div class="emo">${kindIcon(L.kind)}</div><h1>${esc(lessonTitle(L))}</h1>
      <p>${L.kind === 'v' ? t('10 domande su quello che hai imparato in questa unità.') : t('20 domande che mescolano tutto: le ultime unità, quelle di prima e le cose che hai sbagliato. Scegli tu la forma giusta.')}</p>
      <p class="muted">${t('Serve l\'80%. Se qualcosa non va, ti dico quale lezione ripassare.')}</p>
      <div class="row" style="justify-content:center;margin-top:18px"><button class="btn primary lg" id="go">${t('Inizia')} ▶️</button></div></div></div>`);
    $('#go').onclick = next;
  };
  const check = () => {
    const qs = checkQs(L); S.weak = new Map();
    qs.forEach(q => { const r = q.onRes; q.onRes = ok => { if (r) r(ok); if (!ok && q.src) S.weak.set(q.src, (S.weak.get(q.src) || 0) + 1); }; });
    qRun({ qs, S, head: (k, n) => playHead(title(), k, n, 'path'), onDone: next });
  };
  const intro = () => {
    SAY.length = 0;
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      <div class="card"><h2>👀 ${L.kind === 'p' ? t('Le frasi di questa lezione') : L.let ? (/[۰-۹]/.test(items[0].en) ? t('Le cifre di questa lezione') : t('Le lettere di questa lezione')) : t('Le parole di questa lezione')}</h2><p class="muted">${L.mix ? t('Le frasi uniscono la regola appena vista, le parole che conosci già e le domande.') + ' ' : ''}${t('Leggile e ascoltale con calma: subito dopo ci sono gli esercizi.')}</p>
      <div class="plist" style="margin-top:10px">${items.map(x => `<div class="prow"><div style="flex:1"><b class="${x.let ? 'bigl' : ''}">${E(x.en)}</b> ${sayBtn(x.en)}<div>${esc(mean(x))}</div>${x.let ? formsHtml(x.en) : ''}${exOk(x) ? `<div class="exrow">${exHtml(x)} ${sayBtn(x.ex)}</div>` : ''}</div></div>`).join('')}</div></div>
      <div style="text-align:center;margin-bottom:20px"><button class="btn primary lg" id="go">${t('Inizia gli esercizi')} ▶️</button></div></div>`);
    $('#go').onclick = next;
  };
  // lettere: riconoscere la forma che hanno dentro la parola
  const forms = () => cRun(shuffle(items.flatMap(x => (letterForms(x.en) || []).slice(1).map(([pos, f]) => ({ x, pos, f })))).slice(0, 6).map(({ x, pos, f }) => ({ sub: '🔎 ' + t('Che lettera è?') + ' (' + pos + ')',
    prompt: `<span class="fa bigform" lang="fa" dir="rtl">${f}</span>`, opts: [x.name, ...shuffle(items.filter(y => y !== x)).slice(0, 3).map(y => y.name)], right: x.name, full: `<span class="fa bigform" lang="fa" dir="rtl">${f}</span> = ${esc(mean(x))}`, key: x.key })));
  const match = () => matchRun({ items: shuffle(items), title: title(), back: 'path', onFinish: next });
  const quiz = () => runQuiz({ title: title(), qs: lessonQs(L), back: 'path', xpPer: 3, onDone: (ok, Q) => {
    S.ok += ok; S.n += Q.res.length; Q.wrong.forEach(q => S.wrong.push(pair(q.reveal || q.prompt, q.answer === q.answerEn ? E(q.answer) : M(q.answer)))); next(); } });
  const spell = () => {
    const ws = shuffle(items).slice(0, 4); let k = 0;
    const draw = () => {
      if (k >= ws.length) return next();
      const w = ws[k]; let checked = false; SAY.length = 0;
      const mask = letterMask(w.en);
      html(`<div class="play">${playHead(title(), k + 1, ws.length, 'path')}
        <div class="card qcard"><div class="qsub">⌨️ ${t('Scrivi in persiano')}</div><div class="qprompt">${M(mean(w))}</div><div class="mask" dir="ltr">${esc(mask)}</div>
        <input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}"><div class="feedback" id="fb"></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button></div></div></div>`);
      const inp = $('#si'); inp.focus();
      const check = () => {
        if (checked) { k++; return draw(); }
        const a = norm(ty(inp.value, w.en)), b = norm(w.en); if (!a) return;
        checked = true; S.n++; const good = a === b || (lev(a, b) === 1 && b.length > 4);
        if (good) { S.ok++; later(() => offerRev(w.key), 0); inp.classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').innerHTML = a === b ? '✓ ' + t('Giusto!') : '✓ ' + t('Quasi perfetto! Si scrive {w}', { w: E(w.en) }); addXP(4); sfx('ok'); }
        else { inp.classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('La risposta era {w}', { w: E(w.en) }); S.wrong.push(pair(M(mean(w)), E(w.en))); markWeak(w.key); sfx('ko'); }
        speak(w.en); inp.readOnly = true; $('#go').textContent = t('Avanti');
      };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    draw();
  };
  const order = () => {
    const ps = shuffle(sents.filter(p => p.en.split(' ').length >= 3 && (!L.ctx || p.en.split(' ').length <= 10))).slice(0, L.uso ? 6 : L.ctx ? 3 : 4); let k = 0;
    const draw = () => {
      if (k >= ps.length) return next();
      const p = ps[k]; const tokens = p.en.split(' '); const ord = shuffle(tokens.map((x, j) => j)); const placed = []; let checked = false;
      html(`<div class="play">${playHead(title(), k + 1, ps.length, 'path')}
        <div class="card qcard"><div class="qsub">🔀 ${t('Traduci in persiano')}</div><div class="qprompt sentence">${M(mean(p))}</div>
        <div class="slots" id="sl" dir="rtl" lang="fa"></div><div class="chips" id="ch" dir="rtl" lang="fa">${ord.map(j => `<button class="chip" data-k="${j}">${TK(tokens[j])}</button>`).join('')}</div>
        <div class="feedback" id="fb"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" disabled>${t('Controlla')}</button></div></div></div>`);
      const render = () => {
        $('#sl').innerHTML = placed.map((j, idx) => `<button class="chip" data-idx="${idx}">${TK(tokens[j])}</button>`).join('');
        $$('#ch .chip').forEach(c => c.classList.toggle('used', placed.includes(+c.dataset.k)));
        $$('#sl .chip').forEach(c => c.onclick = () => { if (checked) return; placed.splice(+c.dataset.idx, 1); render(); });
        $('#go').disabled = placed.length !== tokens.length && !checked;
      };
      $$('#ch .chip').forEach(c => c.onclick = () => { if (checked || placed.includes(+c.dataset.k)) return; placed.push(+c.dataset.k); render(); });
      $('#go').onclick = () => {
        if (checked) { k++; return draw(); }
        checked = true; S.n++; const right = placed.map(j => tokens[j]).join(' ') === p.en;
        if (right) { S.ok++; later(() => offerRev(p.key), 0); $('#sl').classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').textContent = '✓ ' + t('Perfetto!'); addXP(4); sfx('ok'); }
        else { $('#sl').classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Era: {w}', { w: E(p.en) }); S.wrong.push(pair(M(mean(p)), E(p.en))); markWeak(p.key); sfx('ko'); }
        speak(p.en); $('#go').textContent = t('Avanti'); $('#go').disabled = false;
      };
      render();
    };
    if (!ps.length) return next();
    draw();
  };
  // --- ascolto: senti e scegli cosa hai sentito ---
  const listen = () => {
    const xs = shuffle(items).slice(0, 4); let k = 0;
    const draw = () => {
      if (k >= xs.length) return next();
      const x = xs[k]; let done = false; const opts = shuffle([x.en, ...distract(x, 'en')]);
      html(`<div class="play">${playHead(title(), k + 1, xs.length, 'path')}
        <div class="card qcard"><div class="qsub">🎧 ${t('Ascolta: cosa hai sentito?')}</div>
        <div class="row" style="justify-content:center;gap:12px;margin:10px 0"><button class="bigsay" id="pl">🔊</button><button class="btn ghost" id="slow">🐢 ${t('Più lento')}</button></div>
        <div class="feedback" id="fb"></div></div>${optsHtml(opts, true)}</div>`);
      $('#pl').onclick = () => sayNow(x.en); $('#slow').onclick = () => sayNow(x.en, .6); later(() => sayNow(x.en), 250);
      const pick = j => {
        if (done) return; done = true; S.n++; const b = $$('.opt'); const right = opts[j] === x.en;
        b[j].classList.add(right ? 'right' : 'wrong'); if (!right) b[opts.indexOf(x.en)].classList.add('right');
        if (right) { S.ok++; later(() => offerRev(x.key), 0); addXP(3); sfx('ok'); } else { S.wrong.push(pair('🎧 ' + E(x.en), M(mean(x)))); markWeak(x.key); sfx('ko'); }
        $('#fb').innerHTML = M(mean(x));
        later(() => { k++; draw(); }, right ? 900 : 1800);
      };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= opts.length) pick(n - 1); };
    };
    draw();
  };
  // --- dettato: senti e scrivi ---
  const dictate = () => {
    const xs = shuffle(L.kind === 'm' ? sents : items).slice(0, 'pm'.includes(L.kind) ? 3 : 4); let k = 0;
    const draw = () => {
      if (k >= xs.length) return next();
      const x = xs[k]; let checked = false; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, xs.length, 'path')}
        <div class="card qcard"><div class="qsub">✍️ ${t('Dettato: ascolta e scrivi in persiano')}</div>
        <div class="row" style="justify-content:center;gap:12px;margin:10px 0"><button class="bigsay" id="pl">🔊</button><button class="btn ghost" id="slow">🐢 ${t('Più lento')}</button></div>
        <input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('scrivi quello che senti…')}"><div class="feedback" id="fb"></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button></div></div></div>`);
      $('#pl').onclick = () => sayNow(x.en); $('#slow').onclick = () => sayNow(x.en, .6); later(() => sayNow(x.en), 250);
      const inp = $('#si'); inp.focus();
      const check = () => {
        if (checked) { k++; return draw(); }
        const a = norm(ty(inp.value, x.en)); if (!a) return;
        checked = true; S.n++; const b = norm(x.en); const sc = simScore(a, x.en);
        const good = a === b || (x.type === 'w' ? lev(a, b) === 1 && b.length > 4 : sc >= .92);
        if (good) { S.ok++; later(() => offerRev(x.key), 0); inp.classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').innerHTML = (a === b ? '✓ ' + t('Giusto!') : '✓ ' + t('Quasi perfetto! Si scrive {w}', { w: E(x.en) })) + '<br>' + M(mean(x)); addXP(5); sfx('ok'); }
        else { inp.classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Era: {w}', { w: E(x.en) }) + '<br>' + M(mean(x)); S.wrong.push(pair('🎧 ' + E(x.en), M(mean(x)))); markWeak(x.key); sfx('ko'); }
        inp.readOnly = true; $('#go').textContent = t('Avanti');
      };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
    };
    draw();
  };
  // --- pronuncia: leggi ad alta voce (si può saltare se il microfono non va) ---
  const pron = () => {
    const xs = shuffle(sents).slice(0, 3); let k = 0;
    const draw = () => {
      if (k >= xs.length) return next();
      const x = xs[k]; let tries = 0, done = false; SAY.length = 0; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, xs.length, 'path')}
        <div class="card qcard"><div class="qsub">🎤 ${t('Pronuncia: ascolta e ripeti ad alta voce')}</div><div class="qprompt sentence">${E(x.en)} ${sayBtn(x.en)}</div><div class="muted" dir="auto">${esc(mean(x))}</div>
        <button class="mic" id="mic">🎤</button><div class="muted" id="st">${t('Premi il microfono e parla')}</div><div class="feedback" id="fb"></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="skip">${t('Salta')}</button><button class="btn primary" id="go" hidden>${t('Avanti')}</button></div></div></div>`);
      later(() => sayNow(x.en), 250);
      const end = (good, counted, xp = 6) => {
        done = true; if ($('#skip')) $('#skip').hidden = true; $('#go').hidden = false;
        if (counted) { S.n++; if (good) { S.ok++; later(() => offerRev(x.key), 0); addXP(xp); sfx('ok'); } else { S.wrong.push(pair('🎤 ' + E(x.en), M(mean(x)))); markWeak(x.key); sfx('ko'); } }
        $('#go').onclick = () => { k++; draw(); };
      };
      // se il microfono non ti capisce (o salti), la domanda diventa a scelta: conta comunque, così le stelle sono meritate
      const choose = why => {
        if (done) return; if (CUR_REC) try { CUR_REC.abort(); } catch { }
        const opts = shuffle([x.en, ...distract(x, 'en')]);
        $('.qcard').innerHTML = `${why ? `<div class="muted" style="margin-bottom:8px">${why}</div>` : ''}<div class="qsub">${t('Come si dice in persiano?')}</div><div class="qprompt">${M(mean(x))}</div>
          <div class="feedback" id="fb"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" hidden>${t('Avanti')}</button></div>`;
        $('.qcard').insertAdjacentHTML('afterend', optsHtml(opts, true));
        $$('.opt').forEach(b => b.onclick = () => {
          if (done) return; const j = +b.dataset.j, right = opts[j] === x.en;
          b.classList.add(right ? 'right' : 'wrong'); if (!right) $$('.opt')[opts.indexOf(x.en)].classList.add('right');
          $('#fb').className = 'feedback ' + (right ? 'ok' : 'ko'); $('#fb').innerHTML = (right ? '✓ ' : '✗ ') + E(x.en) + ' ' + sayBtn(x.en); sayNow(x.en);
          end(right, true, 3);
        });
      };
      $('#skip').onclick = () => choose('');
      $('#mic').onclick = () => {
        if (done) return;
        let rec; try { rec = new SR(); } catch { return $('#st').textContent = t('Qualcosa non ha funzionato, riprova.'); }
        CUR_REC = rec; rec.lang = recLang(); rec.interimResults = false; rec.maxAlternatives = 4;
        $('#mic').classList.add('on'); $('#st').textContent = t('Ti ascolto…');
        rec.onresult = e => {
          const best = [...e.results[0]].map(a => ({ a: a.transcript, s: speakScore(a.transcript, x.en) })).sort((p, q) => q.s - p.s)[0]; tries++;
          const heard = `${t('Ho capito:')} ${E(best.a)}`; $('#st').textContent = '';
          if (best.s >= .75) { $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + (best.s >= .95 ? t('Perfetto!') : t('Si capisce bene!')) + ' ' + heard; end(true, true); }
          else if (tries >= 3) { sfx('ko'); choose(`🎤 ${heard} · ${t('Non ti ho capito: scegli la risposta giusta.')}`); }
          else { $('#fb').className = 'feedback ko'; $('#fb').innerHTML = (best.s >= .5 ? t('Quasi!') : t('Non ancora.')) + ' ' + heard; $('#st').textContent = t('Riprova ({n} tentativi rimasti)', { n: 3 - tries }); sfx('ko'); }
        };
        rec.onerror = e => {
          if (!$('#mic')) return; $('#mic').classList.remove('on');
          $('#st').textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.")
            : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'no-speech' ? t('Non ho sentito niente, riprova.') : e.error === 'aborted' ? '' : t('Qualcosa non ha funzionato, riprova.');
        };
        rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
        micStart(rec);
      };
    };
    draw();
  };
  // --- grammatica: teoria ---
  const theory = () => {
    SAY.length = 0;
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('path')">${BACK()} ${t('Esci')}</button><b>${title()}</b><span></span></div>
      <div class="card gcard">${gTheoryHtml(L.g)}
        <p class="muted" style="margin-top:12px">${t('Leggi la regola e ascolta gli esempi. Durante gli esercizi puoi riaprirla con il pulsante «Regola».')}</p></div>
      <div style="text-align:center;margin-bottom:20px"><button class="btn primary lg" id="go">${t('Ho capito, agli esercizi')} ▶️</button></div></div>`);
    $('#go').onclick = next;
  };
  // --- grammatica: esercizi con spiegazione dell'errore ---
  const gquiz = () => qRun({ qs: shuffle(L.g.qs).map(q => gQ(q, L.g)), S, head: (k, n) => playHead(title(), k, n, 'path'), onDone: next });
  // --- grammatica: costruisci le frasi della tabella ---
  const gbuild = () => {
    const rows = shuffle(L.g.tb.filter(r => r[2].split(' ').length >= 3)).slice(0, 3); let k = 0;
    const draw = () => {
      if (k >= rows.length) return next();
      const r = rows[k]; const tokens = r[2].split(' '); let ord = shuffle(tokens.map((x, j) => j)); if (ord.every((x, j) => x === j)) ord = ord.reverse();
      const placed = []; let checked = false; document.onkeydown = null;
      html(`<div class="play">${playHead(title(), k + 1, rows.length, 'path')}
        <div class="card qcard"><div class="qsub">🧩 ${t('Costruisci la frase')}</div><div class="muted" style="margin:6px 0">${gLabel(r[0])} · <span>${MIX(r[1])}</span></div>
        <div class="slots" id="sl" dir="rtl" lang="fa"></div><div class="chips" id="ch" dir="rtl" lang="fa">${ord.map(j => `<button class="chip" data-k="${j}">${TK(tokens[j])}</button>`).join('')}</div>
        <div class="feedback" id="fb"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" disabled>${t('Controlla')}</button></div></div></div>`);
      const render = () => {
        $('#sl').innerHTML = placed.map((j, idx) => `<button class="chip" data-idx="${idx}">${TK(tokens[j])}</button>`).join('');
        $$('#ch .chip').forEach(c => c.classList.toggle('used', placed.includes(+c.dataset.k)));
        $$('#sl .chip').forEach(c => c.onclick = () => { if (checked) return; placed.splice(+c.dataset.idx, 1); render(); });
        $('#go').disabled = placed.length !== tokens.length && !checked;
      };
      $$('#ch .chip').forEach(c => c.onclick = () => { if (checked || placed.includes(+c.dataset.k)) return; placed.push(+c.dataset.k); render(); });
      $('#go').onclick = () => {
        if (checked) { k++; return draw(); }
        checked = true; S.n++; const ok = placed.map(j => tokens[j]).join(' ') === r[2];
        if (ok) { S.ok++; $('#sl').classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').textContent = '✓ ' + t('Perfetto!'); addXP(4); sfx('ok'); }
        else { $('#sl').classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Era: {w}', { w: E(r[2]) }); S.wrong.push(E(r[2])); sfx('ko'); }
        speak(r[2]); $('#go').textContent = t('Avanti'); $('#go').disabled = false;
      };
      render();
    };
    if (!rows.length) return next();
    draw();
  };
  const finish = () => {
    clearTimers(); document.onkeydown = null;
    const pct = S.n ? S.ok / S.n : 1, passed = pct >= LESSON_PASS;
    const stars = pct >= .97 ? 3 : pct >= .88 ? 2 : passed ? 1 : 0;
    const key = L.id; P.lessons = P.lessons || {}; const prev = P.lessons[key] || 0;
    if (stars > prev) P.lessons[key] = stars;
    if (passed) { // le parole della lezione entrano nel ripasso
      items.forEach(x => { if (!P.cards[x.key]) P.cards[x.key] = { box: 1, due: sod() + DAY, r: 1, w: 0, first: Date.now() }; });
      addXP(10 + stars * 5); confetti(); sfx('win');
    } else sfx('ko');
    if (passed) dailyMark('lesson');
    if (passed && [7, 30, 100].includes(myStreak())) askSupport(t('{n} giorni di fila: bravissimo!', { n: myStreak() }));
    P.stats.games++; const before = P.level; checkUnlock(); checkBadges(); save(); quietSync();
    const nl = LESSONS[lv][i + 1];
    const up = P.level > before;
    html(`<div class="play"><div class="card result"><div class="emo">${up ? '🎓' : passed ? (stars === 3 ? '🌟' : '🎉') : '💪'}</div>
      <h1>${up ? t('Livello {l} sbloccato!', { l: LEVELS[P.level].code }) : passed ? t('Lezione completata!') : t('Quasi! Serve almeno l\'80%')}</h1>
      <div class="stars-big">${'⭐'.repeat(stars)}${'☆'.repeat(3 - stars)}</div>
      <div class="score">${S.ok}/${S.n} · ${Math.round(pct * 100)}%</div>
      ${up ? `<p>${t('Hai completato tutte le lezioni del livello {a}: ora puoi passare al {b}!', { a: LEVELS[before].code, b: LEVELS[P.level].code })}</p>` : ''}
      ${passed && examOpen(lv) && !examOk(lv) ? `<p>🎓 ${t('Hai completato tutte le lezioni del livello {l}: ora c\'è l\'esame finale!', { l: LEVELS[lv].code })}</p>` : ''}
      ${S.weak && S.weak.size ? `<div class="mistakes"><b>📌 ${t('Le lezioni da ripassare:')}</b>${[...S.weak].sort((a, b) => b[1] - a[1]).slice(0, 4).map(([l]) => `<div><button class="btn sm" onclick="startLesson(${l.lv},${l.i})">${kindIcon(l.kind)} ${t('Lezione {n}', { n: l.i + 1 })} · <span>${MIX(lessonTitle(l))}</span></button></div>`).join('')}</div>` : ''}
      ${!passed ? `<p class="muted">${t('Ripassa le parole qui sotto e riprova: la lezione successiva si apre quando passi questa.')}</p>` : ''}
      ${S.wrong.length ? `<div class="mistakes"><b>${t('Da ripassare (le ritroverai nel ripasso):')}</b>${S.wrong.map(m => `<div>${m}</div>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:20px">${passed ? todayNext() : ''}
        ${up ? `<button class="btn primary" onclick="openLevel(${P.level})">🗺️ ${t('Vai al livello {l}', { l: LEVELS[P.level].code })}</button>`
          : passed && examOpen(lv) && !examOk(lv) ? `<button class="btn primary" onclick="examIntro(${lv})">🎓 ${t('Fai l\'esame {l}', { l: LEVELS[lv].code })}</button>`
          : passed && nl ? `<button class="btn primary" onclick="startLesson(${lv},${i + 1})">▶️ ${t('Lezione successiva')}</button>` : ''}
        <button class="btn ${passed ? '' : 'primary'}" onclick="startLesson(${lv},${i})">🔁 ${t('Rifai la lezione')}</button>
        <button class="btn ghost" onclick="openLevel(${lv})">${t('Torna al percorso')}</button></div></div></div>`);
  };
  next();
}

const MOTTOS = ['Pochi minuti al giorno fanno la differenza.', 'Ogni parola di oggi è una conversazione di domani.', 'La costanza batte il talento.', 'Oggi è un ottimo giorno per imparare qualcosa.'];

// ================= profili =================
VIEWS.profiles = () => {
  P = null; topbar();
  const list = store.list();
  html(`<div class="welcome"><h1><img class="logo" src="icon-logo-192.png" alt=""> <span dir="ltr">Persian Together</span></h1><div class="appver">${versionLabel()}</div></div>
    <p class="muted" style="text-align:center;margin:6px 0 22px">${list.length ? t('Chi sta imparando oggi?') : t('Crea il tuo profilo per iniziare.')}</p>
    <div class="profiles">${list.map(p => `<div class="card pcard tile" onclick="login('${p.id}')"><div class="av">${p.avatar}</div><h2 dir="auto">${esc(p.name)}</h2></div>`).join('')}
    <div class="card pcard tile" onclick="go('createName')"><div class="av">➕</div><h2>${t('Nuovo profilo')}</h2></div></div>
    <p class="muted" style="text-align:center;margin-top:20px"><button class="btn ghost sm" onclick="importBackup()">📂 ${t('Ripristina un backup')}</button></p>`);
};

function login(id) {
  const p = store.load(id); if (!p) return toast(t('Profilo non trovato'));
  P = Object.assign(newProfile('', ''), p); loadMine();
  if (P.lastExport === undefined) P.lastExport = Date.now(); // profili creati prima di questa versione
  const d = today(); P.newLog = { [d]: P.newLog?.[d] || 0 };
  localStorage.setItem('pt_last', id); save(); checkBadges();
  loadVoices();
  go('home'); quietSync();
  if (PENDING_IMPORT) { const x = PENDING_IMPORT; PENDING_IMPORT = null; handleImport(x); }
}
// passo 2: nome e avatar
VIEWS.createName = () => {
  let av = rand(AVATARS);
  html(`<div class="play"><div class="card">
    <h1>${t('Nuovo profilo')}</h1><p class="muted">${t('Ognuno di voi ha i suoi progressi e le sue parole da ripassare.')}</p>
    <p style="margin-top:18px"><b>${t('Come ti chiami?')}</b></p><input class="txt" id="nm" dir="auto" maxlength="20" placeholder="${t('Il tuo nome')}" autofocus>
    <p style="margin-top:18px"><b>${t('Scegli un avatar')}</b></p>
    <div class="avatars">${AVATARS.map(a => `<button data-a="${a}" class="${a === av ? 'sel' : ''}">${a}</button>`).join('')}</div>
    <div class="row" style="margin-top:24px"><button class="btn primary lg" id="ok">${t('Continua')} ${lang() === 'fa' ? '←' : '→'}</button><button class="btn ghost" onclick="go('profiles')">${t('Indietro')}</button></div>
  </div></div>`);
  $$('.avatars button').forEach(b => b.onclick = () => { av = b.dataset.a; $$('.avatars button').forEach(x => x.classList.toggle('sel', x === b)); });
  const ok = () => { const n = $('#nm').value.trim(); if (!n) return toast(t('Scrivi il tuo nome')); P = newProfile(n, av); loadMine(); save(); localStorage.setItem('pt_last', P.id); loadVoices(); go('levelchoice'); };
  $('#ok').onclick = ok; $('#nm').onkeydown = e => { if (e.key === 'Enter') ok(); };
};
VIEWS.levelchoice = () => {
  html(`<div class="play"><div class="card">
    <h1>${t('Da che livello parti?')}</h1>
    <p class="muted">${t("Consigliato: il test d'ingresso (3-5 minuti) trova il tuo livello e i tuoi punti deboli, e mette subito nel ripasso le parole che non sai. Puoi sempre cambiare livello dalle Impostazioni.")}</p>
    <div style="margin:22px 0"><button class="btn primary lg" onclick="placementIntro()">📝 ${t("Fai il test d'ingresso")}</button></div>
    <p><b>${t('Oppure scegli tu:')}</b></p>
    <div class="row">${LEVELS.map((L, i) => `<button class="btn" onclick="setLevel(${i},true)"><b style="color:${L.color}">${L.code}</b> ${lvName(i)}</button>`).join('')}</div>
  </div></div>`);
};
function setLevel(i, first) { P.level = i; save(); toast(t('Livello impostato: {l}', { l: LEVELS[i].code })); go(first ? 'home' : 'settings'); }

// ---- test d'ingresso con diagnosi ----
const SKILLS = {
  grammar: { name: 'Grammatica', icon: '🧩', tip: 'Gioca a "Completa la frase" e "Traduci": ti abituano ai tempi verbali e alla struttura delle frasi.' },
  vocab:   { name: 'Vocabolario', icon: '📖', tip: 'Fai il ripasso con le flashcard ogni giorno: le parole persiane non somigliano alle nostre, quindi conta rivederle spesso.' },
  reading: { name: 'Lettura', icon: '📰', tip: 'Gioca alle "Storie" e leggi sempre la frase di esempio delle flashcard.' },
  listen:  { name: 'Ascolto', icon: '🎧', tip: 'Gioca ad "Ascolto" ogni giorno, anche solo due minuti.' },
  write:   { name: 'Scrittura', icon: '⌨️', tip: 'Gioca a "Scrivi la parola" e a "Traduci" scrivendo le frasi: ricordare è più difficile che riconoscere.' },
  // vecchie abilità (servono per mostrare i test fatti con le versioni precedenti)
  context: { name: 'Parole nel contesto', icon: '✍️', tip: '' },
  prod:    { name: "Dalla tua lingua al persiano", icon: '⌨️', tip: '' },
  phrases: { name: 'Frasi di uso comune', icon: '💬', tip: '' },
};
const TEST_PASS = 6;   // su 8: livello superato
const TEST_GO_ON = 5;  // sotto questo punteggio il test si ferma
function placementIntro(back = 'levelchoice') {
  html(`<div class="play"><div class="card">
    <h1>📝 ${t("Test d'ingresso")}</h1>
    <p>${t('Il test parte dall\'alfabeto e sale fino al C1. Per ogni livello ci sono 8 domande:')}</p>
    <div class="stack" style="margin:14px 0">${['grammar', 'vocab', 'reading', 'listen', 'write'].map(k => `<div class="prow"><span style="font-size:1.4rem">${SKILLS[k].icon}</span><b>${t(SKILLS[k].name)}</b></div>`).join('')}</div>
    <p class="muted">${t('Un livello è superato con almeno 6 risposte giuste su 8. Il test si ferma da solo quando diventa troppo difficile.')}</p>
    <p class="muted">${t('Se non sai una risposta premi "Non lo so" invece di tirare a indovinare: così il risultato è più preciso. Tieni l\'audio acceso per l\'ascolto. Durata: 5-10 minuti.')}</p>
    <div class="row" style="margin-top:18px"><button class="btn primary lg" onclick="placement('${back}')">${t('Inizia il test')}</button><button class="btn ghost" onclick="go('${back}')">${t('Indietro')}</button></div>
  </div></div>`);
}
// 8 domande per livello: 3 di grammatica (una da scrivere), 2 di vocabolario, lettura, ascolto, scrittura.
// Prima quelle che non hai visto nei test precedenti, poi le altre: così ogni test è diverso.
function pickTestQs(lv, canHear) {
  const seen = new Set(P.testSeen || []), used = new Set();
  const pool = shuffle(TEST_BANK.filter(q => q.lv === lv && (canHear || q.skill !== 'listen')));
  pool.sort((a, b) => seen.has(a.q) - seen.has(b.q));
  const slots = [['grammar', false], ['grammar', false], ['grammar', true], ['vocab'], ['vocab'], ['reading'], [canHear ? 'listen' : 'reading'], ['write']];
  const out = [];
  slots.forEach(([sk, typed]) => {
    const q = pool.find(x => !used.has(x) && x.skill === sk && (typed === undefined || !!x.ans === typed)) || pool.find(x => !used.has(x) && x.skill === sk) || pool.find(x => !used.has(x));
    if (q) { used.add(q); out.push(q); }
  });
  return shuffle(out);
}
function placement(back = 'levelchoice') {
  clearTimers(); currentView = back === 'profile' ? 'profile' : ''; topbar();
  const canHear = window.speechSynthesis && EN_VOICE;
  const byLv = LEVELS.map((L, lv) => pickTestQs(lv, canHear));
  P.testSeen = [...new Set([...byLv.flat().map(q => q.q), ...(P.testSeen || [])])].slice(0, 400); save();
  const res = []; let lv = 0, i = 0, n = 0;
  const finishLevel = () => {
    const ok = res.filter(r => r.lv === lv && r.ok).length;
    if (ok < TEST_GO_ON || lv === LEVELS.length - 1) return placementReport(res);
    lv++; i = 0; draw();
  };
  const draw = () => {
    if (i >= byLv[lv].length) return finishLevel();
    const q = byLv[lv][i]; n++; let done = false; SAY.length = 0;
    const typed = !!q.ans; const L = LEVELS[lv]; const sk = SKILLS[q.skill];
    const opts = typed ? null : [...shuffle(q.opts), t('Non lo so')];
    const prompt = QF(q.q);
    html(`<div class="play">${playHead('📝 ' + t("Test d'ingresso") + ' · ' + L.code, i + 1, byLv[lv].length, back)}
      <div class="card qcard"><div class="qsub"><b style="color:${L.color}">${L.code}</b> · ${sk.icon} ${t(sk.name)}</div>
        ${q.text ? `<div class="reading">${E(q.text)}</div>` : ''}
        ${q.say ? `<div class="row" style="justify-content:center;gap:12px;margin:6px 0"><button class="bigsay" id="pl">🔊</button><button class="btn ghost" id="slow">🐢 ${t('Più lento')}</button></div>` : ''}
        <div class="qprompt sentence" dir="ltr">${prompt}</div>
        ${typed ? `<input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${esc(q.hint)}">
          <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button><button class="btn ghost" id="idk">${t('Non lo so')}</button></div>` : ''}
        <div class="feedback" id="fb"></div></div>
      ${opts ? optsHtml(opts, true) : ''}</div>`);
    if (q.say) { $('#pl').onclick = () => sayNow(q.say, 1); $('#slow').onclick = () => sayNow(q.say, .6); later(() => sayNow(q.say, 1), 300); }
    const answer = (ok, shown) => {
      if (done) return; done = true;
      res.push({ lv, ok, skill: q.skill, q: q.q, a: shown, why: q.why });
      sfx(ok ? 'ok' : 'ko');
      later(() => { i++; draw(); }, ok ? 700 : 1600);
    };
    if (typed) {
      const inp = $('#si'); inp.focus();
      const check = () => {
        if (done || !inp.value.trim()) return;
        const ok = q.ans.some(x => norm(x) === norm(ty(inp.value, x))); inp.readOnly = true; inp.classList.add(ok ? 'ok' : 'ko');
        $('#fb').className = 'feedback ' + (ok ? 'ok' : 'ko'); $('#fb').innerHTML = ok ? '✓' : '✗ ' + t('La risposta era {w}', { w: E(q.ans[0]) });
        answer(ok, q.ans[0]);
      };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
      $('#idk').onclick = () => { if (done) return; inp.readOnly = true; $('#fb').className = 'feedback ko'; $('#fb').innerHTML = t('La risposta era {w}', { w: E(q.ans[0]) }); answer(false, q.ans[0]); };
    } else {
      const pick = j => {
        if (done) return; const b = $$('.opt'); const right = opts[j] === q.opts[0];
        b[j].classList.add(right ? 'right' : 'wrong'); if (!right) b[opts.indexOf(q.opts[0])].classList.add('right');
        answer(right, q.opts[0]);
      };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const k = +e.key; if (k >= 1 && k <= opts.length) pick(k - 1); };
    }
  };
  draw();
}
function placementReport(res) {
  clearTimers();
  const levels = LEVELS.map((L, lv) => { const r = res.filter(x => x.lv === lv); return { n: r.length, ok: r.filter(x => x.ok).length }; });
  let level = -1; // il livello più alto superato senza "buchi" sotto
  for (let lv = 0; lv < LEVELS.length; lv++) { if (levels[lv].n && levels[lv].ok >= TEST_PASS) level = lv; else break; }
  const start = Math.max(0, level);
  const next = levels[start + 1];
  const close = level >= 0 && next && next.n && next.ok === TEST_PASS - 1;
  const skills = ['grammar', 'vocab', 'reading', 'listen', 'write'].map(k => { const r = res.filter(x => x.skill === k && x.lv <= start + 1); return { k, n: r.length, ok: r.filter(x => x.ok).length }; }).filter(s => s.n);
  const weak = skills.filter(s => s.ok / s.n < 0.7).sort((a, b) => a.ok / a.n - b.ok / b.n);
  const wrong = res.filter(x => !x.ok && x.lv <= start + 1);
  P.level = start;
  P.placement = { date: Date.now(), level: start, v: 2, levels, skills, total: res.length, ok: res.filter(x => x.ok).length };
  save();
  const pct = (a, n) => n ? Math.round(a / n * 100) : 0;
  html(`<div class="play">
    <div class="card result"><div class="emo">🎯</div><h1>${level < 0 ? t('Si parte dalle basi: livello {l}', { l: LEVELS[0].code }) : t('Il tuo livello: {l}', { l: LEVELS[start].code })}</h1>
      <p class="muted">${lvName(start)} · ${t('{a}/{b} risposte giuste', { a: P.placement.ok, b: res.length })}</p>
      ${close ? `<p style="margin-top:8px">💪 ${t('Ti è mancata solo una risposta per il livello {l}!', { l: LEVELS[start + 1].code })}</p>` : ''}
      ${level < 0 ? `<p style="margin-top:8px">${t('Nessun problema: il livello A1 parte proprio da zero.')}</p>` : ''}</div>
    <div class="card"><h2>📊 ${t('Risultati per livello')}</h2><p class="muted">${t('Un livello è superato con almeno 6 risposte giuste su 8.')}</p>${LEVELS.map((L, lv) => { const l = levels[lv];
      return `<div style="margin:8px 0"><div class="spread"><b style="color:${L.color}">${L.code} · ${lvName(lv)}</b><span class="muted">${l.n ? `${l.ok}/${l.n} ${l.ok >= TEST_PASS ? '✅' : '❌'}` : t('non raggiunto')}</span></div>
        <div class="pbar" style="--c:${L.color}"><div style="width:${pct(l.ok, l.n)}%"></div></div></div>`; }).join('')}</div>
    <div class="card"><h2>🔍 ${t('Le tue abilità')}</h2>${skills.map(s => `<div style="margin:8px 0"><div class="spread"><b>${SKILLS[s.k].icon} ${t(SKILLS[s.k].name)}</b><span class="muted">${s.ok}/${s.n}</span></div>
        <div class="pbar" style="--c:${s.ok / s.n >= .7 ? '#16a34a' : s.ok / s.n >= .4 ? '#f59e0b' : '#dc2626'}"><div style="width:${pct(s.ok, s.n)}%"></div></div></div>`).join('')}</div>
    <div class="card tip"><h2>💡 ${t('Su cosa lavorare')}</h2>
      ${weak.length ? weak.map(s => `<p><b>${SKILLS[s.k].icon} ${t(SKILLS[s.k].name)}:</b> ${t(SKILLS[s.k].tip)}</p>`).join('') : `<p>${t('Nessuna carenza evidente nei livelli che ti servono: ottima base! Ora punta ad ampliare il vocabolario.')}</p>`}</div>
    ${wrong.length ? `<div class="card"><h2>📌 ${t('Le risposte da ricordare')}</h2><div class="mistakes">${wrong.map(x => `<div><span>${QF(x.q, x.a)}</span>${x.why ? `<div class="muted" dir="auto" style="font-size:.88rem">💡 ${MIX(gTx(x.why))}</div>` : ''}</div>`).join('')}</div></div>` : ''}
    <div style="text-align:center"><button class="btn primary lg" onclick="go('home')">${t('Iniziamo!')} 🚀</button></div>
  </div>`);
  confetti(); checkBadges();
}

// ================= home =================
VIEWS.home = () => {
  const dx = P.days[today()] || 0;
  html(`<div class="hello"><h1>${t('Ciao {n}!', { n: esc(P.name) })} ${P.avatar}</h1><p class="muted">${t(rand(MOTTOS))}</p></div>${installCard()}
    ${todayCard(dx)}
    ${pathSection()}
    ${gramCard()}${backupTip()}${pendingDuelsTip()}
    ${hardMini()}${reviewList().length ? '' : wotdCard()}
    ${unsentCard()}${P.partner ? coupleMini() : `<div class="card tip" style="cursor:pointer" onclick="go('together')">👥 ${t('Nella sezione Insieme puoi collegare il tuo partner o i tuoi amici: vedete i progressi degli altri e vi sfidate.')}</div>`}`);
};

// ================= lezione di oggi =================
// Tre passi scelti dall'app: ripasso, la lezione successiva del percorso, il gioco del giorno.
// Ogni passo si segna come fatto quando lo finisci, da qui o da qualunque altra parte dell'app.
const TODAY_GAMES = ['mc', 'match', 'fill', 'spell', 'order', 'trans', 'hang', 'odd', 'errors'];
function todayPlan() {
  if (!P.daily || P.daily.d !== today()) P.daily = { d: today(), done: {} };
  const D = P.daily.done, steps = [];
  const pool = wordPool(), due = dueCount(revPool()), nw = newAvail(pool);
  steps.push({ id: 'review', icon: '🧠', name: t('Ripasso'), done: !!D.review || !(due + nw),
    info: D.review ? t('Fatto!') : due + nw ? t('{a} da ripassare · {b} nuove', { a: due, b: nw }) : t('Niente da ripassare oggi'), go: () => go('review') });
  const lv = P.level, nx = nextLesson(lv);
  if (D.lesson || nx) steps.push({ id: 'lesson', icon: '🗺️', name: t('Lezione del percorso'), done: !!D.lesson,
    info: D.lesson ? t('Fatto!') : `${LEVELS[lv].code} · ${t('Lezione {n}', { n: nx.i + 1 })}`, go: () => startLesson(lv, nx.i) });
  else if (examOpen(lv) && !examOk(lv)) steps.push({ id: 'lesson', icon: '🎓', name: t('Esame finale'), done: false, info: LEVELS[lv].code, go: () => examIntro(lv) });
  const ids = TODAY_GAMES.filter(x => x !== 'errors' || P.level > 1).concat(window.speechSynthesis && EN_VOICE ? ['listen'] : []);
  let h = 3; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const g = GAMES.find(x => x.id === ids[h % ids.length]);
  steps.push({ id: 'game', icon: g.icon, name: t('Gioco del giorno'), done: !!D.game, info: D.game ? t('Fatto!') : t(g.name), go: () => playGame(g.id) });
  if (steps[1].id === 'lesson' && !Object.keys(P.cards).length) steps.unshift(steps.splice(1, 1)[0]); // chi comincia da zero: prima la lezione, poi il ripasso
  return steps;
}
function todayGo() { const s = todayPlan().find(x => !x.done); if (s) s.go(); else go('home'); }
function dailyMark(id) {
  todayPlan(); if (P.daily.done[id]) return;
  P.daily.done[id] = 1; save();
  if (todayPlan().every(x => x.done)) { P.stats.todays = (P.stats.todays || 0) + 1; save(); checkBadges(); setTimeout(() => { toast('🎉 ' + t('Lezione di oggi completata!')); confetti(); }, 600); }
}
// pulsante "prossimo passo" per le schermate di fine esercizio
function todayNext() {
  const s = todayPlan().find(x => !x.done);
  return s ? `<button class="btn primary" onclick="todayGo()">▶️ ${t('Lezione di oggi')}: ${s.icon} ${esc(s.name)}</button>` : '';
}
function todayCard(dx) {
  const steps = todayPlan(), nx = steps.find(x => !x.done), nDone = steps.filter(x => x.done).length;
  return `<div class="card today"><div class="trow">
      <div class="tleft"><b>📅 ${t('Lezione di oggi')}</b> <span class="tcount">${nDone}/${steps.length}</span>
        <div class="tchips">${steps.map(s => `<span class="tchip ${s.done ? 'done' : ''} ${s === nx ? 'cur' : ''}" title="${esc(s.name)}: ${esc(s.info)}">${s.done ? '✓' : s.icon} ${esc(s.name)}</span>`).join('')}</div></div>
      ${nx ? `<button class="btn primary tgo" onclick="todayGo()">▶️ ${nDone ? t('Continua') : t('Inizia')}</button>` : `<span class="tdone">🎉 ${t('Fatto!')}</span>`}</div>
    <div class="tbar" title="${t('{a}/{b} XP oggi', { a: dx, b: P.goal })}"><div style="width:${Math.min(100, dx / P.goal * 100)}%"></div></div></div>`;
}

function hardMini() {
  const ls = reviewList(), mine = mineList().length;
  return `<div class="card hardmini"><div style="min-width:0"><b>🆘 ${mine || !ls.length ? t('Parole da ripassare') : t('Le parole che sbagli di più')}</b>
    <div class="muted" ${ls.length ? '' : ''}>${ls.length ? ls.slice(0, 4).map(([k]) => FA(esc(ITEM[k].en))).join(' · ') + (ls.length > 4 ? ' …' : '') : t('Aggiungi tu quelle che vuoi ricordare')}</div></div>
    <div class="row">${ls.length ? `<button class="btn primary sm" onclick="reviewHard()">🧠 ${t('Ripassale')} (${Math.min(ls.length, SESSION)})</button>` : ''}<button class="btn sm" onclick="mineModal()">➕ ${t('Aggiungi parole')}</button></div></div>`;
}
function wordOfDay() { const pool = wordPool().filter(x => !x.let); let h = 7; for (const c of today()) h = (h * 31 + c.charCodeAt(0)) >>> 0; return pool[h % pool.length]; }
function wotdCard() {
  const w = wordOfDay(); const L = LEVELS[w.lv];
  return `<div class="card wotd"><div class="spread"><h2>✨ ${t('Parola del giorno')}</h2><span class="tag" style="background:${L.color}22;color:${L.color}">${L.code}</span></div>
    <div class="row" style="gap:18px;margin-top:4px"><div class="wword">${E(w.en)}</div>${sayBtn(w.en)}<div class="wtr">${M(mean(w))}</div></div>
    ${exOk(w) ? `<div style="margin-top:8px">${exHtml(w)}</div>` : ''}
    ${P.cards[w.key] ? '' : `<button class="btn sm" style="margin-top:10px" onclick="addWotd()">➕ ${t('Aggiungi al ripasso')}</button>`}</div>`;
}
function addWotd() { const w = wordOfDay(); if (!P.cards[w.key]) { P.cards[w.key] = { box: 0, due: Date.now(), r: 0, w: 0, first: Date.now() }; addXP(2); sfx('ok'); toast('✨ ' + t('Aggiunta al ripasso!')); } go('home'); }
function pendingDuelsTip() {
  const pend = (P.duels || []).filter(d => !d.res[P.id]);
  if (!pend.length) return '';
  const d = pend[0];
  return `<div class="card duel-tip"><div class="spread"><div><h2>⚔️ ${t('{n} ti ha sfidato!', { n: esc(d.byName) })}</h2>
    <p class="muted">${dtype(d).icon} ${t(dtype(d).name)}${pend.length > 1 ? ' · ' + t('Hai {n} sfide da giocare.', { n: pend.length }) : ''}</p></div>
    <button class="btn primary lg" onclick="playDuel('${d.id}')">${t('Accetta la sfida')}</button></div></div>`;
}

// ================= ripasso (flashcard) =================
function buildQueue(pool, newPool, extra = 0) {
  const now = Date.now();
  const due = pool.filter(x => P.cards[x.key] && P.cards[x.key].due <= now).sort((a, b) => P.cards[a.key].due - P.cards[b.key].due).slice(0, 40);
  const rank = x => (x.lv === P.level ? 0 : x.lv < P.level ? 1 : 2) * 10000 + (x.pos ?? x.i);
  const nw = newPool.filter(x => !P.cards[x.key]).sort((a, b) => rank(a) - rank(b)).slice(0, extra || newLeft());
  const q = []; let i = 0, j = 0;
  while (i < due.length || j < nw.length) {
    if (i < due.length) q.push({ item: due[i++] });
    if (i < due.length) q.push({ item: due[i++] });
    if (j < nw.length) q.push({ item: nw[j++], isNew: true });
  }
  return q;
}
VIEWS.review = (extra = 0) => {
  const q = buildQueue(revPool(), wordPool(), extra).slice(0, SESSION);
  if (!q.length) {
    return html(`<div class="play"><div class="card result"><div class="emo">🌟</div><h1>${t('Niente da ripassare adesso')}</h1>
      <p class="muted">${t('Hai fatto tutto il ripasso di oggi. Le prossime parole torneranno nei prossimi giorni.')}</p>
      <div class="row" style="justify-content:center;margin-top:18px">
        <button class="btn primary" onclick="go('review',10)">➕ ${t('Impara 10 parole nuove in più')}</button>
        <button class="btn" onclick="go('games')">🎮 ${t('Gioca')}</button></div></div></div>`);
  }
  if (!extra && !REVIEW_GO) {
    const nNew = q.filter(x => x.isNew).length, nDue = q.length - nNew;
    return html(`<div class="play"><div class="card result"><div class="emo">🧠</div><h1>${t('Pronto per il ripasso?')}</h1>
      <div class="newstiles" style="margin:16px 0"><div class="newstile"><b>${nDue}</b><span>${t('da ripassare')}</span></div><div class="newstile"><b>${nNew}</b><span>${t('nuove')}</span></div><div class="newstile"><b>~${Math.max(1, Math.round(q.length / 8))} min</b><span>${t('durata')}</span></div></div>
      <p class="muted">${t('Guarda la parola, prova a dire la risposta ad alta voce, poi gira la carta e sii sincero.')}</p>
      <div class="row" style="justify-content:center;margin-top:18px"><button class="btn primary lg" onclick="REVIEW_GO=1;go('review')">▶️ ${t('Sono pronto, iniziamo!')}</button><button class="btn ghost" onclick="go('home')">${t('Non ora')}</button></div></div></div>`);
  }
  REVIEW_GO = 0;
  flashSession(q, t('Ripasso'), 'home');
};
let REVIEW_GO = 0;

function flashSession(queue, title, back, exercise) {
  const S = { q: queue, i: 0, flip: false, ok: 0, ko: 0, xp: 0, reps: {} };
  const draw = () => {
    if (S.i >= S.q.length) return end();
    const cur = S.q[S.i]; const it = cur.item; const c = P.cards[it.key];
    if (cur.rev === undefined) cur.rev = !cur.isNew && !!c && c.box >= 2 && Math.random() < .5;
    const rev = cur.rev; SAY.length = 0;
    const front = rev
      ? `<div class="qsub">${t('Come si dice in persiano?')}</div><div class="word">${M(mean(it))}</div>`
      : `<div class="qsub">${it.type === 'p' ? t('Cosa significa questa frase?') : t('Cosa significa?')}</div><div class="word">${E(it.en)} ${sayBtn(it.en)}</div>`;
    const backSide = rev ? `<div class="tr">${E(it.en)} ${sayBtn(it.en)}</div>` : `<div class="tr">${M(mean(it))}</div>`;
    const ex = it.ex && exOk(it) ? `<div class="ex">${exHtml(it)} ${sayBtn(it.ex)}</div>` : '';
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('${back}')">${BACK()} ${t('Esci')}</button><b>${title}</b><span class="muted">${S.i + 1}/${S.q.length}</span></div>
      <div class="progress"><div style="width:${S.i / S.q.length * 100}%"></div></div>
      <div class="card flash">
        <div>${cur.isNew ? `<span class="tag new">${t('Nuova')}</span>` : ''} ${it.mine ? `<span class="tag">✍️ ${t('Aggiunta da te')}</span>` : `<span class="tag" style="background:${LEVELS[it.lv].color}22;color:${LEVELS[it.lv].color}">${LEVELS[it.lv].code}</span>`}</div>
        ${front}
        ${S.flip ? `<hr>${backSide}${ex}` : ''}
      </div>
      ${S.flip ? `<div class="grades">
          <button class="btn g0" data-q="0">😵 ${t('Non la sapevo')}<span class="sub">1 · ${nextLabel(it.key, 0)}</span></button>
          <button class="btn g1" data-q="1">😅 ${t('Difficile')}<span class="sub">2 · ${nextLabel(it.key, 1)}</span></button>
          <button class="btn g2" data-q="2">🙂 ${t('La sapevo')}<span class="sub">3 · ${nextLabel(it.key, 2)}</span></button>
          <button class="btn g3" data-q="3">😎 ${t('Facile')}<span class="sub">4 · ${nextLabel(it.key, 3)}</span></button></div>`
        : `<div style="text-align:center"><button class="btn primary lg" id="flip">${t('Mostra la risposta')} <kbd style="color:#ccc;border-color:#555;background:transparent">Space</kbd></button>
           <p class="muted" style="margin-top:10px">${t('Prova a rispondere ad alta voce prima di girare la carta.')}</p></div>`}
    </div>`);
    if (!S.flip) { if (!rev) speak(it.en); $('#flip').onclick = flip; }
    else $$('.grades .btn').forEach(b => b.onclick = () => act(+b.dataset.q));
  };
  const flip = () => { S.flip = true; draw(); const it = S.q[S.i].item; if (S.q[S.i].rev) speak(it.en); };
  const act = q => {
    const it = S.q[S.i].item; const wasNew = !P.cards[it.key];
    grade(it.key, q);
    if (wasNew) P.newLog[today()] = (P.newLog[today()] || 0) + 1;
    if (q === 0) {
      S.ko++; S.reps[it.key] = (S.reps[it.key] || 0) + 1;
      if (S.reps[it.key] < 3) S.q.splice(Math.min(S.q.length, S.i + 4), 0, { item: it });
    } else S.ok++;
    const gx = [2, 6, 10, 12][q]; S.xp += gx; P.stats.reviews++; sfx(q === 0 ? 'ko' : q === 1 ? 'tap' : 'ok');
    addXP(gx); checkUnlock();
    S.i++; S.flip = false; draw();
  };
  const end = () => {
    document.onkeydown = null; if (back === 'home' && !exercise && !queue.hard) dailyMark('review'); quietSync();
    const tot = S.ok + S.ko;
    html(`<div class="play"><div class="card result"><div class="emo">${S.ko === 0 ? '🏆' : '💪'}</div><h1>${t('Ripasso completato!')}</h1>
      <div class="score">+${S.xp} XP</div><p class="muted">${t('{a} giuste su {b}', { a: S.ok, b: tot })} · ${t('{n} parole e frasi imparate', { n: learned() })}</p>
      <div class="row" style="justify-content:center;margin-top:18px">${todayNext()}${back === 'home' && (dueCount(revPool()) + newAvail(wordPool())) ? `<button class="btn primary" onclick="REVIEW_GO=1;go('review')">▶️ ${t('Continua il ripasso')} (${Math.min(SESSION, dueCount(revPool()) + newAvail(wordPool()))})</button>` : ''}
      ${exercise ? `<button class="btn primary" id="exgo">✏️ ${t('Esercitati su queste frasi')}</button>` : ''}
      <button class="btn ${back === 'home' || exercise ? '' : 'primary'}" onclick="go('home')">🏠 ${t('Home')}</button>
      <button class="btn" onclick="go('games')">🎮 ${t('Ora un gioco')}</button></div></div></div>`);
    if (exercise) $('#exgo').onclick = exercise;
    if (S.ko === 0 && tot >= 5) confetti();
  };
  document.onkeydown = e => {
    if (e.target.tagName === 'INPUT') return;
    if (!S.flip && (e.key === ' ' || e.key === 'Enter')) { e.preventDefault(); flip(); }
    else if (S.flip && ['1', '2', '3', '4'].includes(e.key)) act(+e.key - 1);
  };
  draw();
}

// ================= giochi =================
const GAMES = [
  { id: 'mc', icon: '🎯', name: 'Quiz a scelta', desc: '10 domande: traduci la parola scegliendo tra 4 risposte.', run: () => mcGame() },
  { id: 'match', icon: '🧩', name: 'Abbinamenti', desc: 'Collega 6 parole persiane alla loro traduzione, il più in fretta possibile.', run: () => matchGame(), best: b => b.match ? b.match + ' s' : null },
  { id: 'time', icon: '⚡', name: 'Sfida a tempo', desc: '60 secondi: vero o falso? Le combo moltiplicano i punti.', run: () => timeGame(), best: b => b.time ? t('{n} punti', { n: b.time }) : null },
  { id: 'fill', icon: '✍️', name: 'Completa la frase', desc: 'Scegli la parola giusta per completare la frase.', run: () => fillGame() },
  { id: 'spell', icon: '⌨️', name: 'Scrivi la parola', desc: 'Leggi la traduzione e scrivi la parola in persiano.', run: () => spellGame() },
  { id: 'order', icon: '🔀', name: 'Riordina la frase', desc: 'Rimetti in ordine le parole delle frasi più usate.', run: () => orderGame() },
  { id: 'trans', icon: '🔁', name: 'Traduci', desc: 'Frasi da tradurre nei due sensi: scegli, riordina o scrivi.', run: () => transGame() },
  { id: 'listen', icon: '🎧', name: 'Ascolto', desc: 'Ascolta parole e frasi in persiano e capisci cosa dicono.', run: () => listenGame() },
  { id: 'speak', icon: '🎤', name: 'Pronuncia', desc: 'Leggi ad alta voce: il microfono ti dice se si capisce.', run: () => speakGame() },
  { id: 'story', icon: '📖', name: 'Storie', desc: 'Mini-dialoghi di vita reale: scegli la risposta giusta per andare avanti.', run: () => go('stories') },
  { id: 'hang', icon: '🪢', name: 'Impiccato', desc: 'Indovina la parola lettera per lettera: hai 6 vite.', run: () => hangGame() },
  { id: 'anagram', icon: '🔤', name: 'Anagrammi', desc: '60 secondi: rimetti in ordine le lettere di più parole possibili.', run: () => anagramGame(), best: b => b.anagram ? t('{n} punti', { n: b.anagram }) : null },
  { id: 'odd', icon: '🕵️', name: "Trova l'intruso", desc: "Tra 4 frasi, una non c'entra con la situazione delle altre.", run: () => oddGame() },
  { id: 'verbs', icon: '🏋️', name: 'Verbi', desc: 'Ogni verbo ha una radice del presente da ricordare: allenale tutte. C\'è anche la tabella completa.', run: () => go('verbs'), duel: () => verbsGame() },
  { id: 'errors', icon: '🚧', name: 'Errori tipici', desc: 'Gli errori che fa più spesso chi parla la tua lingua: scegli la frase giusta e scopri perché.', run: () => errorsGame() },
  { id: 'sounds', icon: '👂', name: 'Coppie di suoni', desc: 'Khâr o hâr? Ascolta, scegli e pronuncia i suoni che si confondono più facilmente.', run: () => soundsGame() },
  { id: 'talk', icon: '🗣️', name: 'Dialoghi', desc: 'Situazioni di vita reale in cui rispondi tu, scrivendo o a voce.', run: () => go('talk'), duel: () => { const ds = DIALOGS.filter(x => x.lv <= gameLv()); playDialog(rand(ds.length ? ds : DIALOGS).id); } },
];
const gameTile = g => `<div class="card tile" onclick="playGame('${g.id}')"><div class="ic">${g.icon}</div><h2>${t(g.name)}</h2><p class="muted">${t(g.desc)}</p>
  ${g.best && g.best(P.best) ? `<div class="best">🏅 ${t('Record')}: ${g.best(P.best)}</div>` : ''}</div>`;
let CUR_GAME = null;
function playGame(id) { CUR_GAME = id; clearTimers(); currentView = 'games'; topbar(); GAMES.find(g => g.id === id).run(); window.scrollTo(0, 0); }
function myHardList() { return Object.entries(P.cards).filter(([k, c]) => ITEM[k] && c.w > 0 && !c.known).sort((a, b) => b[1].w - a[1].w || a[1].box - b[1].box); }
VIEWS.games = () => {
  html(`<h1>🎮 ${t('Giochi')}</h1><p class="muted" style="margin-bottom:18px">${t('Usano le parole del tuo livello ({l}) e di quelli precedenti. Le parole che sbagli tornano nel ripasso.', { l: LEVELS[P.level].code })}</p>
    <div class="grid3">${GAMES.map(gameTile).join('')}</div>`);
};
function pickItems(pool, n) {
  if (DUEL_PLAY) return shuffle(pool).slice(0, n);
  const st = shuffle(pool.filter(x => P.cards[x.key])).sort((a, b) => P.cards[a.key].box - P.cards[b.key].box).slice(0, Math.ceil(n * .6));
  const rest = shuffle(pool.filter(x => !st.includes(x))).slice(0, n - st.length);
  return shuffle([...st, ...rest]);
}
// parole con significato simile: non vengono mai proposte insieme, così c'è una sola risposta giusta
const SYN = [];
const senses = s => (s || '').toLowerCase().split(/[,/;()]+/).map(x => x.trim()).filter(x => x.length > 2);
const sensesOf = (x, f) => (x._s || (x._s = {}))[f] || (x._s[f] = senses(x[f]));
function similar(a, b) {
  if (SYN.some(g => g.includes(a.en) && g.includes(b.en))) return true;
  return ['it', 'fa'].some(f => { const sa = sensesOf(a, f); return sensesOf(b, f).some(x => sa.includes(x)); });
}
function distract(item, field, n = 3) { // field: 'en' oppure 'm' (traduzione)
  const src = item.type === 'w' ? WORDS.filter(x => !x.let === !item.let && (!item.let || /[۰-۹]/.test(x.en) === /[۰-۹]/.test(item.en))) : PHRASES; const seen = new Set([val(item, field)]); const out = [];
  const tryFrom = list => { for (const x of shuffle(list)) { if (out.length >= n) break; const v = val(x, field); if (v && !seen.has(v)) { seen.add(v); out.push(v); } } };
  const ok = src.filter(x => x !== item && !similar(x, item));
  tryFrom(ok.filter(x => Math.abs(x.lv - item.lv) <= 1)); tryFrom(ok);
  return out;
}
const playHead = (title, i, n, back = 'games', open = false) => `<div class="playhead"><button class="btn ghost" onclick="go('${back}')">${BACK()} ${t('Esci')}</button><b>${title}</b><span class="muted">${open ? t('domanda {n}', { n: i }) : i + '/' + n}</span></div>
  <div class="progress"><div style="width:${(i - 1) / n * 100}%"></div></div>`;
function resultScreen({ emo, title, score, sub, mistakes = [], again, back = 'games' }) {
  if (DUEL_PLAY) return DUEL_PLAY.done(String(score || ''));
  if (currentView === 'games' && score !== '') dailyMark('game');
  html(`<div class="play"><div class="card result"><div class="emo">${emo}</div><h1>${title}</h1><div class="score">${score}</div><p class="muted">${sub}</p>
    ${mistakes.length ? `<div class="mistakes"><b>${t('Da ripassare (le ritroverai nel ripasso):')}</b>${mistakes.map(m => `<div>${m}</div>`).join('')}</div>` : ''}
    <div class="row" style="justify-content:center;margin-top:20px">${score !== '' ? todayNext() : ''}<button class="btn ${score !== '' && todayPlan().some(x => !x.done) ? '' : 'primary'}" id="again">🔁 ${t('Gioca ancora')}</button><button class="btn" onclick="go('${back}')">${t('Indietro')}</button></div>
    ${challengeBox()}</div></div>`);
  $('#again').onclick = again;
  document.onkeydown = e => { if (e.key === 'Enter') again(); };
  P.stats.games++; save(); quietSync();
}
// a fine partita nella sezione Giochi: proponi di sfidare il partner sullo stesso gioco
function challengeType() {
  if (currentView !== 'games' || !CUR_GAME) return null;
  const id = { mc: 'quiz', match: 'match', time: 'blitz' }[CUR_GAME] || 'g_' + CUR_GAME;
  return DUEL_TYPES.some(d => d.id === id) && (CUR_GAME !== 'speak' || SR) ? id : null;
}
function challengeBox() {
  const ty = challengeType(); if (!ty) return '';
  const d = partnerData(), nf = friendList().length;
  const title = d && !nf ? t('Sfida {n} a questo gioco!', { n: esc(d.name) }) : !d && nf ? t('Sfida i tuoi amici a questo gioco!') : t('Sfida un amico o il partner a questo gioco!');
  return `<div class="challenge"><b>⚔️ ${title}</b>
    <p class="muted">${t('Giocate le stesse parole nello stesso ordine: poi mandi il file con «Esporta» e vince chi fa meglio.')}</p>
    <button class="btn primary" onclick="chooseTarget(to => createDuel('${ty}', null, to), true)">⚔️ ${t('Lancia la sfida')}</button></div>`;
}
const pair = (a, b) => `${a} <span class="arrow">⇢</span> <b>${b}</b>`;

// --- motore quiz a scelta multipla ---
function runQuiz(cfg) {
  const S = { i: 0, ok: 0, wrong: [], res: [], combo: 0 };
  const draw = () => {
    if (S.i >= cfg.qs.length || (cfg.stopIf && cfg.stopIf(S, cfg.qs[S.i]))) return finish();
    const q = cfg.qs[S.i]; let locked = false; SAY.length = 0;
    const opts = q.idk ? [...q.options, t('Non lo so')] : q.options;
    html(`<div class="play">${playHead(cfg.title, S.i + 1, cfg.qs.length, cfg.back, !!cfg.stopIf)}
      <div class="card qcard">${S.combo >= 3 ? `<div class="combo-pill">🔥 ${t('{n} di fila!', { n: S.combo })}</div>` : ''}<div class="qsub">${q.sub || ''}</div><div class="qprompt ${q.sentence ? 'sentence' : ''}" >${q.prompt} ${q.say ? sayBtn(q.say) : ''}</div>
      ${q.hint ? `<button class="btn ghost sm" style="margin-top:12px" onclick="this.nextElementSibling.hidden=false;this.remove()">💡 ${t('Aiuto')}</button><div class="hint" hidden dir="auto">${esc(q.hint)}</div>` : ''}
      ${q.key && !cfg.noMark && !DUEL_PLAY ? revBtnHtml(q.key, true) : ''}</div>
      <div class="opts">${opts.map((o, j) => `<button class="opt" data-j="${j}"><kbd>${j + 1}</kbd> <span>${TX(o)}</span></button>`).join('')}</div></div>`);
    if (q.say && !q.sentence) speak(q.say);
    const answer = j => {
      if (locked) return; locked = true;
      const right = opts[j] === q.answer; const btns = $$('.opt');
      btns[j].classList.add(right ? 'right' : 'wrong');
      if (!right) btns[opts.indexOf(q.answer)].classList.add('right');
      S.res.push({ lv: q.lv, ok: right, skill: q.skill, key: q.key });
      if (q.key && !cfg.noMark) right ? markGood(q.key) : markWeak(q.key);
      if (right) { S.ok++; S.combo++; if (!cfg.noXP) addXP(cfg.xpPer || 5); } else { S.wrong.push(q); S.combo = 0; }
      sfx(right ? 'ok' : 'ko');
      if (q.sayAfter) speak(q.sayAfter);
      later(() => { S.i++; draw(); }, right ? (q.sayAfter ? 1400 : 650) : 1800);
    };
    $$('.opt').forEach(b => b.onclick = () => answer(+b.dataset.j));
    document.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= opts.length) answer(n - 1); };
  };
  const finish = () => {
    document.onkeydown = null;
    if (cfg.onDone) return cfg.onDone(S.ok, S);
    const n = cfg.qs.length, perfect = S.ok === n;
    if (perfect) { P.stats.perfect++; addXP(20); confetti(); sfx('win'); }
    checkBadges();
    resultScreen({
      emo: perfect ? '💯' : S.ok >= n * .7 ? '🎉' : '💪', title: perfect ? t('Perfetto!') : S.ok >= n * .7 ? t('Ottimo lavoro!') : t('Continua così!'),
      score: `${S.ok}/${n}`, sub: `+${S.ok * (cfg.xpPer || 5) + (perfect ? 20 : 0)} XP${perfect ? ' (' + t('bonus perfetto') + ' +20)' : ''}`,
      ...(cfg.back ? { back: cfg.back } : {}),
      mistakes: S.wrong.map(q => pair(q.reveal || q.prompt, q.en || q.answer === q.answerEn ? E(q.answer) : M(q.answer))), again: cfg.again,
    });
  };
  draw();
}
function mcGame() {
  const items = pickItems(gamePool(), 10);
  const qs = items.map(w => (Math.random() < .3 + .08 * w.lv)
    ? { sub: t('Come si dice in persiano?'), prompt: M(mean(w)), options: shuffle([w.en, ...distract(w, 'en')]), answer: w.en, answerEn: w.en, key: w.key, sayAfter: w.en }
    : { sub: t('Cosa significa?'), prompt: E(w.en), say: w.en, options: shuffle([mean(w), ...distract(w, 'm')]), answer: mean(w), key: w.key });
  runQuiz({ title: '🎯 ' + t('Quiz a scelta'), qs, xpPer: 5, again: mcGame });
}
function fillGame() {
  const items = pickItems(gamePool().filter(w => w.blank && (DUEL_PLAY || exOk(w))), 10);
  const qs = items.map(w => ({
    sub: t('Completa la frase'), sentence: true, en: true, prompt: BL(w), reveal: E(w.blank),
    hint: t('Significa:') + ' ' + mean(w), options: shuffle([w.en, ...distract(w, 'en')]), answer: w.en, answerEn: w.en, key: w.key, sayAfter: w.ex,
  }));
  runQuiz({ title: '✍️ ' + t('Completa la frase'), qs, xpPer: 6, again: fillGame });
}

// --- abbinamenti (anche a gruppi, per la sfida da 30 parole) ---
function matchRun({ items, title, back = 'games', limit = 0, onFinish }) { // limit: millisecondi massimi (0 = nessuno)
  const rounds = []; for (let i = 0; i < items.length; i += 6) rounds.push(items.slice(i, i + 6));
  let r = 0, errors = 0, got = 0; const t0 = Date.now(); let finished = false;
  const clockTxt = () => limit ? '⏳ ' + Math.max(0, Math.ceil((limit - (Date.now() - t0)) / 1000)) + ' s' : Math.floor((Date.now() - t0) / 1000) + ' s';
  const clock = () => {
    const c = $('#clock'); if (c) c.textContent = clockTxt();
    if (limit && !finished && Date.now() - t0 >= limit) { finished = true; sfx('ko'); clearTimers(); onFinish(limit, errors, got, true); }
  };
  const board = () => {
    const set = rounds[r]; const L = shuffle(set), R = shuffle(set); let sel = null, done = 0; SAY.length = 0;
    html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('${back}')">${BACK()} ${t('Esci')}</button><b>${title}</b><span class="muted" id="clock">${clockTxt()}</span></div>
      ${rounds.length > 1 ? `<div class="progress"><div style="width:${r / rounds.length * 100}%"></div></div>
        <p class="muted" style="text-align:center;margin-bottom:14px">${t('Gruppo {a} di {b}', { a: r + 1, b: rounds.length })} · ${t('{n} errori', { n: errors })}</p>`
        : `<p class="muted" style="text-align:center;margin-bottom:14px">${t('Clicca una parola persiana e poi la sua traduzione.')}</p>`}
      <div class="match">${L.map((w, i) => `<button class="mbtn" data-s="L" data-k="${esc(w.key)}">${E(w.en)}</button><button class="mbtn" dir="auto" data-s="R" data-k="${esc(R[i].key)}">${esc(mean(R[i]))}</button>`).join('')}</div></div>`);
    $$('.mbtn').forEach(b => b.onclick = () => {
      if (b.classList.contains('done') || finished) return;
      if (!sel || sel.dataset.s === b.dataset.s) { $$('.mbtn.sel').forEach(x => x.classList.remove('sel')); sel = b; b.classList.add('sel'); if (b.dataset.s === 'L') speak(ITEM[b.dataset.k].en); return; }
      if (sel.dataset.k === b.dataset.k) {
        [sel, b].forEach(x => { x.classList.remove('sel'); x.classList.add('done'); });
        markGood(b.dataset.k); done++; got++; sel = null;
        if (done === set.length) {
          r++;
          if (r < rounds.length) { sfx('win'); later(board, 350); }
          else { finished = true; sfx('win'); const ms = Date.now() - t0; later(() => { clearTimers(); onFinish(ms, errors, got, false); }, 450); }
        } else sfx('ok');
      } else {
        errors++; sfx('ko'); const a = sel; markWeak(a.dataset.s === 'L' ? a.dataset.k : b.dataset.k);
        [a, b].forEach(x => { x.classList.remove('sel'); x.classList.add('bad'); }); sel = null;
        later(() => [a, b].forEach(x => x.classList.remove('bad')), 450);
      }
    });
  };
  timers.push(setInterval(clock, 300));
  board();
}
function matchGame() {
  matchRun({
    items: pickItems(gamePool(), 6), title: '🧩 ' + t('Abbinamenti'),
    onFinish: (ms, errors) => {
      const secs = Math.round(ms / 1000); const xp = Math.max(10, 20 + Math.max(0, 40 - secs) - errors * 2);
      const rec = !P.best.match || secs < P.best.match; if (rec) { P.best.match = secs; confetti(); }
      addXP(xp);
      resultScreen({ emo: rec ? '🏅' : '🧩', title: rec ? t('Nuovo record!') : t('Tutte abbinate!'), score: secs + ' s', sub: `${t('{n} errori', { n: errors })} · +${xp} XP`, again: matchGame });
    },
  });
}

// --- sfida a tempo (vero/falso, 60 secondi) ---
function timeRun({ title, back = 'games', nextPair, onFinish }) {
  let score = 0, combo = 0, left = 60, cur = null, over = false, ok = 0, ko = 0; const missed = new Set();
  html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('${back}')">${BACK()} ${t('Esci')}</button><b>${title}</b><span></span></div>
    <div class="ta-top"><span>${t('Punti')}: <span id="sc">0</span></span><span class="combo" id="cb"></span><span id="tl">60</span></div>
    <div class="ta-bar"><div id="tb" style="width:100%"></div></div>
    <div class="card qcard ta-card" id="tc"><div class="qsub">${t('È la traduzione giusta?')}</div><div class="qprompt" id="qw" dir="ltr"></div><div class="ta-eq" id="qe" dir="auto"></div></div>
    <div class="ta-btns" dir="ltr"><button class="btn g0" id="no">✗ ${t('Falso')} <kbd>←</kbd></button><button class="btn g2" id="yes">✓ ${t('Vero')} <kbd>→</kbd></button></div>
    <p class="muted" style="text-align:center;margin-top:12px">${t('Ogni 5 risposte giuste di fila il punteggio raddoppia, triplica… Un errore costa 2 secondi.')}</p></div>`);
  const next = () => { cur = nextPair(); $('#qw').textContent = cur.w.en; $('#qe').textContent = '= ' + cur.shown; };
  const flash = cls => { const c = $('#tc'); c.classList.remove('okf', 'kof'); void c.offsetWidth; c.classList.add(cls); later(() => c.classList.remove(cls), 180); };
  const answer = v => {
    if (over) return;
    if (v === cur.truth) { combo++; ok++; score += 1 + Math.floor(combo / 5); flash('okf'); sfx(combo % 5 === 0 ? 'win' : 'tap'); }
    else { combo = 0; ko++; left = Math.max(0, left - 2); flash('kof'); sfx('ko'); missed.add(cur.w.key); markWeak(cur.w.key); }
    $('#sc').textContent = score; $('#cb').textContent = combo >= 5 ? `🔥 x${1 + Math.floor(combo / 5)}` : ''; next();
  };
  $('#yes').onclick = () => answer(true); $('#no').onclick = () => answer(false);
  document.onkeydown = e => { if (e.key === 'ArrowRight') answer(true); if (e.key === 'ArrowLeft') answer(false); };
  next();
  timers.push(setInterval(() => {
    left -= .1; $('#tl').textContent = Math.ceil(Math.max(0, left)); $('#tb').style.width = Math.max(0, left / 60 * 100) + '%';
    if (left <= 0 && !over) { over = true; clearTimers(); onFinish({ score, ok, ko, missed: [...missed] }); }
  }, 100));
}
function randomPair() { const w = rand(gamePool()); const truth = Math.random() < .5; return { w, truth, shown: truth ? mean(w) : distract(w, 'm', 1)[0] }; }
function timeGame() {
  timeRun({
    title: '⚡ ' + t('Sfida a tempo'), nextPair: randomPair,
    onFinish: ({ score, missed }) => {
      const rec = score > (P.best.time || 0); if (rec) { P.best.time = score; confetti(); sfx('win'); }
      const xp = Math.min(100, score * 2); addXP(xp); checkBadges();
      resultScreen({ emo: rec ? '🏅' : '⚡', title: rec ? t('Nuovo record!') : t('Tempo scaduto!'), score: t('{n} punti', { n: score }), sub: `${t('Record')}: ${P.best.time || score} · +${xp} XP`,
        mistakes: missed.map(k => pair(E(ITEM[k].en), M(mean(ITEM[k])))), again: timeGame });
    },
  });
}

// --- scrivi la parola ---
function spellGame() {
  const items = pickItems(gamePool(), 10); let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) {
      const perfect = ok === items.length; if (perfect) { P.stats.perfect++; addXP(20); confetti(); } checkBadges();
      return resultScreen({ emo: perfect ? '💯' : '⌨️', title: perfect ? t('Perfetto!') : t('Finito!'), score: `${ok}/${items.length}`, sub: `+${ok * 8 + (perfect ? 20 : 0)} XP`, mistakes: wrong, again: spellGame });
    }
    const w = items[i]; let checked = false; SAY.length = 0;
    const mask = letterMask(w.en);
    html(`<div class="play">${playHead('⌨️ ' + t('Scrivi la parola'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${t('Scrivi in persiano')}</div><div class="qprompt">${M(mean(w))}</div><div class="mask" dir="ltr">${esc(mask)}</div>
      <input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}">
      <div class="feedback" id="fb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')} <kbd style="color:#ccc;border-color:#555;background:transparent">Enter</kbd></button></div></div></div>`);
    const inp = $('#si'); inp.focus();
    const check = () => {
      if (checked) { i++; return draw(); }
      const a = norm(ty(inp.value, w.en)), b = norm(w.en); if (!a) return;
      checked = true; const d = lev(a, b);
      if (a === b || (d === 1 && b.length > 4)) {
        ok++; inp.classList.add('ok'); $('#fb').className = 'feedback ok';
        $('#fb').innerHTML = a === b ? '✓ ' + t('Giusto!') : '✓ ' + t('Quasi perfetto! Si scrive {w}', { w: E(w.en) });
        addXP(8); markGood(w.key); sfx('ok');
      } else {
        inp.classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('La risposta era {w}', { w: E(w.en) });
        wrong.push(pair(M(mean(w)), E(w.en))); markWeak(w.key); sfx('ko');
      }
      speak(w.en); inp.readOnly = true; $('#go').textContent = t('Avanti');
    };
    $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') check(); };
  };
  draw();
}

// --- riordina la frase ---
function orderGame(cat) {
  const pool = (cat ? PHRASES.filter(p => p.cat === cat) : phrasePool()).filter(p => p.en.split(' ').length >= 3 && p.en.split(' ').length <= 9);
  const back = cat ? `phrasecat','${cat}` : 'games';
  const items = pickItems(pool, Math.min(8, pool.length)); let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) {
      checkBadges();
      return resultScreen({ emo: ok === items.length ? '💯' : '🔀', title: t('Frasi completate!'), score: `${ok}/${items.length}`, sub: `+${ok * 8} XP`, mistakes: wrong, again: () => orderGame(cat), back });
    }
    const p = items[i]; const tokens = p.en.split(' '); let order = shuffle(tokens.map((x, k) => k)); if (order.every((x, k) => x === k)) order = order.reverse(); const placed = []; let checked = false;
    html(`<div class="play">${playHead('🔀 ' + t('Riordina la frase'), i + 1, items.length, back)}
      <div class="card qcard"><div class="qsub">${t('Traduci in persiano')}</div><div class="qprompt sentence">${M(mean(p))}</div>
      <div class="slots" id="sl" dir="rtl" lang="fa"></div><div class="chips" id="ch" dir="rtl" lang="fa">${order.map(k => `<button class="chip" data-k="${k}">${TK(tokens[k])}</button>`).join('')}</div>
      <div class="feedback" id="fb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" disabled>${t('Controlla')}</button></div></div></div>`);
    const render = () => {
      $('#sl').innerHTML = placed.map((k, idx) => `<button class="chip" data-idx="${idx}">${TK(tokens[k])}</button>`).join('');
      $$('#ch .chip').forEach(c => c.classList.toggle('used', placed.includes(+c.dataset.k)));
      $$('#sl .chip').forEach(c => c.onclick = () => { if (checked) return; placed.splice(+c.dataset.idx, 1); render(); });
      $('#go').disabled = placed.length !== tokens.length && !checked;
    };
    $$('#ch .chip').forEach(c => c.onclick = () => { if (checked || placed.includes(+c.dataset.k)) return; placed.push(+c.dataset.k); render(); });
    const check = () => {
      if (checked) { i++; return draw(); }
      if (placed.length !== tokens.length) return;
      checked = true; const right = placed.map(k => tokens[k]).join(' ') === p.en;
      if (right) { ok++; $('#sl').classList.add('ok'); $('#fb').className = 'feedback ok'; $('#fb').textContent = '✓ ' + t('Perfetto!'); addXP(8); markGood(p.key); sfx('ok'); }
      else { $('#sl').classList.add('ko'); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Era: {w}', { w: E(p.en) }); wrong.push(pair(M(mean(p)), E(p.en))); markWeak(p.key); sfx('ko'); }
      speak(p.en); $('#go').textContent = t('Avanti'); $('#go').disabled = false;
    };
    $('#go').onclick = check;
    document.onkeydown = e => { if (e.key === 'Enter' && !$('#go').disabled) check(); if (e.key === 'Backspace' && !checked && placed.length) { placed.pop(); render(); } };
    render();
  };
  draw();
}

// ================= strumenti comuni dei nuovi giochi =================
const numWords = s => s, expandEn = s => s; // phonWord (confronto a orecchio) sta in lingua.js
const phonSent = s => expandEn(numWords(norm(s))).split(' ').filter(Boolean).map(phonWord).join(' ');
// voto della pronuncia: il migliore tra il confronto lettera per lettera e quello "a orecchio"
const speakScore = (heard, target) => {
  const p = phonSent(heard), q = phonSent(target);
  return Math.max(simScore(heard, target), q ? 1 - lev(p, q) / Math.max(p.length, q.length, 1) : 0);
};
// per i dialoghi: le parole chiave vanno bene anche se il riconoscimento le ha scritte "con l'accento"
const keysOkSpoken = (text, keys) => { const s = ' ' + phonSent(text) + ' '; return keys.every(g => g.some(k => { const p = phonSent(k); return p && s.includes(' ' + p); })); };
const simScore = (a, b) => { const x = expandEn(numWords(norm(ty(a, b)))), y = expandEn(numWords(norm(b))); return 1 - lev(x, y) / Math.max(x.length, y.length, 1); };

const optsHtml = (opts, ltr) => { // se solo alcune risposte hanno la pronuncia si nasconde a tutte: altrimenti si capirebbe quella giusta
  const tr = opts.every(o => !isFa(o) || trOf(o));
  return `<div class="opts">${opts.map((o, j) => `<button class="opt" data-j="${j}"><kbd>${j + 1}</kbd> <span>${tr || !isFa(o) ? TX(o) : MIX(o)}</span></button>`).join('')}</div>`; };
function endGame({ ok, n, icon, again, wrong, xpPer }) {
  const perfect = ok === n; if (perfect) { P.stats.perfect++; addXP(20); confetti(); sfx('win'); }
  checkBadges();
  resultScreen({ emo: perfect ? '💯' : ok >= n * .7 ? '🎉' : icon, title: perfect ? t('Perfetto!') : ok >= n * .7 ? t('Ottimo lavoro!') : t('Continua così!'),
    score: `${ok}/${n}`, sub: `+${ok * xpPer + (perfect ? 20 : 0)} XP`, mistakes: wrong, again });
}
// pulsante Avanti + Invio
function nextBtn(fn) { const b = $('#go'); b.hidden = false; b.disabled = false; b.textContent = t('Avanti'); b.onclick = fn; b.focus(); document.onkeydown = e => { if (e.key === 'Enter') fn(); }; }

// ================= traduci frasi =================
function transGame() {
  const items = pickItems(phrasePool(), 8); let i = 0, ok = 0; const wrong = [];
  const modes = ['toNative', 'toEn', 'writeEn', 'orderNative'];
  const draw = () => {
    if (i >= items.length) return endGame({ ok, n: items.length, icon: '🔁', again: transGame, wrong, xpPer: 8 });
    const p = items[i], m = mean(p); SAY.length = 0; let done = false;
    let mode = modes[i % 4]; const toks = m.split(' ');
    if (mode === 'orderNative' && (toks.length < 3 || toks.length > 10)) mode = 'toNative';
    const sub = { toNative: t('Traduci nella tua lingua'), toEn: t('Traduci in persiano'), writeEn: t('Scrivi la traduzione in persiano'), orderNative: t('Riordina la traduzione') }[mode];
    const enPrompt = mode === 'toNative' || mode === 'orderNative';
    const opts = mode === 'toNative' ? shuffle([m, ...distract(p, 'm')]) : mode === 'toEn' ? shuffle([p.en, ...distract(p, 'en')]) : null;
    const order = shuffle(toks.map((x, k) => k)); const placed = [];
    html(`<div class="play">${playHead('🔁 ' + t('Traduci'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${sub}</div><div class="qprompt sentence">${enPrompt ? E(p.en) + ' ' + sayBtn(p.en) : M(m)}</div>
      ${mode === 'writeEn' ? `<input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}">` : ''}
      ${mode === 'orderNative' ? `<div class="slots" id="sl" dir="auto"></div><div class="chips" id="ch" dir="auto">${order.map(k => `<button class="chip" data-k="${k}">${isFa(toks[k]) ? TK(toks[k]) : esc(toks[k])}</button>`).join('')}</div>` : ''}
      <div class="feedback" id="fb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" ${opts ? 'hidden' : ''}>${t('Controlla')}</button></div></div>
      ${opts ? optsHtml(opts, mode === 'toEn') : ''}</div>`);
    if (enPrompt) speak(p.en);
    const result = (right, near) => {
      done = true;
      if (right) { ok++; addXP(8); markGood(p.key); sfx('ok'); $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + (near ? t('Quasi perfetto! Si scrive {w}', { w: E(p.en) }) : t('Giusto!')); }
      else { markWeak(p.key); sfx('ko'); wrong.push(pair(E(p.en), M(m))); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('La risposta era {w}', { w: enPrompt ? M(m) : E(p.en) }); }
      if (!enPrompt) speak(p.en);
      nextBtn(() => { i++; draw(); });
    };
    if (opts) {
      const ans = mode === 'toNative' ? m : p.en;
      const pick = j => { if (done) return; const b = $$('.opt'); const right = opts[j] === ans; b[j].classList.add(right ? 'right' : 'wrong'); if (!right) b[opts.indexOf(ans)].classList.add('right'); result(right); };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= opts.length) pick(n - 1); };
    } else if (mode === 'writeEn') {
      const inp = $('#si'); inp.focus();
      const check = () => { if (done || !inp.value.trim()) return; const s = simScore(inp.value, p.en); inp.readOnly = true; inp.classList.add(s >= .85 ? 'ok' : 'ko'); result(s >= .85, s < 1); };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter' && !done) { e.stopPropagation(); check(); } };
    } else {
      const render = () => {
        $('#sl').innerHTML = placed.map((k, idx) => `<button class="chip" data-idx="${idx}">${isFa(toks[k]) ? TK(toks[k]) : esc(toks[k])}</button>`).join('');
        $$('#ch .chip').forEach(c => c.classList.toggle('used', placed.includes(+c.dataset.k)));
        $$('#sl .chip').forEach(c => c.onclick = () => { if (done) return; placed.splice(+c.dataset.idx, 1); render(); });
        $('#go').disabled = placed.length !== toks.length;
      };
      $$('#ch .chip').forEach(c => c.onclick = () => { if (done || placed.includes(+c.dataset.k)) return; placed.push(+c.dataset.k); render(); });
      $('#go').onclick = () => { if (done || placed.length !== toks.length) return; const right = placed.map(k => toks[k]).join(' ') === m; $('#sl').classList.add(right ? 'ok' : 'ko'); result(right); };
      render();
    }
  };
  draw();
}

// ================= ascolto =================
function listenGame() {
  if (!window.speechSynthesis) return resultScreen({ emo: '🔇', title: t('Audio non disponibile'), score: '', sub: t('Su questo PC non trovo la sintesi vocale.'), again: () => go('games') });
  const items = shuffle([...pickItems(gamePool(), 6), ...pickItems(phrasePool(), 4)]); let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) return endGame({ ok, n: items.length, icon: '🎧', again: listenGame, wrong, xpPer: 7 });
    const it = items[i]; const typing = it.type === 'w' && i % 2 === 1; let done = false; SAY.length = 0;
    const opts = typing ? null : shuffle([mean(it), ...distract(it, 'm')]);
    html(`<div class="play">${playHead('🎧 ' + t('Ascolto'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${typing ? t('Scrivi la parola che senti') : t('Cosa hai sentito? Scegli il significato')}</div>
      <div class="row" style="justify-content:center;gap:12px;margin:8px 0"><button class="bigsay" id="pl" title="${t('Ascolta')}">🔊</button><button class="btn ghost" id="slow">🐢 ${t('Più lento')}</button></div>
      ${typing ? `<input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}">` : ''}
      <div class="feedback" id="fb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" ${typing ? '' : 'hidden'}>${t('Controlla')}</button></div></div>
      ${opts ? optsHtml(opts) : ''}</div>`);
    const play = rate => sayNow(it.en, rate);
    $('#pl').onclick = () => play(.92); $('#slow').onclick = () => play(.6); later(() => play(.92), 250);
    const result = right => {
      done = true; $('#fb').className = 'feedback ' + (right ? 'ok' : 'ko');
      $('#fb').innerHTML = (right ? '✓ ' : '✗ ') + E(it.en) + ' = ' + M(mean(it));
      if (right) { ok++; addXP(7); markGood(it.key); sfx('ok'); } else { markWeak(it.key); sfx('ko'); wrong.push(pair(E(it.en), M(mean(it)))); }
      nextBtn(() => { i++; draw(); });
    };
    if (typing) {
      const inp = $('#si'); inp.focus();
      const check = () => { if (done || !inp.value.trim()) return; const a = norm(ty(inp.value, it.en)), b = norm(it.en); const right = a === b || (lev(a, b) === 1 && b.length > 4); inp.readOnly = true; inp.classList.add(right ? 'ok' : 'ko'); result(right); };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter' && !done) { e.stopPropagation(); check(); } };
    } else {
      const pick = j => { if (done) return; const b = $$('.opt'); const right = opts[j] === mean(it); b[j].classList.add(right ? 'right' : 'wrong'); if (!right) b[opts.indexOf(mean(it))].classList.add('right'); result(right); };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= opts.length) pick(n - 1); };
    }
  };
  draw();
}
// parla anche se la pronuncia automatica è spenta (serve per l'ascolto)
function sayNow(s, rate = 1) {
  if (!window.speechSynthesis) return;
  utter(s, rate);
}

// ================= pronuncia =================
const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
// avvio comune del microfono per tutti gli esercizi in cui parli:
// zittisce la voce dell'app (altrimenti il microfono sente lei), chiude un ascolto rimasto aperto,
// si ferma da solo dopo 10 secondi e dice qualcosa anche quando non ha capito niente
var LAST_REC = null;
function micStart(rec) {
  hush();
  if (LAST_REC && LAST_REC !== rec) try { LAST_REC.abort(); } catch { }
  LAST_REC = CUR_REC = rec;
  const msg = () => $('#st') || $('#fb');
  let got = false, failed = false;
  const onres = rec.onresult, onerr = rec.onerror, onend = rec.onend;
  const stopT = setTimeout(() => { try { rec.stop(); } catch { } }, 10000);
  rec.onresult = e => { got = true; onres && onres(e); };
  rec.onerror = e => {
    failed = true; onerr && onerr(e); const m = msg(); if (!m) return;
    if (e.error === 'audio-capture') m.textContent = t('Non trovo il microfono: controlla che sia collegato e acceso.');
    else if (e.error === 'not-allowed' || e.error === 'service-not-allowed') m.textContent = IS_IOS && IS_STANDALONE() ? t("Sull'iPhone il riconoscimento vocale a volte non va nell'app installata: prova ad aprirla da Safari.") : t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.");
    else if (e.error === 'language-not-supported') m.textContent = t('Questo browser non riconosce il persiano parlato. Prova con Chrome o Edge.');
  };
  rec.onend = () => {
    clearTimeout(stopT); onend && onend(); if (LAST_REC === rec) LAST_REC = null;
    const m = msg(); if (!got && !failed && m && m.textContent === t('Ti ascolto…')) m.textContent = t('Non ho sentito niente, riprova.');
  };
  // un attimo di attesa: la voce dell'app deve zittirsi prima che il microfono si apra
  setTimeout(() => { try { rec.start(); } catch { const b = $('#mic'); if (b) b.classList.remove('on'); } }, 150);
}
var CUR_REC = null;
function speakGame() {
  if (!SR) return resultScreen({ emo: '🎤', title: t('Riconoscimento vocale non disponibile'), score: '', sub: t("Serve Microsoft Edge aggiornato per usare il microfono."), again: () => go('games') });
  const items = shuffle([...pickItems(gamePool().filter(x => !x.let), 4), ...pickItems(phrasePool(), 4)]); let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) return endGame({ ok, n: items.length, icon: '🎤', again: speakGame, wrong, xpPer: 10 });
    const it = items[i]; let tries = 0, done = false; SAY.length = 0;
    html(`<div class="play">${playHead('🎤 ' + t('Pronuncia'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${t('Leggi ad alta voce')}</div><div class="qprompt sentence">${E(it.en)} ${sayBtn(it.en)}</div><div class="muted" dir="auto">${esc(mean(it))}</div>
      <button class="mic" id="mic" title="${t('Parla')}">🎤</button><div class="muted" id="st">${t('Premi il microfono e parla')}</div>
      <div class="feedback" id="fb"></div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="skip">${t('Salta')}</button><button class="btn primary" id="go" hidden>${t('Avanti')}</button></div></div></div>`);
    const finish = good => {
      done = true; $('#skip').hidden = true;
      if (good) { ok++; addXP(10); markGood(it.key); sfx('ok'); } else { markWeak(it.key); wrong.push(pair(M(mean(it)), E(it.en))); }
      nextBtn(() => { i++; draw(); });
    };
    $('#skip').onclick = () => { if (CUR_REC) try { CUR_REC.abort(); } catch { } $('#fb').className = 'feedback'; $('#fb').innerHTML = E(it.en); sayNow(it.en); finish(false); };
    $('#mic').onclick = () => {
      if (done) return;
      let rec; try { rec = new SR(); } catch { return $('#st').textContent = t('Qualcosa non ha funzionato, riprova.'); }
      CUR_REC = rec; rec.lang = recLang(); rec.interimResults = false; rec.maxAlternatives = 4;
      $('#mic').classList.add('on'); $('#st').textContent = t('Ti ascolto…');
      rec.onresult = e => {
        const alts = [...e.results[0]].map(a => a.transcript);
        const best = alts.map(a => ({ a, s: speakScore(a, it.en) })).sort((x, y) => y.s - x.s)[0];
        tries++;
        const heard = `${t('Ho capito:')} ${E(best.a)}`;
        if (best.s >= .8) { $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + (best.s >= .97 ? t('Perfetto!') : t('Si capisce bene!')) + ' ' + heard; $('#st').textContent = ''; finish(true); }
        else if (tries >= 3) { $('#fb').className = 'feedback ko'; $('#fb').innerHTML = heard + '<br>' + t('Ascolta e ripeti la prossima volta.'); sayNow(it.en); $('#st').textContent = ''; finish(false); }
        else { $('#fb').className = 'feedback ko'; $('#fb').innerHTML = (best.s >= .55 ? t('Quasi!') : t('Non ancora.')) + ' ' + heard; $('#st').textContent = t('Riprova ({n} tentativi rimasti)', { n: 3 - tries }); sfx('ko'); }
      };
      rec.onerror = e => {
        if (!$('#mic')) return; $('#mic').classList.remove('on');
        $('#st').textContent = e.error === 'not-allowed' || e.error === 'service-not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.")
          : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'no-speech' ? t('Non ho sentito niente, riprova.')
          : e.error === 'aborted' ? '' : t('Qualcosa non ha funzionato, riprova.');
      };
      rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
      micStart(rec);
    };
  };
  draw();
}

// ================= impiccato =================
function hangGame() {
  const items = pickItems(gamePool().filter(w => !w.let && /^[ضصثقفغعهخحجچشسیبلاتنمکگظطزژرذدپوآ]{3,9}$/.test(w.en)), 5); let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) return endGame({ ok, n: items.length, icon: '🪢', again: hangGame, wrong, xpPer: 12 });
    const w = items[i], word = w.en.toLowerCase(); const got = new Set(), miss = new Set(); const lives = 6; let over = false; SAY.length = 0;
    html(`<div class="play">${playHead('🪢 ' + t('Impiccato'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${t('Indovina la parola persiana')}</div><div class="qprompt">${M(mean(w))}</div>
      <div class="hearts" id="hl"></div><div class="hangword" id="hw" dir="ltr"></div><div class="feedback" id="fb"></div>
      <div class="keys" dir="ltr">${'ضصثقفغعهخحجچشسیبلاتنمکگظطزژرذدپوآ'.split('').map(c => `<button class="key" data-c="${c}">${c}</button>`).join('')}</div>
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" hidden>${t('Avanti')}</button></div></div></div>`);
    const render = () => {
      $('#hw').textContent = word.split('').map(c => got.has(c) || over ? c : '_').join(' ');
      $('#hl').textContent = '❤️'.repeat(lives - miss.size) + '🤍'.repeat(miss.size);
      $$('.key').forEach(k => { const c = k.dataset.c; k.disabled = got.has(c) || miss.has(c) || over; k.classList.toggle('hit', got.has(c)); k.classList.toggle('miss', miss.has(c)); });
    };
    const guess = c => {
      if (over || got.has(c) || miss.has(c)) return;
      if (word.includes(c)) { got.add(c); sfx('tap'); } else { miss.add(c); sfx('ko'); }
      const won = [...word].every(x => got.has(x));
      if (won || miss.size >= lives) {
        over = true; sayNow(w.en);
        if (won) { ok++; addXP(10 + (lives - miss.size)); markGood(w.key); sfx('win'); $('#fb').className = 'feedback ok'; $('#fb').textContent = '✓ ' + t('Indovinata!'); }
        else { markWeak(w.key); wrong.push(pair(M(mean(w)), E(w.en))); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('La risposta era {w}', { w: E(w.en) }); }
        render(); return nextBtn(() => { i++; draw(); });
      }
      render();
    };
    $$('.key').forEach(k => k.onclick = () => guess(k.dataset.c));
    document.onkeydown = e => { if ('ضصثقفغعهخحجچشسیبلاتنمکگظطزژرذدپوآ'.includes(e.key)) guess(e.key); };
    render();
  };
  draw();
}

// ================= anagrammi a tempo =================
function anagramGame() {
  const pool = gamePool().filter(w => !w.let && /^[ضصثقفغعهخحجچشسیبلاتنمکگظطزژرذدپوآ]{3,8}$/.test(w.en));
  let score = 0, left = 60, over = false, cur = null, solved = 0; const missed = [];
  html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('games')">${BACK()} ${t('Esci')}</button><b>🔤 ${t('Anagrammi')}</b><span></span></div>
    <div class="ta-top"><span>${t('Punti')}: <span id="sc">0</span></span><span></span><span id="tl">60</span></div>
    <div class="ta-bar"><div id="tb" style="width:100%"></div></div>
    <div class="card qcard"><div class="qsub">${t('Rimetti in ordine le lettere')}</div><div class="qprompt" id="am"></div>
      <div class="anagram" id="al" dir="ltr"></div>
      <input class="spell-in" id="ai" dir="auto" data-fa autocomplete="off" spellcheck="false" placeholder="${t('in persiano o come si pronuncia…')}">
      <div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="sk">⏭️ ${t('Salta')}</button></div></div></div>`);
  const next = () => {
    cur = rand(pool); const wd = cur.en.toLowerCase(); let sc = wd;
    for (let k = 0; k < 20 && sc === wd; k++) sc = shuffle([...wd]).join('');
    $('#am').innerHTML = M(mean(cur)); $('#al').innerHTML = [...sc].map(c => `<span>${c}</span>`).join(''); $('#ai').value = ''; $('#ai').focus();
  };
  $('#ai').oninput = () => { if (!over && norm(ty($('#ai').value, cur.en)) === norm(cur.en)) { score += cur.en.length; solved++; $('#sc').textContent = score; markGood(cur.key); sfx('ok'); next(); } };
  $('#sk').onclick = () => { if (over) return; missed.push(cur); markWeak(cur.key); sfx('ko'); next(); };
  next();
  timers.push(setInterval(() => {
    left -= .1; $('#tl').textContent = Math.ceil(Math.max(0, left)); $('#tb').style.width = Math.max(0, left / 60 * 100) + '%';
    if (left <= 0 && !over) {
      over = true; clearTimers(); const rec = score > 0 && score > (P.best.anagram || 0); if (rec) { P.best.anagram = score; confetti(); sfx('win'); }
      addXP(Math.min(80, score * 2)); checkBadges();
      resultScreen({ emo: rec ? '🏅' : '🔤', title: rec ? t('Nuovo record!') : t('Tempo scaduto!'), score: t('{n} punti', { n: score }), sub: `${t('{n} parole', { n: solved })} · ${t('Record')}: ${P.best.anagram || score}`,
        mistakes: missed.map(w => pair(M(mean(w)), E(w.en))), again: anagramGame });
    }
  }, 100));
}

// ================= trova l'intruso =================
function oddGame() {
  const themed = PHRASE_CATS.filter(c => !['daily', 'idioms', 'advanced'].includes(c.id));
  const mine = themed.filter(c => c.lv <= gameLv() + 1);
  const qs = [];
  for (let k = 0; k < 8; k++) {
    const c = rand(mine), o = rand(themed.filter(x => x.id !== c.id));
    const three = shuffle(PHRASES.filter(p => p.cat === c.id)).slice(0, 3), odd = rand(PHRASES.filter(p => p.cat === o.id));
    qs.push({ sub: t("Quale frase non c'entra con le altre?"), prompt: `<span class="muted">${t('Tre frasi sono della stessa situazione.')}</span>`, options: shuffle([...three.map(p => p.en), odd.en]),
      answer: odd.en, answerEn: odd.en, en: true, sayAfter: odd.en, reveal: `${c.icon} ${t(c.name)} ≠ ${o.icon} ${t(o.name)}` });
  }
  runQuiz({ title: '🕵️ ' + t("Trova l'intruso"), qs, xpPer: 5, again: oddGame });
}

// ================= storie =================
VIEWS.stories = () => {
  html(`<div class="playhead"><button class="btn ghost" onclick="go('games')">${BACK()} ${t('Giochi')}</button><span></span></div>
    <h1>📖 ${t('Storie')}</h1><p class="muted" style="margin-bottom:16px">${t('Dialoghi di vita reale: scegli la risposta giusta per andare avanti.')}</p>
    <div class="grid3">${STORIES.map(s => { const L = LEVELS[s.lv]; const b = P.best['story_' + s.id];
      return `<div class="card tile" onclick="playStory('${s.id}')"><div class="spread"><span class="ic">${s.icon}</span><span class="tag" style="background:${L.color}22;color:${L.color}">${L.code}</span></div>
        <h2>${t(s.title)}</h2><p class="muted">${t('{n} battute', { n: s.steps.length })}</p>${b != null ? `<div class="best">⭐ ${b}/${s.steps.length}</div>` : ''}</div>`; }).join('')}</div>`);
};
function playStory(id, onEnd) {
  clearTimers(); currentView = 'games'; topbar(); window.scrollTo(0, 0);
  const s = STORIES.find(x => x.id === id); let k = 0, first = 0; const log = [];
  const draw = () => {
    if (k >= s.steps.length) {
      const n = s.steps.length; const prev = P.best['story_' + s.id]; if (prev == null || first > prev) P.best['story_' + s.id] = first;
      if (onEnd) return onEnd(first, n);
      if (first === n) { P.stats.perfect++; confetti(); sfx('win'); }
      addXP(first * 6 + 5); checkBadges();
      return resultScreen({ emo: first === n ? '🏆' : '📖', title: first === n ? t('Perfetto!') : t('Storia completata!'), score: `${first}/${n}`, sub: t('Risposte giuste al primo colpo') + ` · +${first * 6 + 5} XP`, again: () => playStory(id), back: 'stories' });
    }
    const st = s.steps[k]; const opts = shuffle([st.ok, ...st.no]); let miss = false, done = false; SAY.length = 0;
    html(`<div class="play">${playHead(s.icon + ' ' + t(s.title), k + 1, s.steps.length, onEnd ? 'path' : 'stories')}
      <div class="chat" id="chat">${log.join('')}<div class="bubble npc"><div>${E(st.npc)} ${sayBtn(st.npc)}</div>
        <button class="trbtn" onclick="this.nextElementSibling.hidden=false;this.remove()">🌐 ${t('Traduci')}</button><div class="tr" hidden dir="auto">${esc(lang() === 'fa' ? st.fa : st.it)}</div></div></div>
      <div class="qsub" style="margin:12px 0 8px">${t('Cosa rispondi?')}</div>
      ${optsHtml(opts, true)}<div class="feedback" id="fb"></div></div>`);
    speak(st.npc);
    const pick = j => {
      const b = $$('.opt')[j]; if (done || b.disabled) return;
      if (opts[j] === st.ok) {
        done = true; b.classList.add('right'); sfx('ok'); if (!miss) first++;
        log.push(`<div class="bubble npc"><div>${E(st.npc)}</div></div><div class="bubble me">${E(st.ok)}</div>`);
        $$('.opt').forEach(x => x.disabled = true); speak(st.ok); later(() => { k++; draw(); }, 1400);
      } else { miss = true; b.classList.add('wrong'); b.disabled = true; sfx('ko'); $('#fb').className = 'feedback ko'; $('#fb').textContent = t('Non ha molto senso qui: riprova!'); }
    };
    $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
    document.onkeydown = e => { const n = +e.key; if (n >= 1 && n <= opts.length) pick(n - 1); };
    const c = $('#chat'); c.scrollTop = c.scrollHeight;
  };
  draw();
}

// ================= motore domande con spiegazione (grammatica, ripasso grammatica, esame) =================
// q: { sub, prompt, ltr, opts | ans, right, full, sayFull, say, autoSay, why, g, key, lenient, optsLtr, onRes }
function qRun({ qs, head, S, onDone }) {
  let k = 0;
  const draw = () => {
    if (k >= qs.length) return onDone();
    const q = qs[k]; let done = false; document.onkeydown = null; SAY.length = 0;
    const opts = q.opts ? shuffle(q.opts) : null;
    html(`<div class="play">${head(k + 1, qs.length)}
      <div class="card qcard"><div class="spread"><div class="qsub">${q.sub}</div>${q.g ? `<button class="btn ghost sm" id="rule">📗 ${t('Regola')}</button>` : ''}</div>
      <div class="qprompt ${q.ltr ? 'sentence' : ''}" >${q.prompt} ${q.say ? sayBtn(q.say) : ''}</div>
      ${q.ans ? `<input class="spell-in" id="si" dir="auto" data-fa autocomplete="off" spellcheck="false">
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button></div>` : ''}
      <div id="fb"></div></div>${opts ? optsHtml(opts, q.optsLtr !== false) : ''}</div>`);
    if (q.autoSay && q.say) speak(q.say);
    if (q.g) $('#rule').onclick = () => { const m = modal(`${gTheoryHtml(q.g)}<div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn primary" id="mx">${t('Ho capito')}</button></div>`); m.querySelector('#mx').onclick = () => m.remove(); };
    const full = q.full || E(q.right);
    const go2 = () => { k++; draw(); };
    const answer = ok => {
      done = true; S.n++;
      if (q.key) ok ? markGood(q.key) : markWeak(q.key);
      if (q.onRes) q.onRes(ok);
      if (ok) {
        S.ok++; addXP(4); sfx('ok');
        $('#fb').innerHTML = `<div class="gwhy ok"><b>✓ ${t('Giusto!')}</b>${q.why ? `<div dir="auto">${MIX(gTx(q.why))}</div>` : ''}</div>`;
        if (q.sayFull) speak(q.sayFull);
        later(go2, q.why ? 1800 : 900);
      } else {
        sfx('ko'); S.wrong.push(`<span>${full}</span>${q.why ? `<div class="muted" dir="auto">💡 ${MIX(gTx(q.why))}</div>` : ''}`);
        $('#fb').innerHTML = `<div class="gwhy ko">${q.why ? `<b>💡 ${t('Perché?')}</b><div dir="auto">${MIX(gTx(q.why))}</div>` : ''}<div style="margin-top:8px">✓ ${full} ${q.sayFull ? sayBtn(q.sayFull) : ''}</div>
          <button class="btn primary" id="gnext" style="margin-top:12px">${t('Ho capito')} ▶</button></div>`;
        $('#gnext').onclick = go2; $('#gnext').focus();
        later(() => { document.onkeydown = e => { if (e.key === 'Enter') go2(); }; }, 300);
      }
    };
    if (opts) {
      const pick = j => { if (done) return; const b = $$('.opt'); const ok = opts[j] === q.right; b[j].classList.add(ok ? 'right' : 'wrong'); if (!ok) b[opts.indexOf(q.right)].classList.add('right'); answer(ok); };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { const n = +e.key; if (!done && n >= 1 && n <= opts.length) pick(n - 1); };
    } else {
      const inp = $('#si'); inp.focus();
      const check = () => {
        if (done) return; const a = norm(inp.value); if (!a) return;
        const ok = q.sent ? sameSentence(inp.value, q.right, q.tr) : q.ans.some(x => norm(x) === a || norm(ty(inp.value, x)) === norm(x) || (q.lenient && norm(x).length > 5 && lev(norm(x), a) <= 1));
        inp.readOnly = true; inp.classList.add(ok ? 'ok' : 'ko'); answer(ok);
      };
      $('#go').onclick = check; inp.onkeydown = e => { if (e.key === 'Enter') { e.stopPropagation(); check(); } };
    }
  };
  draw();
}
// una domanda di grammatica nel formato del motore
function gQ(q, g) {
  const right = q.opts ? q.opts[0] : q.ans[0];
  return { sub: '📗 ' + (q.opts ? t('Scegli la forma giusta') : t('Scrivi la forma giusta')), prompt: QF(q.q), ltr: true,
    opts: q.opts, ans: q.ans, right, full: QF(q.q, right), sayFull: /[a-zà-ù]{3}/i.test(q.q.replace(/\([^)]*\)/g, '')) ? (isFa(right) ? right : '') : q.q.replace('___', right), why: q.why, g, onRes: ok => { if (!ok) gramWeak(g.id); } };
}

// ================= ripasso della grammatica sbagliata =================
function gramWeak(id) { P.gram = P.gram || {}; const x = P.gram[id] || { box: 0, w: 0 }; x.box = 0; x.w++; x.due = Math.min(x.due || Infinity, Date.now()); P.gram[id] = x; }
const gramDue = () => Object.entries(P.gram || {}).filter(([id, x]) => x.due <= Date.now()).map(([id]) => GRAMMAR.find(g => g.id === id)).filter(Boolean);
function gramCard() {
  const d = gramDue(); if (!d.length) return '';
  return `<div class="card gramtip"><div class="spread"><div><h2>📗 ${t('Grammatica da ripassare')}</h2>
    <p class="muted">${t('Hai sbagliato queste regole: ripassale finché non le sai.')}</p>
    <div class="row" style="margin-top:6px">${d.slice(0, 6).map(g => `<span class="mile" dir="auto">${g.icon} ${esc(gTitle(g))}</span>`).join('')}</div></div>
    <button class="btn primary lg" onclick="gramReview()">▶️ ${t('Ripassa la grammatica')}</button></div></div>`;
}
function gramReview() {
  clearTimers(); currentView = 'home'; topbar(); window.scrollTo(0, 0);
  const topics = gramDue().slice(0, 3); if (!topics.length) return go('home');
  const res = {}; const S = { ok: 0, n: 0, wrong: [] };
  const qs = shuffle(topics.flatMap(g => shuffle(g.qs).slice(0, 3).map(q => Object.assign(gQ(q, g), { onRes: ok => { res[g.id] = (res[g.id] ?? true) && ok; } }))));
  html(`<div class="play"><div class="card"><h1>📗 ${t('Ripasso grammatica')}</h1><p class="muted">${t('Prima rileggi la regola, poi {n} domande.', { n: qs.length })}</p>
    ${topics.map(g => `<details class="gdet"><summary><b dir="auto">${g.icon} ${esc(gTitle(g))}</b></summary>${gTheoryHtml(g)}</details>`).join('')}
    <div class="row" style="justify-content:center;margin-top:16px"><button class="btn primary lg" id="go">▶️ ${t('Inizia')}</button><button class="btn ghost" onclick="go('home')">${t('Non ora')}</button></div></div></div>`);
  $('#go').onclick = () => qRun({ qs, S, head: (k, n) => playHead('📗 ' + t('Ripasso grammatica'), k, n, 'home'), onDone: () => {
    const lines = topics.map(g => {
      const x = P.gram[g.id]; if (!x) return '';
      if (res[g.id]) { x.box++; if (x.box >= 4) { delete P.gram[g.id]; return `✅ <span dir="auto">${esc(gTitle(g))}</span>: ${t('imparata!')}`; } x.due = sod() + INTERVALS[x.box] * DAY; return `✅ <span dir="auto">${esc(gTitle(g))}</span>: ${INTERVALS[x.box] === 1 ? t('torna domani') : t('torna tra {n} giorni', { n: INTERVALS[x.box] })}`; }
      x.box = 0; x.due = sod() + DAY; return `🔁 <span dir="auto">${esc(gTitle(g))}</span>: ${t('torna domani')}`;
    });
    P.stats.games++; save(); quietSync();
    html(`<div class="play"><div class="card result"><div class="emo">${S.ok === S.n ? '🌟' : '📗'}</div><h1>${S.ok === S.n ? t('Perfetto!') : t('Ripasso finito!')}</h1><div class="score">${S.ok}/${S.n}</div>
      <div style="text-align:start;margin:12px auto;max-width:460px">${lines.map(l => `<div style="margin:6px 0">${l}</div>`).join('')}</div>
      ${S.wrong.length ? `<div class="mistakes"><b>${t('Le risposte da ricordare')}:</b>${S.wrong.map(m => `<div>${m}</div>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:20px">${gramDue().length ? `<button class="btn primary" onclick="gramReview()">▶️ ${t('Continua il ripasso')}</button>` : ''}<button class="btn" onclick="go('home')">${t('Torna alla Home')}</button></div></div></div>`);
  } });
}

// ================= promemoria backup =================
function backupTip() {
  const last = Math.max(P.lastBackup || 0, P.backupSnooze || 0, P.created || 0), days = Math.floor((Date.now() - last) / DAY);
  if (days < 14 || !P.xp) return '';
  return `<div class="card tip"><div class="spread"><div>💾 <b>${P.lastBackup ? t('Non salvi un backup da {n} giorni.', { n: Math.floor((Date.now() - P.lastBackup) / DAY) }) : t('Non hai ancora salvato un backup dei tuoi progressi.')}</b>
    <div class="muted">${t('Se cambi PC o si cancellano i dati, con il backup recuperi tutto.')}</div></div>
    <div class="row"><button class="btn primary" onclick="exportBackup();go('home')">💾 ${t('Salva backup')}</button><button class="btn ghost" onclick="P.backupSnooze=Date.now();save();go('home')">${t('Più tardi')}</button></div></div></div>`;
}

// ================= verbi irregolari =================

VIEWS.verbs = () => {
  const lv = P.level;
  html(`<div class="playhead"><button class="btn ghost" onclick="go('games')">${BACK()} ${t('Giochi')}</button><span></span></div>
    <div class="spread"><div><h1>🏋️ ${t('Verbi')}</h1><p class="muted">${t('Ti alleni sui verbi del tuo livello e di quelli precedenti: {n} verbi.', { n: IRREGULAR.filter(v => v.lv <= lv).length })}</p></div>
    <button class="btn primary lg" onclick="verbsGame()">▶️ ${t('Allenati')}</button></div>
    ${LEVELS.map((L, i) => { const vs = IRREGULAR.filter(v => v.lv === i); if (!vs.length) return '';
      return `<div class="card"><h2 style="color:${L.color}">${i > lv ? '🔒 ' : ''}${L.code} · ${lvName(i)}</h2><table class="gtable vtable"><thead><tr><th>${t('Base')}</th><th>${t('Radice del presente')}</th><th>${t('Io, al presente')}</th><th>${t('Significato')}</th></tr></thead><tbody>
        ${vs.map(v => `<tr><td><b>${E(v.base)}</b></td><td>${EX(v.past)}</td><td>${E(v.pp)}</td><td dir="auto">${esc(v.it)} ${sayBtn(`${v.base}, ${v.past}, ${v.pp}`)}</td></tr>`).join('')}</tbody></table></div>`; }).join('')}`);
};
function verbsGame() {
  clearTimers(); currentView = 'games'; topbar(); window.scrollTo(0, 0);
  const pool = IRREGULAR.filter(v => v.lv <= gameLv()); P.vw = P.vw || {};
  const items = DUEL_PLAY ? shuffle(pool).slice(0, 8) : (() => { const weak = shuffle(pool.filter(v => P.vw[v.base] > 0)).sort((a, b) => P.vw[b.base] - P.vw[a.base]).slice(0, 3); return shuffle([...weak, ...shuffle(pool.filter(v => !weak.includes(v))).slice(0, 8 - weak.length)]); })();
  let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= items.length) { save(); return endGame({ ok, n: items.length, icon: '🏋️', again: verbsGame, wrong, xpPer: 6 }); }
    const v = items[i]; let done = false; SAY.length = 0; document.onkeydown = null;
    const all = `${v.base}, ${v.past}, ${v.pp}`;
    html(`<div class="play">${playHead('🏋️ ' + t('Verbi'), i + 1, items.length)}
      <div class="card qcard"><div class="qsub">${t('Scrivi la radice del presente e la forma «io»')}</div>
      <div class="qprompt">${E(v.base)} ${sayBtn(v.base)}</div><div class="muted" dir="auto">${esc(v.it)}</div>
      <div class="vgrid" dir="ltr"><label>${t('Radice del presente')}<input class="spell-in" id="v1" dir="auto" data-fa autocomplete="off" spellcheck="false"></label><label>${t('Io, al presente')}<input class="spell-in" id="v2" dir="auto" autocomplete="off" spellcheck="false"></label></div>
      <div class="feedback" id="fb"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go">${t('Controlla')}</button></div></div></div>`);
    $('#v1').focus();
    const check = () => {
      if (done) { i++; return draw(); }
      const a = norm(ty($('#v1').value, v.past)), b = norm(ty($('#v2').value, v.pp)); if (!a || !b) { (a ? $('#v2') : $('#v1')).focus(); return; }
      done = true; const ga = a === norm(v.past), gb = b === norm(v.pp);
      $('#v1').classList.add(ga ? 'ok' : 'ko'); $('#v2').classList.add(gb ? 'ok' : 'ko'); $('#v1').readOnly = $('#v2').readOnly = true;
      if (ga && gb) { ok++; addXP(6); sfx('ok'); if (P.vw[v.base]) P.vw[v.base]--; $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + t('Perfetto!') + ' ' + E(`${v.base} – ${v.past} – ${v.pp}`); }
      else { sfx('ko'); P.vw[v.base] = (P.vw[v.base] || 0) + 1; wrong.push(E(`${v.base} – ${v.past} – ${v.pp}`)); $('#fb').className = 'feedback ko'; $('#fb').innerHTML = '✗ ' + t('Le forme giuste:') + ' <b>' + E(`${v.base} – ${v.past} – ${v.pp}`) + '</b>'; }
      speak(all); $('#go').textContent = t('Avanti');
    };
    $('#go').onclick = check;
    $('#v1').onkeydown = e => { if (e.key === 'Enter') { if (done) check(); else $('#v2').focus(); } };
    $('#v2').onkeydown = e => { if (e.key === 'Enter') check(); };
  };
  draw();
}

// ================= errori tipici (italiani o iraniani, secondo la lingua del profilo) =================
function errorsGame() {
  clearTimers(); currentView = 'games'; topbar(); window.scrollTo(0, 0);
  const src = PITFALLS.it.map(l => { const [ok, ko, why] = l.split('|'); return { ok, ko, why }; });
  const S = { ok: 0, n: 0, wrong: [] };
  const qs = shuffle(src).slice(0, 10).map(x => ({ sub: '🚧 ' + t('Quale frase è giusta?'), prompt: '🤔', opts: [x.ok, x.ko], right: x.ok, full: `<b class="gok">${E(x.ok)}</b> <s class="muted">${E(x.ko)}</s>`, sayFull: x.ok, why: { it: x.why, fa: x.why } }));
  qRun({ qs, S, head: (k, n) => playHead('🚧 ' + t('Errori tipici'), k, n), onDone: () => {
    const n = S.n, perfect = S.ok === n; if (perfect) { P.stats.perfect++; addXP(20); confetti(); sfx('win'); } checkBadges();
    resultScreen({ emo: perfect ? '💯' : S.ok >= n * .7 ? '🎉' : '🚧', title: perfect ? t('Perfetto!') : S.ok >= n * .7 ? t('Ottimo lavoro!') : t('Continua così!'), score: `${S.ok}/${n}`, sub: `+${S.ok * 4 + (perfect ? 20 : 0)} XP`, mistakes: S.wrong, again: errorsGame });
  } });
}

// ================= coppie di suoni =================
function soundsGame() {
  clearTimers(); currentView = 'games'; topbar(); window.scrollTo(0, 0);
  const canHear = !!(window.speechSynthesis && EN_VOICE), canSpeak = !!SR;
  if (!canHear && !canSpeak) return resultScreen({ emo: '👂', title: t('Serve la voce persiana o il microfono'), score: '', sub: t("Serve Microsoft Edge aggiornato per usare il microfono."), again: () => go('games') });
  const rounds = shuffle(MINPAIRS).slice(0, 10).map((p, k) => ({ ...p, target: Math.random() < .5 ? p.a : p.b, mode: !canHear ? 'speak' : canSpeak && k % 3 === 2 ? 'speak' : 'listen' }));
  let i = 0, ok = 0; const wrong = [];
  const draw = () => {
    if (i >= rounds.length) return endGame({ ok, n: rounds.length, icon: '👂', again: soundsGame, wrong, xpPer: 5 });
    const r = rounds[i]; let done = false, tries = 0; SAY.length = 0; document.onkeydown = null;
    const tip = `<div class="gwhy ok" style="background:none"><div dir="auto">💡 ${MIX(gTx(SOUND_TIPS[r.s]))}</div><div dir="ltr" style="margin-top:6px">${E(r.a)} ${sayBtn(r.a)} · ${E(r.b)} ${sayBtn(r.b)}</div></div>`;
    const finish = good => {
      done = true; if (good) { ok++; addXP(5); sfx('ok'); } else { sfx('ko'); wrong.push(`${E(r.a)} / ${E(r.b)}`); }
      $('#tip').innerHTML = tip; nextBtn(() => { i++; draw(); });
    };
    if (r.mode === 'listen') {
      html(`<div class="play">${playHead('👂 ' + t('Coppie di suoni'), i + 1, rounds.length)}
        <div class="card qcard"><div class="qsub">🎧 ${t('Quale parola senti?')}</div><button class="btn lg" id="rep">🔊 ${t('Ascolta di nuovo')}</button>
        <div class="feedback" id="fb"></div><div id="tip"></div><div class="row" style="justify-content:center;margin-top:10px"><button class="btn primary" id="go" hidden></button></div></div>
        ${optsHtml([r.a, r.b], true)}</div>`);
      const say = () => utter(r.target, .85); say(); $('#rep').onclick = say;
      const pick = j => { if (done) return; const w = [r.a, r.b][j], good = w === r.target; const b = $$('.opt'); b[j].classList.add(good ? 'right' : 'wrong'); if (!good) b[1 - j].classList.add('right');
        $('#fb').className = 'feedback ' + (good ? 'ok' : 'ko'); $('#fb').innerHTML = (good ? '✓ ' : '✗ ') + t('Era: {w}', { w: E(r.target) }); finish(good); };
      $$('.opt').forEach(b => b.onclick = () => pick(+b.dataset.j));
      document.onkeydown = e => { if (!done && (e.key === '1' || e.key === '2')) pick(+e.key - 1); };
    } else {
      const other = r.target === r.a ? r.b : r.a;
      html(`<div class="play">${playHead('👂 ' + t('Coppie di suoni'), i + 1, rounds.length)}
        <div class="card qcard"><div class="qsub">🎤 ${t('Pronuncia questa parola (non l\'altra!)')}</div>
        <div class="qprompt">${E(r.target)} ${sayBtn(r.target)} <span class="muted" style="font-size:1rem">≠ ${E(other)}</span></div>
        <button class="mic" id="mic" title="${t('Parla')}">🎤</button><div class="muted" id="st">${t('Premi il microfono e parla')}</div>
        <div class="feedback" id="fb"></div><div id="tip"></div>
        <div class="row" style="justify-content:center;margin-top:10px"><button class="btn ghost" id="skip">${t('Salta')}</button><button class="btn primary" id="go" hidden></button></div></div></div>`);
      $('#skip').onclick = () => { if (CUR_REC) try { CUR_REC.abort(); } catch { } $('#skip').hidden = true; finish(false); };
      $('#mic').onclick = () => {
        if (done) return; let rec; try { rec = new SR(); } catch { return; }
        CUR_REC = rec; rec.lang = recLang(); rec.maxAlternatives = 5; $('#mic').classList.add('on'); $('#st').textContent = t('Ti ascolto…');
        rec.onresult = e => {
          const alts = [...e.results[0]].map(a => norm(a.transcript)); const top = alts[0] || ''; tries++;
          const has = (s, w) => (' ' + s + ' ').includes(' ' + norm(w) + ' ');
          const good = has(top, r.target) || (alts.some(a => has(a, r.target)) && !has(top, other));
          $('#fb').className = 'feedback ' + (good ? 'ok' : 'ko'); $('#fb').innerHTML = (good ? '✓ ' + t('Perfetto!') : has(top, other) ? t('Ho sentito «{w}»: è l\'altra parola!', { w: esc(other) }) : t('Non ancora.')) + ' ' + t('Ho capito:') + ' ' + E(top);
          if (good || tries >= 3) { $('#skip').hidden = true; $('#st').textContent = ''; finish(good); } else $('#st').textContent = t('Riprova ({n} tentativi rimasti)', { n: 3 - tries });
        };
        rec.onerror = e => { if (!$('#mic')) return; $('#mic').classList.remove('on'); $('#st').textContent = e.error === 'not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.") : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'aborted' ? '' : t('Non ho sentito niente, riprova.'); };
        rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
        micStart(rec);
      };
    }
  };
  draw();
}

// ================= dialoghi: rispondi tu =================
function keysOk(text, keys) {
  const s = ' ' + norm(text) + ' ';
  return keys.every(g => g.some(a => a === '-ing' ? /\b\w{2,}ing\b/.test(s) : s.includes(' ' + norm(a))));
}
VIEWS.talk = () => {
  html(`<div class="playhead"><button class="btn ghost" onclick="go('games')">${BACK()} ${t('Giochi')}</button><span></span></div>
    <h1>🗣️ ${t('Dialoghi')}</h1><p class="muted" style="margin-bottom:16px">${t('Ti dico cosa dire e tu rispondi in persiano, scrivendo o con il microfono. Non serve la frase perfetta: conta che si capisca.')}</p>
    <div class="grid3">${DIALOGS.map(s => { const L = LEVELS[s.lv]; const b = P.best['talk_' + s.id];
      return `<div class="card tile" onclick="playDialog('${s.id}')"><div class="spread"><span class="ic">${s.icon}</span><span class="tag" style="background:${L.color}22;color:${L.color}">${L.code}</span></div>
        <h2 dir="auto">${esc(lang() === 'fa' ? s.fa : s.it)}</h2><p class="muted">${t('{n} battute', { n: s.steps.length })}</p>${b != null ? `<div class="best">⭐ ${b}/${s.steps.length}</div>` : ''}</div>`; }).join('')}</div>`);
};
function playDialog(id, onEnd) {
  clearTimers(); currentView = 'games'; topbar(); window.scrollTo(0, 0);
  const s = DIALOGS.find(x => x.id === id); let k = 0, ok = 0; const log = [], wrong = [];
  const title = s.icon + ' ' + (lang() === 'fa' ? s.fa : s.it);
  const draw = () => {
    if (k >= s.steps.length) {
      const n = s.steps.length; if (!DUEL_PLAY) { const prev = P.best['talk_' + s.id]; if (prev == null || ok > prev) P.best['talk_' + s.id] = ok; }
      if (onEnd) return onEnd(ok, n);
      if (ok === n) { P.stats.perfect++; confetti(); sfx('win'); }
      addXP(ok * 8 + 5); checkBadges();
      return resultScreen({ emo: ok === n ? '🏆' : '🗣️', title: ok === n ? t('Perfetto!') : t('Dialogo completato!'), score: `${ok}/${n}`, sub: `+${ok * 8 + 5} XP`, mistakes: wrong, again: () => playDialog(id), back: 'talk' });
    }
    const st = s.steps[k]; let tries = 0, helped = false, done = false; SAY.length = 0; document.onkeydown = null;
    html(`<div class="play">${playHead(title, k + 1, s.steps.length, onEnd ? 'path' : 'talk')}
      <div class="chat" id="chat">${log.join('')}<div class="bubble npc"><div>${E(st.npc)} ${sayBtn(st.npc)}</div></div></div>
      <div class="card qcard" style="margin-top:12px"><div class="qsub">🎯 ${t('Cosa devi dire')}</div><div dir="auto" style="font-size:1.1rem;margin:6px 0 12px"><b>${MIX(gTx(st.task))}</b></div>
        <div class="row" style="flex-wrap:nowrap"><input class="txt" id="ti" dir="auto" data-fa autocomplete="off" spellcheck="false" style="flex:1;min-width:0" placeholder="${t('Scrivi in persiano…')}">
        ${SR ? `<button class="mic sm" id="mic" title="${t('Parla')}">🎤</button>` : ''}<button class="btn primary" id="go">${t('Invia')}</button></div>
        <div class="feedback" id="fb"></div>
        <div class="row" style="justify-content:center;margin-top:8px"><button class="btn ghost sm" id="help">💡 ${t('Aiuto')}</button><button class="btn primary" id="nx" hidden>${t('Avanti')}</button></div></div></div>`);
    speak(st.npc); const c = $('#chat'); c.scrollTop = c.scrollHeight; $('#ti').focus();
    const end = good => {
      done = true; if (good) { ok++; sfx('ok'); } else wrong.push(`<span dir="auto">${MIX(gTx(st.task))}</span> → ${E(st.model)}`);
      log.push(`<div class="bubble npc"><div>${E(st.npc)}</div></div><div class="bubble me">${E($('#ti').value || st.model)}</div>`);
      $('#ti').readOnly = true; $('#go').hidden = true; $('#help').hidden = true; if ($('#mic')) $('#mic').hidden = true;
      nextBtnId('nx', () => { k++; draw(); });
    };
    let spoken = '';
    const submit = () => {
      if (done) return; const v = $('#ti').value.trim(); if (!v) return;
      tries++;
      if (keysOk(v, st.keys) || (v === spoken.trim() && keysOkSpoken(v, st.keys))) { $('#fb').className = 'feedback ok'; $('#fb').innerHTML = '✓ ' + t('Si capisce benissimo!') + `<div class="muted" style="margin-top:4px">${t('Un modo naturale per dirlo:')} ${E(st.model)} ${sayBtn(st.model)}</div>`; end(!helped); }
      else if (tries >= 2) { $('#fb').className = 'feedback ko'; $('#fb').innerHTML = t('Non proprio. Si poteva dire così:') + ` <b>${E(st.model)}</b> ${sayBtn(st.model)}`; speak(st.model); sfx('ko'); end(false); }
      else { $('#fb').className = 'feedback ko'; $('#fb').innerHTML = t('Manca qualcosa di importante: rileggi il compito e riprova.'); sfx('ko'); }
    };
    $('#go').onclick = submit; $('#ti').onkeydown = e => { if (e.key === 'Enter') submit(); };
    $('#help').onclick = () => { helped = true; $('#fb').className = 'feedback'; $('#fb').innerHTML = `💡 ${E(st.model)} ${sayBtn(st.model)}`; speak(st.model); $('#ti').focus(); };
    if ($('#mic')) $('#mic').onclick = () => {
      if (done) return; let rec; try { rec = new SR(); } catch { return; }
      CUR_REC = rec; rec.lang = recLang(); rec.maxAlternatives = 3; $('#mic').classList.add('on'); $('#fb').className = 'feedback'; $('#fb').textContent = t('Ti ascolto…');
      rec.onresult = e => { const alts = [...e.results[0]].map(a => a.transcript); $('#ti').value = spoken = alts.find(a => keysOk(a, st.keys)) || alts.find(a => keysOkSpoken(a, st.keys)) || alts[0]; $('#fb').textContent = ''; submit(); };
      rec.onerror = e => { if (!$('#mic')) return; $('#mic').classList.remove('on'); $('#fb').textContent = e.error === 'not-allowed' ? t("Il microfono è bloccato: consenti l'accesso al microfono e riprova.") : e.error === 'network' ? t('Il riconoscimento vocale ha bisogno di internet.') : e.error === 'aborted' ? '' : t('Non ho sentito niente, riprova.'); };
      rec.onend = () => { const b = $('#mic'); if (b) b.classList.remove('on'); };
      micStart(rec);
    };
  };
  draw();
}
function nextBtnId(id, fn) { const b = $('#' + id); b.hidden = false; b.focus(); b.onclick = fn; later(() => { document.onkeydown = e => { if (e.key === 'Enter') fn(); }; }, 300); }

// ================= esame di fine livello e attestato =================
const EXAM_PASS = 0.8;
const examOk = lv => !!(P.exams || {})[lv];
const examOpen = lv => lv <= P.level && lessonsDone(lv) === LESSONS[lv].length;
function examQs(lv) {
  const canHear = !!(window.speechSynthesis && EN_VOICE);
  const gq = shuffle(GRAMMAR.filter(g => g.lv === lv).flatMap(g => g.qs.map(q => Object.assign(gQ(q, g), { g: null })))).slice(0, 6);
  const ws = shuffle(WORDS.filter(w => w.lv === lv)), ps = shuffle(PHRASES.filter(p => p.lv === lv));
  const mcm = (x, sub, listen) => ({ sub, prompt: listen ? '🎧' : E(x.en), say: x.en, autoSay: listen, opts: [mean(x), ...distract(x, 'm')], right: mean(x), full: pair(E(x.en), M(mean(x))), optsLtr: false, key: x.key });
  const vocab = ws.slice(0, 4).map(x => mcm(x, t('Cosa significa?'), false));
  const write = ws.slice(4, 7).map(x => ({ sub: '✍️ ' + t('Scrivi in persiano'), prompt: M(mean(x)), ans: [x.en], lenient: true, right: x.en, full: E(x.en), sayFull: x.en, key: x.key }));
  const listen = (canHear ? ps : ws.slice(7)).slice(0, 3).map(x => mcm(x, canHear ? '🎧 ' + t('Ascolta e scegli il significato') : t('Cosa significa?'), canHear));
  const tbR = shuffle(TEST_BANK.filter(q => q.lv === lv && q.skill === 'reading')), tbL = canHear ? shuffle(TEST_BANK.filter(q => q.lv === lv && q.skill === 'listen')) : [];
  const tb = [...tbR.slice(0, canHear ? 1 : 2), ...tbL.slice(0, 1)].map(q => ({
    sub: q.skill === 'reading' ? '📖 ' + t('Leggi e rispondi') : '🎧 ' + t('Ascolta e rispondi'), prompt: (q.text ? `<div class="reading" style="text-align:start;font-size:1rem">${E(q.text)}</div>` : '') + `<div>${E(q.q)}</div>`,
    say: q.say, autoSay: !!q.say, opts: q.opts, right: q.opts[0], full: E(q.opts[0]), why: q.why }));
  return [...gq, ...vocab, ...write, ...listen, ...tb];
}
function examIntro(lv) {
  clearTimers(); currentView = 'home'; topbar(); window.scrollTo(0, 0);
  const n = examQs(lv).length, L = LEVELS[lv];
  html(`<div class="play"><div class="card result"><div class="emo">🎓</div><h1>${t('Esame di livello {l}', { l: L.code })}</h1>
    <p>${t('{n} domande miste: grammatica, parole, scrittura, ascolto e lettura.', { n })}</p>
    <p class="muted">${t('Per superarlo serve almeno l\'80% di risposte giuste. Se lo superi ricevi l\'attestato e sblocchi il livello successivo; se no, puoi riprovare quando vuoi.')}</p>
    <div class="row" style="justify-content:center;margin-top:18px"><button class="btn primary lg" onclick="startExam(${lv})">▶️ ${t('Inizia l\'esame')}</button><button class="btn ghost" onclick="openLevel(${lv})">${t('Non ora')}</button></div></div></div>`);
}
function startExam(lv) {
  clearTimers(); currentView = 'home'; topbar(); window.scrollTo(0, 0);
  const S = { ok: 0, n: 0, wrong: [] }; const L = LEVELS[lv];
  qRun({ qs: examQs(lv), S, head: (k, n) => playHead('🎓 ' + t('Esame di livello {l}', { l: L.code }), k, n, 'path'), onDone: () => {
    const pct = S.n ? S.ok / S.n : 0, passed = pct >= EXAM_PASS; const before = P.level;
    P.exams = P.exams || {};
    if (passed) { const prev = P.exams[lv]; if (!prev || Math.round(pct * 100) > prev.pct) P.exams[lv] = { pct: Math.round(pct * 100), date: Date.now() }; addXP(50); confetti(); sfx('win'); } else sfx('ko');
    P.stats.games++; checkUnlock(); checkBadges(); save(); quietSync();
    const up = P.level > before;
    html(`<div class="play"><div class="card result"><div class="emo">${passed ? '🎓' : '💪'}</div>
      <h1>${passed ? t('Esame superato!') : t('Non ancora: serve almeno l\'80%')}</h1><div class="score">${S.ok}/${S.n} · ${Math.round(pct * 100)}%</div>
      ${up ? `<p>${t('Hai sbloccato il livello {l}!', { l: LEVELS[P.level].code + ' – ' + lvName(P.level) })}</p>` : ''}
      ${!passed ? `<p class="muted">${t('Ripassa le risposte qui sotto, rifai qualche lezione e riprova.')}</p>` : ''}
      ${S.wrong.length ? `<div class="mistakes"><b>${t('Le risposte da ricordare')}:</b>${S.wrong.map(m => `<div>${m}</div>`).join('')}</div>` : ''}
      <div class="row" style="justify-content:center;margin-top:20px">
        ${passed ? `<button class="btn primary" onclick="go('cert',${lv})">📜 ${t('Vedi l\'attestato')}</button>` : `<button class="btn primary" onclick="examIntro(${lv})">🔁 ${t('Riprova l\'esame')}</button>`}
        ${up ? `<button class="btn" onclick="openLevel(${P.level})">🗺️ ${t('Vai al livello {l}', { l: LEVELS[P.level].code })}</button>` : `<button class="btn ghost" onclick="openLevel(${lv})">${t('Torna al percorso')}</button>`}</div></div></div>`);
    if (passed) askSupport(t('Complimenti per il livello {l}!', { l: L.code }));
  } });
}
function examTile(lv) {
  const L = LEVELS[lv], e = (P.exams || {})[lv], open = examOpen(lv), done = lessonsDone(lv), n = LESSONS[lv].length;
  return `<div class="card examcard" style="--c:${L.color}"><div class="spread"><div><h2>🎓 ${t('Esame di livello {l}', { l: L.code })}</h2>
    <p class="muted">${e ? t('Superato con il {p}% il {d}', { p: e.pct, d: fmtDate(e.date) }) : open ? t('Hai finito tutte le lezioni: sei pronto per l\'esame!') : t('Si apre quando completi tutte le lezioni ({a}/{b}).', { a: done, b: n })}</p></div>
    <div class="row">${e ? `<button class="btn primary" onclick="go('cert',${lv})">📜 ${t('Attestato')}</button>` : ''}
    ${open ? `<button class="btn ${e ? '' : 'primary lg'}" onclick="examIntro(${lv})">${e ? '🔁 ' + t('Rifai l\'esame') : '▶️ ' + t('Fai l\'esame')}</button>` : `<button class="btn" disabled>🔒 ${t('Bloccato')}</button>`}</div></div></div>`;
}
VIEWS.cert = (lv, partner) => {
  const d = partner ? partnerData() : P; const e = (d?.exams || {})[lv]; if (!e) return go(partner ? 'partner' : 'path');
  const L = LEVELS[lv];
  html(`<div class="playhead noprint"><button class="btn ghost" onclick="go('${partner ? 'partner' : 'path'}')">${BACK()} ${t('Indietro')}</button><button class="btn primary" onclick="window.print()">🖨️ ${t('Stampa')}</button></div>
    <div class="cert" style="--c:${L.color}"><div class="cert-in">
      <div class="cert-top"><img class="logo" src="icon-logo-192.png" alt=""> <span dir="ltr">Persian Together</span></div>
      <h1>${t('Attestato')}</h1><p>${t('Si certifica che')}</p>
      <div class="cert-name" dir="auto">${d.avatar} ${esc(d.name)}</div>
      <p>${t('ha superato l\'esame di persiano di livello')}</p>
      <div class="cert-lv">${L.code} · ${lvName(lv)}</div>
      <p>${t('con il {p}% di risposte giuste', { p: e.pct })}</p>
      <div class="cert-foot"><span>📅 ${fmtDate(e.date)}</span><span class="cert-seal">🏅</span></div>
    </div></div>`);
};
function certsRow(d, partner) {
  const ex = d?.exams || {}; const ks = Object.keys(ex).map(Number).sort((a, b) => a - b);
  return ks.length ? `<div class="row" style="margin-top:8px">${ks.map(lv => `<button class="btn" style="border-color:${LEVELS[lv].color}" onclick="go('cert',${lv}${partner ? ',1' : ''})">📜 ${LEVELS[lv].code} · ${ex[lv].pct}%</button>`).join('')}</div>`
    : `<p class="muted">${partner ? t('Non ha ancora superato nessun esame di livello.') : t('Supera l\'esame alla fine di un livello per ricevere l\'attestato.')}</p>`;
}

// ================= statistiche =================
let LAST_ACT = Date.now();
['click', 'keydown'].forEach(ev => document.addEventListener(ev, () => { LAST_ACT = Date.now(); }, true));
setInterval(() => { // conta il tempo di studio: 15 secondi alla volta, solo se stai usando l'app
  if (!P || document.hidden || Date.now() - LAST_ACT > 60000 || currentView === 'profiles') return;
  P.time = P.time || {}; const d = today(); P.time[d] = (P.time[d] || 0) + 15; if (P.time[d] % 60 === 0) save();
}, 15000);
const fmtMin = m => m < 60 ? t('{n} min', { n: m }) : t('{h} h {m} min', { h: Math.floor(m / 60), m: m % 60 });
function lastDays(n) { const ks = []; for (let i = n - 1; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); ks.push(dstr(x)); } return ks; }
function barChart(map, color, unit) {
  const ks = lastDays(14); const max = Math.max(1, ...ks.map(k => map[k] || 0));
  const W = 700, gw = W / 14;
  return `<svg viewBox="0 0 ${W} 170" style="width:100%;height:auto" dir="ltr"><line x1="0" y1="140" x2="${W}" y2="140" stroke="var(--line)"/>${ks.map((k, i) => {
    const v = map[k] || 0, h = v / max * 120;
    return `<rect x="${i * gw + gw * .2}" y="${140 - h}" width="${gw * .6}" height="${h}" rx="4" fill="${color}"><title>${v} ${unit}</title></rect>
      ${v ? `<text x="${i * gw + gw / 2}" y="${134 - h}" text-anchor="middle" font-size="11" fill="var(--muted)">${v}</text>` : ''}
      <text x="${i * gw + gw / 2}" y="160" text-anchor="middle" font-size="11" fill="var(--muted)">${+k.slice(8)}</text>`; }).join('')}</svg>`;
}
const tile = (big, small) => `<div class="newstile"><b>${big}</b><span>${small}</span></div>`;
function hardList(p) { return Object.entries(p.cards || {}).filter(([k, c]) => c.w > 0 && c.box < 3).sort((a, b) => b[1].w - a[1].w).slice(0, 10).map(([k, c]) => ({ k, w: c.w })); }
VIEWS.stats = () => VIEWS.profile(); // ora è tutto nel Profilo
function reviewHard() { const q = reviewList().slice(0, SESSION).map(([k]) => ({ item: ITEM[k] })); if (!q.length) return; q.hard = true; flashSession(q, t(mineList().length ? 'Parole da ripassare' : 'Parole difficili'), currentView === 'home' ? 'home' : 'profile'); }

// ================= tema scuro =================
function applyTheme() {
  // il vetro è lo stile dell'app: si sceglie solo chiaro o scuro
  const dark = (P?.theme || localStorage.getItem('pt_theme')) === 'dark';
  document.documentElement.classList.toggle('dark', dark);
  document.documentElement.classList.add('glass');
}
function pickAvatar() {
  const m = modal(`<h2>🎭 ${t('Scegli il tuo avatar')}</h2><div class="avatars" style="margin-top:12px">${AVATARS.map(a => `<button data-a="${a}" class="${a === P.avatar ? 'sel' : ''}">${a}</button>`).join('')}</div>
    <div class="row" style="justify-content:flex-end;margin-top:14px"><button class="btn ghost" id="ax">${t('Annulla')}</button></div>`);
  m.querySelectorAll('.avatars button').forEach(b => b.onclick = () => { P.avatar = b.dataset.a; save(); m.remove(); stay(); toast(t('Avatar cambiato')); });
  m.querySelector('#ax').onclick = () => m.remove();
}
function setTheme(v) { P.theme = v; localStorage.setItem('pt_theme', v); save(); stay(); }
window.matchMedia?.('(prefers-color-scheme: dark)').addEventListener?.('change', applyTheme);

// ================= finestre, messaggi e obiettivi di coppia =================
// Finestre sopra la pagina: si scorrono se sono lunghe, hanno sempre la ✕ in alto
// e si chiudono anche con il tasto/gesto "indietro" del telefono.
function modal(inner) {
  const bg = document.createElement('div'); bg.className = 'modal-bg';
  bg.innerHTML = `<div class="modal card"><button class="mclose" aria-label="${t('Chiudi')}">✕</button>${inner}</div>`; candify(bg);
  bg.onclick = e => { if (e.target === bg) bg.remove(); };
  bg.querySelector('.mclose').onclick = () => bg.remove();
  // un passo nella cronologia: "indietro" chiude la finestra invece di uscire dall'app
  if (!history.state || !history.state.modal) history.pushState({ modal: 1 }, '');
  document.body.appendChild(bg); return bg;
}
window.addEventListener('popstate', () => { const open = [...document.querySelectorAll('.modal-bg')].pop(); if (open) open.remove(); });
function msgModal(after, btnLabel) {
  const d = partnerData(); const who = d ? esc(d.name) : t('il tuo partner');
  const m = modal(`<h2>💌 ${t('Un messaggio per {n}', { n: who })}</h2><p class="muted">${t('Scrivi una frase in persiano: la leggerà quando riceve i tuoi progressi. È un ottimo esercizio!')}</p>
    <textarea class="txt" id="msg" dir="auto" data-fa rows="3" maxlength="300" placeholder="e.g. Good luck with your exam today! ❤️">${esc(P.msg?.text || '')}</textarea>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" id="mx">${t('Annulla')}</button><button class="btn primary" id="me">${btnLabel}</button></div>`);
  m.querySelector('#mx').onclick = () => m.remove();
  m.querySelector('#me').onclick = () => {
    const txt = m.querySelector('#msg').value.trim();
    if (txt !== (P.msg?.text || '')) { P.msg = txt ? { text: txt, at: Date.now() } : null; if (txt) { P.stats.msgs = (P.stats.msgs || 0) + 1; checkBadges(); } }
    save(); m.remove(); after();
  };
  m.querySelector('#msg').focus();
}
function exportProgress() { msgModal(doExport, '📤 ' + t('Esporta')); }
function doExport() { P.lastExport = Date.now(); save(); download(`PersianTogether-${safeName(P.name)}.json`, snapshot()); toast('📤 ' + (IS_PHONE ? t('Scegli WhatsApp (o un\'altra app) per mandare il file al partner') : t('File salvato nella cartella Download: mandalo al partner'))); }
function writeMsg() { msgModal(() => { quietSync(); toast('💌 ' + t('Messaggio salvato: arriverà con i tuoi progressi')); go('couple'); }, '💾 ' + t('Salva')); }
function msgCard(d) {
  const his = d?.msg, mine = P.msg;
  return `<div class="card"><div class="spread"><h2>💌 ${t('Messaggi')}</h2><button class="btn" onclick="writeMsg()">✍️ ${mine ? t('Cambia il tuo messaggio') : t('Scrivi un messaggio')}</button></div>
    ${his ? `<div class="bubble npc big"><div>${E(his.text)} ${sayBtn(his.text)}</div><div class="muted" style="font-size:.8rem">${d.avatar} ${esc(d.name)} · ${fmtDate(his.at)}</div></div>` : `<p class="muted">${t('{n} non ti ha ancora scritto.', { n: d ? esc(d.name) : t('il tuo partner') })}</p>`}
    ${mine ? `<div class="bubble me big"><div>${E(mine.text)}</div><div style="font-size:.8rem;opacity:.8">${t('Il tuo messaggio')} · ${fmtDate(mine.at)}</div></div>` : ''}</div>`;
}
function weekGoal() {
  const d = partnerData(); let g = P.wg || { target: 30, prize: '', at: 0 };
  if (d?.wg && d.wg.at > g.at) { g = d.wg; P.wg = g; save(); }
  return g;
}
const weekLearned = log => weekKeys().reduce((s, k) => s + ((log || {})[k] || 0), 0);
function weekGoalCard() {
  const d = partnerData(); const g = weekGoal(); const me = weekLearned(P.learnLog), him = d ? weekLearned(d.learnLog) : 0, tot = me + him;
  const pm = Math.min(100, me / g.target * 100), ph = Math.min(100 - pm, him / g.target * 100);
  const lead = !d ? '' : me === him ? t('Siete pari!') : me > him ? t('Per ora sei avanti tu!') : t('Per ora è avanti {n}!', { n: esc(d.name) });
  return `<div class="card"><div class="spread"><h2>🏁 ${t('Sfida della settimana')}</h2><button class="btn ghost sm" onclick="editWeekGoal()">✏️ ${t('Modifica')}</button></div>
    <p>${t('Insieme {n} parole nuove imparate entro domenica', { n: g.target })}</p>
    <div class="stackbar"><div style="width:${pm}%;background:#15803d"></div><div style="width:${ph}%;background:#dc2626"></div></div>
    <div class="legend"><span><i style="background:#15803d"></i><span dir="auto">${esc(P.name)}</span>: ${me}</span>${d ? `<span><i style="background:#dc2626"></i><span dir="auto">${esc(d.name)}</span>: ${him}</span>` : ''}<span><b>${tot}/${g.target}</b></span></div>
    <p class="muted" style="margin-top:8px">${tot >= g.target ? '🎉 ' + t('Obiettivo raggiunto! Bravi!') : t('Mancano {n} parole · giorni rimasti: {d}', { n: g.target - tot, d: 8 - weekKeys().length })} ${lead ? '· ' + lead : ''}</p>
    ${g.prize ? `<p>🎁 <b>${t('Chi ne impara di più vince')}:</b> <span dir="auto">${esc(g.prize)}</span></p>` : `<p class="muted">🎁 ${t('Aggiungi un premio per rendere la sfida più divertente!')}</p>`}</div>`;
}
function editWeekGoal() {
  const g = weekGoal(); let target = g.target;
  const m = modal(`<h2>🏁 ${t('Sfida della settimana')}</h2><p class="muted">${t('Quante parole nuove volete imparare insieme questa settimana? E cosa vince chi ne impara di più?')}</p>
    <div class="seg" id="wgt">${[20, 30, 50, 80, 120].map(v => `<button class="${v === g.target ? 'on' : ''}" data-v="${v}">${v}</button>`).join('')}</div>
    <input class="txt" id="wgp" dir="auto" maxlength="80" style="margin-top:12px;width:100%" placeholder="${t('es. chi perde cucina la cena')}" value="${esc(g.prize || '')}">
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" id="mx">${t('Annulla')}</button><button class="btn primary" id="ms">${t('Salva')}</button></div>`);
  m.querySelectorAll('#wgt button').forEach(b => b.onclick = () => { target = +b.dataset.v; m.querySelectorAll('#wgt button').forEach(x => x.classList.toggle('on', x === b)); });
  m.querySelector('#mx').onclick = () => m.remove();
  m.querySelector('#ms').onclick = () => { P.wg = { target, prize: m.querySelector('#wgp').value.trim(), at: Date.now() }; save(); quietSync(); m.remove(); toast(t('Salvato')); go('couple'); };
}
function hardCard(d) {
  const items = (d.hard || []).map(h => ({ ...h, x: ITEM[h.k] })).filter(h => h.x);
  if (!items.length) return '';
  return `<div class="card"><div class="spread"><h2>🆘 ${t('Le parole difficili per {n}', { n: esc(d.name) })}</h2><button class="btn primary" onclick="createDuel('quiz', ${esc(JSON.stringify(items.map(h => h.k)))})">⚔️ ${t('Sfida su queste parole')}</button></div>
    <p class="muted">${t('Sono le parole che sbaglia più spesso: ripassatele insieme, magari usandole quando parlate!')}</p>
    <div class="plist">${items.map(h => `<div class="prow">${sayBtn(h.x.en)}<div><div class="en">${E(h.x.en)}</div><div class="it" dir="auto">${esc(mean(h.x))}</div></div><span class="st"><span class="res l">✗ ${h.w}</span></span></div>`).join('')}</div></div>`;
}
const recent = o => { const lim = dstr(Date.now() - 60 * DAY); return Object.fromEntries(Object.entries(o || {}).filter(([k]) => k >= lim)); };

// ================= frasi =================
VIEWS.phrases = () => {
  const dueP = dueCount(PHRASES);
  html(`<div class="spread" style="margin-bottom:6px"><h1>💬 ${t('Frasi utili')}</h1>${dueP ? `<button class="btn primary" onclick="phraseReview()">🧠 ${t('Ripassa {n} frasi', { n: dueP })}</button>` : ''}</div>
    <p class="muted" style="margin-bottom:18px">${t('Le frasi più usate nella vita reale, divise per situazione. Il livello indica la difficoltà consigliata, ma sono tutte aperte.')}</p>
    <div class="grid3">${[...PHRASE_CATS].sort((a, b) => a.lv - b.lv).map(c => { // dal livello più facile al più difficile
      const ps = PHRASES.filter(p => p.cat === c.id); const st = ps.filter(p => P.cards[p.key]).length; const L = LEVELS[c.lv];
      return `<div class="card tile" onclick="go('phrasecat','${c.id}')"><div class="spread"><span class="ic">${c.icon}</span><span class="tag" style="background:${L.color}22;color:${L.color}">${L.code}</span></div>
        <h2>${t(c.name)}</h2><p class="muted">${t('{a} frasi · {b} studiate', { a: ps.length, b: st })}</p>
        <div class="pbar" style="--c:${L.color}"><div style="width:${st / ps.length * 100}%"></div></div></div>`;
    }).join('')}</div>`);
};
function phraseReview() { const q = buildQueue(PHRASES, []).slice(0, SESSION); if (!q.length) return toast(t('Nessuna frase da ripassare adesso')); flashSession(q, t('Ripasso frasi'), 'phrases'); }
VIEWS.phrasecat = id => {
  const c = PHRASE_CATS.find(x => x.id === id); const ps = PHRASES.filter(p => p.cat === id);
  const fresh = ps.filter(p => !P.cards[p.key]);
  html(`<div class="playhead"><button class="btn ghost" onclick="go('phrases')">${BACK()} ${t('Tutte le categorie')}</button><span></span></div>
    <div class="spread" style="margin-bottom:14px"><h1>${c.icon} ${t(c.name)}</h1>
    <div class="row"><button class="btn primary" id="study">📚 ${fresh.length ? t('Studia con le flashcard') : t('Ripassa tutte')}</button><button class="btn" onclick="orderGame('${id}')">🔀 ${t('Riordina le frasi')}</button></div></div>
    <div class="plist">${ps.map(p => { const cd = P.cards[p.key];
      return `<div class="prow">${sayBtn(p.en)}<div><div class="en">${E(p.en)}</div><div class="it" dir="auto">${esc(mean(p))}</div></div>
      <span class="st">${cd ? (cd.box >= 3 ? '✅' : '📖') : ''}</span></div>`; }).join('')}</div>`);
  $('#study').onclick = () => {
    const q = (fresh.length ? shuffle(fresh) : shuffle(ps)).slice(0, 10).map(item => ({ item, isNew: !P.cards[item.key] }));
    flashSession(q, t(c.name), 'phrases', () => phraseExercise(q.map(x => x.item), c));
  };
};
// esercizio sulle frasi appena viste con le flashcard: metà "cosa significa?", metà "come si dice in persiano?"
function phraseExercise(items, c) {
  const qs = shuffle(items).map((p, i) => i % 2
    ? { sub: t('Come si dice in persiano?'), prompt: M(mean(p)), options: shuffle([p.en, ...distract(p, 'en')]), answer: p.en, answerEn: p.en, key: p.key, sayAfter: p.en }
    : { sub: t('Cosa significa?'), prompt: E(p.en), say: p.en, options: shuffle([mean(p), ...distract(p, 'm')]), answer: mean(p), key: p.key });
  runQuiz({ title: `✏️ ${c.icon} ${t(c.name)}`, qs, xpPer: 5, back: 'phrases', again: () => phraseExercise(items, c) });
}

// ================= coppia =================
function partnerData() {
  if (!P.partner) return null;
  if (P.partner.local) { const p = store.load(P.partner.id); return p ? snapshot(p) : null; }
  return P.partner.snap;
}
function snapshot(p = P) {
  return {
    app: 'persian-together', kind: 'progress', v: 2, lvv: 2, id: p.id, name: p.name, avatar: p.avatar, lang: p.lang, xp: p.xp, level: p.level, days: p.days, learned: learnedOf(p),
    learnedW: learnedOf(p, 'w'), learnedP: learnedOf(p, 'p'), studying: Object.keys(p.cards || {}).length,
    per: LEVELS.map((L, i) => WORDS.filter(w => w.lv === i && (p.cards[w.key]?.box || 0) >= 3).length),
    badges: Object.keys(p.badges || {}), best: p.best || {}, stats: p.stats || {}, goal: p.goal,
    placement: p.placement ? { date: p.placement.date, level: p.placement.level, ok: p.placement.ok, total: p.placement.total, skills: p.placement.skills } : null,
    duels: p.duels || [], exams: p.exams || {}, msg: p.msg || null, sweet: p.sweet || null, wg: p.wg || null, learnLog: recent(p.learnLog), time: recent(p.time), hard: hardList(p), at: Date.now(),
  };
}
function mergeDuels(target, list) {
  target.duels = target.duels || [];
  (list || []).forEach(d => {
    if (target.resetAt && d.at < target.resetAt) return;
    const e = target.duels.find(x => x.id === d.id);
    if (!e) target.duels.push(JSON.parse(JSON.stringify(d)));
    else for (const [k, r] of Object.entries(d.res || {})) if (!e.res[k] || r.at > e.res[k].at) e.res[k] = r;
  });
  target.duels.sort((a, b) => b.at - a.at); target.duels = target.duels.slice(0, 60);
}
function syncLocalDuels() { // partner sullo stesso PC: le sfide passano direttamente
  if (!P.partner?.local) return;
  const pp = store.load(P.partner.id); if (!pp) return;
  mergeDuels(P, (pp.duels || []).filter(d => !d.to)); mergeDuels(pp, partnerDuels()); localStorage.setItem('pt_p_' + pp.id, JSON.stringify(pp));
}
// ================= la vostra pianta =================
const PLANT_STAGES = [[0, '🌰', 'Seme'], [1, '🌱', 'Germoglio'], [3, '🌿', 'Piantina'], [7, '🌷', 'Fiore'], [14, '🌳', 'Albero'], [30, '🍎', 'Albero con i frutti']];
function plantState(d) {
  const both = k => (P.days[k] || 0) > 0 && ((d?.days || {})[k] || 0) > 0;
  const first = Object.keys(P.days).filter(both).sort()[0];
  if (!first) return { g: 0, wilt: 0, started: false, days: 0 };
  const td = today(); const x = new Date(first + 'T12:00'); let g = 0, miss = 0, days = 0;
  while (dstr(x) < td) { if (both(dstr(x))) { g++; days++; miss = 0; } else { miss++; g = Math.max(0, g - 1); } x.setDate(x.getDate() + 1); }
  const watered = both(td); if (watered) { g++; days++; miss = 0; }
  return { g, wilt: Math.min(3, miss), watered, started: true, days };
}
const plantStage = g => { let i = 0; PLANT_STAGES.forEach((s, j) => { if (g >= s[0]) i = j; }); return i; };
function plantSvg(st, size = 170) {
  const i = plantStage(st.g), em = i === 5 ? '🌳' : PLANT_STAGES[i][1], fs = [34, 46, 60, 66, 92, 92][i], y = 108 - [0, 6, 10, 14, 24, 24][i];
  const fruits = i === 5 ? `<text x="52" y="62" font-size="18">🍎</text><text x="88" y="52" font-size="18">🍎</text><text x="74" y="80" font-size="18">🍎</text>` : '';
  return `<svg class="plant ${st.wilt ? 'wilt' + st.wilt : ''} ${st.watered ? 'happy' : ''}" width="${size}" height="${size}" viewBox="0 0 160 160">
    <ellipse cx="80" cy="150" rx="46" ry="6" fill="rgba(0,0,0,.08)"/>
    <g class="sprout"><text x="80" y="${y}" font-size="${fs}" text-anchor="middle">${em}</text>${fruits}</g>
    <path d="M42 110 h76 l-9 38 h-58 z" fill="#c8693d"/><rect x="36" y="102" width="88" height="14" rx="5" fill="#d97b4a"/>
    <ellipse cx="80" cy="104" rx="38" ry="4" fill="#6b4226"/>
    ${st.watered ? '<text class="drop" x="118" y="40" font-size="20">💧</text>' : ''}</svg>`;
}
function plantCard(d) {
  const st = plantState(d), i = plantStage(st.g), nx = PLANT_STAGES[i + 1];
  const meToday = (P.days[today()] || 0) > 0, himToday = (d.days[today()] || 0) > 0;
  const status = st.watered ? '💧 ' + t('Oggi l\'avete innaffiata tutti e due: è felice!')
    : !meToday && !himToday ? '⏳ ' + t('Oggi non l\'ha ancora innaffiata nessuno: studiate tutti e due!')
    : !meToday ? '⏳ ' + t('{n} ha già studiato: manchi tu per innaffiarla!', { n: esc(d.name) })
    : '⏳ ' + t('Tu hai già studiato: manca {n} per innaffiarla.', { n: esc(d.name) });
  const wilt = ['', t('È un po\' appassita: ieri non avete studiato tutti e due.'), t('È appassita: ha bisogno di voi!'), t('Ha tanta sete: studiate insieme per farla riprendere!')][st.wilt];
  return `<div class="card plant-card"><div class="plant-wrap">${plantSvg(st)}</div><div style="flex:1;min-width:220px">
    <h2>🌱 ${t('La vostra pianta')}: ${t(PLANT_STAGES[i][2])}</h2>
    ${st.started ? `<p class="muted">${t('Cresce ogni giorno in cui studiate tutti e due. Se uno dei due salta un giorno, appassisce un po\'.')}</p>` : `<p>${t('Studiate tutti e due nello stesso giorno per piantare il seme!')}</p>`}
    ${wilt ? `<p class="wilt-msg">🥀 ${wilt}</p>` : ''}<p style="margin-top:8px">${status}</p>
    ${nx ? `<div style="margin-top:10px"><div class="spread"><span class="muted">${t('Prossima fase')}: ${nx[1]} ${t(nx[2])}</span><span class="muted">${(nx[0] - st.g === 1 ? t('ancora 1 giorno insieme') : t('ancora {n} giorni insieme', { n: nx[0] - st.g }))}</span></div>
      <div class="pbar" style="--c:#16a34a"><div style="width:${Math.round((st.g - PLANT_STAGES[i][0]) / (nx[0] - PLANT_STAGES[i][0]) * 100)}%"></div></div></div>`
      : `<p style="margin-top:8px">🎉 ${t('La vostra pianta è cresciuta del tutto: ora dà i frutti! Continuate così per mantenerla.')}</p>`}
    <p class="muted" style="margin-top:6px">${t('{n} giorni studiati insieme', { n: st.days })}</p></div></div>`;
}

// ================= frase dolce del giorno =================
function sweetOfDay() { let h = 11; for (const c of today()) h = (h * 33 + c.charCodeAt(0)) >>> 0; return SWEET[h % SWEET.length]; }
const sweetTr = en => { const s = SWEET.find(x => x.en === en); return s ? (lang() === 'fa' ? s.fa : s.it) : ''; };
function sweetCard(d) {
  const s = sweetOfDay(), sent = P.sweet && P.sweet.en === s.en && dstr(P.sweet.at) === today(), got = d?.sweet;
  return `<div class="card sweet"><h2>💌 ${t('Frase dolce del giorno')}</h2>
    <div class="sweet-en">${E(s.en)} ${sayBtn(s.en)}</div><div class="muted" dir="auto">${esc(lang() === 'fa' ? s.fa : s.it)}</div>
    <div class="row" style="margin-top:12px">${sent ? `<span class="mile done">✓ ${t('Mandata a {n}', { n: esc(d.name) })}</span>` : `<button class="btn primary" onclick="sendSweet()">💌 ${t('Mandala a {n}', { n: esc(d.name) })}</button>`}</div>
    ${got ? `<div class="bubble npc big" style="margin-top:14px"><div class="muted" style="font-size:.8rem">${d.avatar} ${t('{n} ti ha mandato', { n: esc(d.name) })} · ${fmtDate(got.at)}</div>
      <div style="font-size:1.1rem">💕 ${E(got.en)} ${sayBtn(got.en)}</div><div class="muted" dir="auto">${esc(sweetTr(got.en))}</div></div>` : ''}</div>`;
}
function sendSweet() {
  const d = partnerData(); P.sweet = { en: sweetOfDay().en, at: Date.now() }; save(); quietSync(); sfx('ok');
  toast('💌 ' + (P.partner?.local || P.partner?.folder ? t('Frase mandata!') : t('Frase salvata: arriverà a {n} con il prossimo file che le mandi', { n: d ? d.name : '' })));
  go('couple');
}

function coupleStreak() { const d = partnerData(); if (!d) return 0; return streakOf(k => (P.days[k] || 0) > 0 && (d.days[k] || 0) > 0); }
function coupleWeekXP() { const d = partnerData(); return weekKeys().reduce((s, k) => s + (P.days[k] || 0) + (d ? (d.days[k] || 0) : 0), 0); }
const MILES = [50, 100, 200, 350, 500];
function coupleMini() {
  const d = partnerData(); if (!d) return '';
  const wx = coupleWeekXP();
  return `<div class="card" style="cursor:pointer" onclick="go('couple')"><div class="spread"><h2>💞 ${t('Voi due')}</h2><span class="muted">${P.avatar} ${esc(P.name)} & ${d.avatar} ${esc(d.name)}</span></div>
    <div class="row" style="gap:28px;margin-top:6px"><div class="plant-mini">${plantSvg(plantState(d), 84)}<span class="muted">${t(PLANT_STAGES[plantStage(plantState(d).g)][2])}</span></div><div><div class="big" style="margin:0">🔥 ${coupleStreak()}</div><span class="muted">${t('giorni insieme')}</span></div>
    <div style="flex:1;min-width:200px"><b>${t('Obiettivo settimanale')}: ${wx}/${P.coupleWeekly} XP</b><div class="pbar" style="--c:#db2777"><div style="width:${Math.min(100, wx / P.coupleWeekly * 100)}%"></div></div></div></div>
    ${d.sweet && Date.now() - d.sweet.at < 3 * DAY ? `<p style="margin-top:10px">💌 <span dir="auto">${esc(d.name)}</span>: <i>“${E(d.sweet.en)}”</i> <span class="muted" dir="auto">${esc(sweetTr(d.sweet.en))}</span></p>` : ''}</div>`;
}
VIEWS.couple = () => {
  const d = partnerData(); const hasFS = 'showDirectoryPicker' in window;
  const connect = `
    <div class="grid3">
      ${hasFS ? `<div class="card"><div class="ic" style="font-size:2rem">☁️</div><h2>${t('Cartella condivisa')}</h2>
        <p class="muted">${t('Consigliato se avete OneDrive, Google Drive o Dropbox: scegliete entrambi la stessa cartella condivisa e premete "Sincronizza" quando volete aggiornarvi.')}</p>
        <button class="btn primary" style="margin-top:10px" onclick="pickFolder()">📁 ${t('Scegli la cartella')}</button></div>` : ''}
      <div class="card"><div class="ic" style="font-size:2rem">📤</div><h2>${t('Scambio di file')}</h2>
        <p class="muted">${t('1. Premi "Esporta" e manda il file al partner (WhatsApp, email, chiavetta).')}<br>${t('2. Il partner fa lo stesso con te.')}<br>${t('3. Premi "Importa" e scegli il suo file.')}</p>
        <div class="row" style="margin-top:10px"><button class="btn primary" onclick="exportProgress()">📤 ${t('Esporta')}</button><button class="btn" onclick="importProgress('partner')">📥 ${t('Importa')}</button></div></div>
      <div class="card"><div class="ic" style="font-size:2rem">💻</div><h2>${t('Stesso PC')}</h2><p class="muted">${t('Se il partner ha un profilo su questo computer, collegalo direttamente.')}</p>
        ${store.list().filter(x => x.id !== P.id).map(x => `<button class="btn" style="margin:8px 6px 0 0" onclick="linkLocal('${x.id}')">${x.avatar} ${esc(x.name)}</button>`).join('') || `<p class="muted"><i>${t('Nessun altro profilo qui.')}</i></p>`}</div>
    </div>`;
  syncLocalDuels();
  if (!d) {
    return html(`${switchBar('couple')}<h1>❤️ ${t('Partner')}</h1><p class="muted" style="margin-bottom:18px">${t('Collega il profilo del tuo partner per vedere i suoi progressi, la vostra serie di giorni insieme e gli obiettivi di coppia. Ognuno continua ad avere i propri progressi.')}</p>${connect}${duelsCard()}`);
  }
  const cs = coupleStreak(), wx = coupleWeekXP(), tot = learned() + (d.learned || 0);
  const myW = weekKeys().reduce((s, k) => s + (P.days[k] || 0), 0), hisW = wx - myW;
  const studiedToday = (P.days[today()] || 0) > 0, pToday = (d.days[today()] || 0) > 0;
  const age = Math.floor((Date.now() - d.at) / 3600000);
  const ageTxt = age < 1 ? t("meno di un'ora fa") : age < 48 ? t('{n} ore fa', { n: age }) : t('{n} giorni fa', { n: Math.floor(age / 24) });
  const person = (av, name, xp, streak, lvl, lrn, wk, todayOk) => `<div><div class="av">${av}</div><h2 dir="auto">${esc(name)}</h2><div class="kv"><span>⭐ ${xp}</span><span>🔥 ${streak}</span><span>${LEVELS[lvl].code}</span></div>
        <p class="muted">${t('{n} imparate', { n: lrn })} · ${t('{n} XP questa settimana', { n: wk })}</p><p>${todayOk ? '✅ ' + t('Ha studiato oggi') : '⏳ ' + t('Non ancora oggi')}</p></div>`;
  html(`${switchBar('couple')}<div class="spread" style="margin-bottom:14px"><h1>❤️ ${t('Partner')}</h1>
    <div class="row">${P.partner.folder && hasFS ? `<button class="btn primary" onclick="syncFolder(true)">🔄 ${t('Sincronizza')}</button>` : ''}
    ${P.partner.local ? '' : `<button class="btn primary" onclick="exportProgress()">📤 ${t('Esporta')}</button><button class="btn" onclick="importProgress('partner')">📥 ${t('Importa')}</button>`}</div></div>
    <div class="card"><div class="vs">
      ${person(P.avatar, P.name, P.xp, myStreak(), P.level, learned(), myW, studiedToday)}
      <div class="heart">💗</div>
      ${person(d.avatar, d.name, d.xp, streakOf(k => (d.days[k] || 0) > 0), d.level, d.learned, hisW, pToday)}
    </div>${P.partner.local ? '' : `<p class="muted" style="text-align:center;margin-top:10px">${t('Dati del partner aggiornati {t}', { t: ageTxt })}${age >= 24 ? ' · ' + t('chiedigli di sincronizzare!') : ''}</p>`}
    <div style="text-align:center;margin-top:12px"><button class="btn primary" onclick="go('partner')">📊 ${t('Vedi tutti i risultati di {n}', { n: esc(d.name) })}</button></div></div>
    ${plantCard(d)}${sweetCard(d)}
    ${unsentCard()}${duelsCard()}
    ${weekGoalCard()}${msgCard(d)}
    <div class="grid2" style="margin-bottom:16px">
      <div class="card"><h2>🔥 ${t('Serie di coppia')}</h2><div class="big">${cs} <small>${t('giorni di fila in cui avete studiato entrambi')}</small></div>
        <p class="muted">${studiedToday && pToday ? t('Oggi ci siete tutti e due. Grandi!') : t('Per allungare la serie dovete studiare entrambi ogni giorno.')}</p></div>
      <div class="card"><h2>🥂 ${t('Obiettivo della settimana')}</h2><div class="big">${wx}<small> / ${P.coupleWeekly} ${t('XP insieme')}</small></div>
        <div class="pbar" style="--c:#db2777"><div style="width:${Math.min(100, wx / P.coupleWeekly * 100)}%"></div></div>
        <div class="row" style="margin-top:10px"><span class="muted">${t('Obiettivo')}:</span><div class="seg">${[400, 700, 1000, 1500].map(v => `<button class="${v === P.coupleWeekly ? 'on' : ''}" onclick="P.coupleWeekly=${v};save();go('couple')">${v}</button>`).join('')}</div></div></div>
    </div>
    <div class="card"><h2>🏔️ ${t('Traguardi insieme: {n} parole e frasi imparate', { n: tot })}</h2>
      <div class="miles">${MILES.map(m => `<div class="mile ${tot >= m ? 'done' : ''}">${tot >= m ? '💖' : '🤍'} ${m}</div>`).join('')}</div></div>
    <details class="card"><summary><b>${t('Cambia il collegamento')}</b></summary><div style="margin-top:14px">${connect}</div>
      <button class="btn danger" style="margin-top:8px" onclick="unlinkPartner()">${t('Scollega partner')}</button></details>`);
  checkBadges(); save();
};
function unlinkPartner() { if (confirm(t('Scollegare il partner?'))) { P.partner = null; save(); go('couple'); } }
function linkLocal(id) { P.partner = { local: true, id }; checkBadges(); save(); toast('💞 ' + t('Profili collegati!')); go('couple'); }
function handleImport(d, kind) {
  if (!d || d.app !== 'persian-together' || d.kind !== 'progress') return toast(t('Questo non è un file di progressi di Persian Together'));
  if (d.id === P.id) return toast(t('Questo è il tuo file! Serve quello di un altro.'));
  if (partnerData()?.id === d.id) return receivePartner(d, false);
  if (P.friends?.[d.id]) return receiveFriend(d);
  if (kind === 'partner') return receivePartner(d, false);
  if (kind === 'friend') return receiveFriend(d);
  const pd = partnerData();
  const m = modal(`<h2>${esc(d.avatar)} ${t('Chi è {n}?', { n: esc(d.name) })}</h2><p class="muted">${t('Scegli dove metterlo: puoi avere un partner e tanti amici.')}</p>
    <div class="msgbtns"><button class="btn primary lg" id="kp">❤️ ${pd ? t('Il mio partner (al posto di {n})', { n: esc(pd.name) }) : t('Il mio partner')}</button>
    <button class="btn lg" id="kf">👥 ${t('Un amico')}</button><button class="btn ghost" id="kx">${t('Annulla')}</button></div>`);
  m.querySelector('#kp').onclick = () => { m.remove(); receivePartner(d, false); };
  m.querySelector('#kf').onclick = () => { m.remove(); receiveFriend(d); };
  m.querySelector('#kx').onclick = () => m.remove();
}
function importProgress(kind) { pickFile(d => handleImport(d, kind)); }
// tra le sfide di un file prendo solo quelle che mi riguardano
function mineDuels(list, fromPartner) { return (list || []).filter(x => x.to ? (x.by === P.id || x.to.includes(P.id)) : fromPartner); }

// --- progressi come messaggio di testo (WhatsApp ecc.) ---
const b64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode(...u8.subarray(i, i + 0x8000)); return btoa(s); };
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function packData(obj) {
  const raw = new TextEncoder().encode(JSON.stringify(obj));
  if (!window.CompressionStream) return 'J' + b64(raw);
  return 'Z' + b64(new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer()));
}
async function unpackText(text) {
  const m = String(text || '').replace(/\s+/g, '').match(/PT1:([ZJ][A-Za-z0-9+/=]+)/); if (!m) return null;
  const u8 = unb64(m[1].slice(1));
  const str = m[1][0] === 'J' ? new TextDecoder().decode(u8) : await new Response(new Blob([u8]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
  return JSON.parse(str);
}
async function parseShared(text) { // un file .json oppure un messaggio con il codice
  const s = String(text || '').trim();
  if (s.startsWith('{')) { try { return JSON.parse(s); } catch { return null; } }
  try { return await unpackText(s); } catch { return null; }
}
function exportText() { msgModal(doExportText, '💬 ' + t('Prepara il messaggio')); }
async function doExportText() {
  const d = partnerData(); P.lastExport = Date.now(); save();
  const msg = `💞 Persian Together · ${P.avatar} ${P.name}\nPT1:${await packData(msgSnapshot())}`;
  const copied = await copyText(msg); // proviamo a copiarlo subito: basta incollarlo in WhatsApp
  const wa = 'https://wa.me/?text=' + encodeURIComponent(msg);
  const m = modal(`<h2>💬 ${t('Messaggio pronto')}</h2>
    ${copied ? `<p class="okline">✅ ${t('Già copiato: apri la chat su WhatsApp e incollalo.')}</p>` : ''}
    <p class="muted">${t('Mandalo a {n} su WhatsApp (o dove volete): lo carica copiandolo e premendo «Importa dal messaggio copiato».', { n: d ? esc(d.name) : t('il tuo partner') })}</p>
    <div class="msgbtns">
      <a class="btn primary lg wa" href="${wa}" target="_blank" rel="noopener" id="mw">🟢 ${t('Apri WhatsApp con il messaggio')}</a>
      <button class="btn" id="mc">📋 ${copied ? t('Copia di nuovo') : t('Copia')}</button>
      ${IS_PHONE && navigator.share ? `<button class="btn" id="ms">↗️ ${t('Altre app')}</button>` : ''}
      <button class="btn ghost" id="mx">${t('Chiudi')}</button></div>`);
  m.querySelector('#mw').onclick = () => setTimeout(() => m.remove(), 500);
  m.querySelector('#mx').onclick = () => m.remove();
  m.querySelector('#mc').onclick = async () => { if (await copyText(msg)) { toast('📋 ' + t('Copiato: ora incollalo nella chat')); m.remove(); } else toast(t('Qualcosa non ha funzionato, riprova.')); };
  if (m.querySelector('#ms')) m.querySelector('#ms').onclick = () => { navigator.share({ text: msg }).then(() => m.remove()).catch(() => { }); };
}
// versione corta per i messaggi: solo gli ultimi 60 giorni e le sfide ancora aperte o recenti (chi riceve conserva lo storico già avuto)
function msgSnapshot() {
  const s = snapshot(), lim = Date.now() - 21 * DAY;
  s.days = recent(P.days);
  s.duels = (P.duels || []).filter(d => Object.keys(d.res || {}).length < (d.to ? d.to.length + 1 : 2) || Math.max(d.at, ...Object.values(d.res).map(r => r.at || 0)) > lim);
  return s;
}
async function copyText(s) {
  try { await navigator.clipboard.writeText(s); return true; } catch { }
  const ta = document.createElement('textarea'); ta.value = s; document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch { } ta.remove(); return ok;
}
async function importText() {
  let txt = ''; try { txt = await navigator.clipboard.readText(); } catch { }
  const d = await parseShared(txt);
  if (d) return handleImport(d);
  const m = modal(`<h2>📋 ${t('Importa dal messaggio')}</h2><p class="muted">${t('Copia il messaggio di progressi che hai ricevuto e incollalo qui sotto.')}</p>
    <textarea class="txt" id="pt" dir="auto" data-fa rows="4" style="width:100%" placeholder="PT1:…"></textarea>
    <div class="row" style="justify-content:flex-end;margin-top:12px"><button class="btn ghost" id="mx">${t('Annulla')}</button><button class="btn primary" id="mi">📥 ${t('Importa')}</button></div>`);
  m.querySelector('#mx').onclick = () => m.remove();
  m.querySelector('#mi').onclick = async () => { const x = await parseShared(m.querySelector('#pt').value); if (!x) return toast(t('Non trovo i progressi in questo messaggio')); m.remove(); handleImport(x); };
  m.querySelector('#pt').focus();
}
// file o messaggio ricevuti con "Condividi" (Android)
let PENDING_IMPORT = null;
async function checkShared() {
  if (!location.search.includes('shared=1') || !window.caches) return;
  history.replaceState(null, '', location.pathname);
  const c = await caches.open('pt-share'); const r = await c.match('shared'); if (!r) return;
  const txt = await r.text(); await c.delete('shared');
  const d = await parseShared(txt); if (!d) return toast(t('Non trovo i progressi in questo messaggio'));
  if (P) handleImport(d); else { PENDING_IMPORT = d; toast(t('Scegli il tuo profilo per caricare i progressi ricevuti')); }
}
// --- cartella condivisa (OneDrive / Drive / Dropbox) ---
const idb = {
  db() { return new Promise((res, rej) => { const r = indexedDB.open('persian-together', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); }); },
  async get(k) { const db = await this.db(); return new Promise(res => { const x = db.transaction('kv').objectStore('kv').get(k); x.onsuccess = () => res(x.result); x.onerror = () => res(null); }); },
  async set(k, v) { const db = await this.db(); return new Promise(res => { const x = db.transaction('kv', 'readwrite'); x.objectStore('kv').put(v, k); x.oncomplete = () => res(); }); },
};
async function pickFolder() {
  try { const h = await window.showDirectoryPicker({ mode: 'readwrite' }); await idb.set('dir_' + P.id, h); await syncFolder(true); }
  catch (e) { if (e.name !== 'AbortError') toast(t('Non riesco a usare la cartella:') + ' ' + e.message); }
}
async function writeMine(h) { P.lastExport = Date.now(); save(); const f = await h.getFileHandle(`pt-${P.id}.json`, { create: true }); const w = await f.createWritable(); await w.write(JSON.stringify(snapshot())); await w.close(); }
async function syncFolder(interactive) {
  try {
    const h = await idb.get('dir_' + P.id); if (!h) return interactive && toast(t('Scegli prima una cartella'));
    let perm = await h.queryPermission({ mode: 'readwrite' });
    if (perm !== 'granted' && interactive) perm = await h.requestPermission({ mode: 'readwrite' });
    if (perm !== 'granted') return interactive && toast(t('Permesso per la cartella negato'));
    await writeMine(h);
    const found = [];
    for await (const [name, entry] of h.entries()) {
      if (entry.kind === 'file' && /^pt-.+\.json$/.test(name) && name !== `pt-${P.id}.json`) {
        try { const d = JSON.parse(await (await entry.getFile()).text()); if (d.app === 'persian-together') found.push(d); } catch { }
      }
    }
    if (!found.length) { if (interactive) toast('✓ ' + t('I tuoi progressi sono nella cartella. Ora il partner deve scegliere la stessa cartella.')); return; }
    found.sort((a, b) => b.at - a.at);
    const keep = P.partner?.snap?.id; const d = found.find(x => x.id === keep) || found[0];
    if (interactive) receivePartner(d, true);
    else { upgradeSnap(d); P.partner = { snap: d, folder: true }; mergeDuels(P, d.duels); checkBadges(); save(); }
  } catch (e) { if (interactive) toast(t('Errore di sincronizzazione:') + ' ' + e.message); }
}
function quietSync() { if (P?.partner?.folder) syncFolder(false); }

// ================= sfide di coppia =================
const GAME_DUEL_ICONS = {};
const DUEL_TYPES = [
  { id: 'quiz', icon: '🎯', name: 'Quiz 10 domande', desc: '10 domande uguali: vince chi ne indovina di più; a parità, il più veloce.' },
  { id: 'match', icon: '🧩', name: 'Abbina 30 parole', desc: '30 parole da abbinare in 5 gruppi, massimo 2 minuti. Vince chi ne abbina di più; a parità, il tempo più basso (ogni errore aggiunge 3 secondi).' },
  { id: 'blitz', icon: '⚡', name: 'Lampo 60 secondi', desc: 'Vero o falso per 60 secondi, con la stessa sequenza di parole per tutti e due. Vince chi fa più punti.' },
];
// tutti gli altri giochi della sezione Giochi diventano sfide: stesse parole e stesso ordine per tutti e due
['fill', 'spell', 'order', 'trans', 'listen', 'speak', 'story', 'hang', 'anagram', 'odd', 'verbs', 'sounds', 'talk'].forEach(g => {
  const G = GAMES.find(x => x.id === g); if (G) DUEL_TYPES.push({ id: 'g_' + g, game: g, icon: G.icon, name: G.name, desc: G.desc, pts: g === 'anagram' });
});
function seeded(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t2 = Math.imul(a ^ (a >>> 15), 1 | a); t2 = (t2 + Math.imul(t2 ^ (t2 >>> 7), 61 | t2)) ^ t2; return ((t2 ^ (t2 >>> 14)) >>> 0) / 4294967296; }; }
const REAL_RANDOM = Math.random;
function endDuelPlay() { if (DUEL_PLAY) { DUEL_PLAY = null; Math.random = REAL_RANDOM; } }
function playGameDuel(d, onEnd) {
  const dt = dtype(d); const t0 = Date.now();
  Math.random = seeded(d.seed || 1);
  DUEL_PLAY = { d, done: score => {
    endDuelPlay(); clearTimers(); document.onkeydown = null;
    const m = score.match(/(\d+)\s*\/\s*(\d+)/), p = score.match(/\d+/);
    onEnd(dt.pts ? { pts: p ? +p[0] : 0, ms: Date.now() - t0 } : { ok: m ? +m[1] : 0, n: m ? +m[2] : 0, ms: Date.now() - t0 });
  } };
  if (dt.game === 'story') { const ss = STORIES.filter(x => x.lv <= d.lvl + 1); return playStory(rand(ss.length ? ss : STORIES).id); }
  const G = GAMES.find(g => g.id === dt.game); (G.duel || G.run)();
}
const dtype = d => DUEL_TYPES.find(x => x.id === (d.type || 'quiz')) || DUEL_TYPES[0];
const secs = ms => (ms / 1000).toFixed(1) + ' s';
function duelScore(d, r) { // più alto = meglio
  const ty = dtype(d).id;
  if (ty === 'match') return (r.got ?? r.n) * 1e9 - (r.ms + (r.err || 0) * 3000);
  if (ty === 'blitz') return (r.pts || 0) * 1000 + (r.ok || 0);
  if (dtype(d).pts) return (r.pts || 0) * 1e7 - r.ms;
  return r.ok * 1e7 - r.ms;
}
function resBig(d, r) { const ty = dtype(d).id; if (dtype(d).pts) return t('{n} punti', { n: r.pts }); return ty === 'match' ? ((r.got ?? r.n) < r.n ? `${r.got}/${r.n}` : secs(r.ms + (r.err || 0) * 3000)) : ty === 'blitz' ? t('{n} punti', { n: r.pts }) : `${r.ok}/${r.n}`; }
function resLine(d, r) {
  const ty = dtype(d).id;
  if (ty === 'match') return `${r.got ?? r.n}/${r.n} · ⏱️ ${secs(r.ms)} · ${t('{n} errori', { n: r.err || 0 })}`;
  if (ty === 'blitz') return `${t('{n} punti', { n: r.pts })} · ✓ ${r.ok} · ✗ ${r.ko}`;
  if (dtype(d).pts) return `${t('{n} punti', { n: r.pts })} · ⏱️ ${secs(r.ms)}`;
  return `${r.ok}/${r.n} · ⏱️ ${secs(r.ms)}`;
}
function duelOutcome(d) {
  if (d.to) { // sfida con amici: classifica
    const parts = [d.by, ...d.to], me = d.res[P.id];
    const ranked = Object.entries(d.res).filter(([k]) => parts.includes(k)).sort((a, b) => duelScore(d, b[1]) - duelScore(d, a[1]));
    const done = parts.every(k => d.res[k]); const pos = ranked.findIndex(([k]) => k === P.id) + 1;
    return { me, done, multi: true, ranked, pos, waiting: parts.filter(k => !d.res[k]), win: done ? (pos === 1 ? 1 : -1) : 0 };
  }
  const me = d.res[P.id]; const otherId = Object.keys(d.res).find(i => i !== P.id); const oth = otherId ? d.res[otherId] : null;
  if (!me || !oth) return { me, oth, done: false };
  const diff = duelScore(d, me) - duelScore(d, oth);
  return { me, oth, done: true, win: diff > 0 ? 1 : diff < 0 ? -1 : 0 };
}
const partnerDuels = () => (P.duels || []).filter(d => !d.to);
const friendDuels = () => (P.duels || []).filter(d => d.to);
function duelTally() { let w = 0, l = 0, dr = 0; partnerDuels().forEach(d => { const o = duelOutcome(d); if (o.done) o.win > 0 ? w++ : o.win < 0 ? l++ : dr++; }); return { w, l, dr }; }
function newDuel(to) {
  DUEL_TO = to || null; const back = to ? 'friends' : 'couple';
  clearTimers(); currentView = back; topbar();
  html(`<div class="play"><div class="playhead"><button class="btn ghost" onclick="go('${back}')">${BACK()} ${to ? t('Amici') : t('Partner')}</button><span class="muted">${to ? toLabel(to) : ''}</span></div>
    <h1>⚔️ ${t('Che sfida vuoi lanciare?')}</h1><p class="muted" style="margin-bottom:16px">${t('Giocherete tutti e due con le stesse parole, ognuno nella sua lingua.')}</p>
    <h2 style="margin:6px 0 10px">⭐ ${t('Sfide speciali')}</h2>
    <div class="stack">${DUEL_TYPES.filter(dt => !dt.game).map(dt => `<div class="card tile duelpick" onclick="createDuel('${dt.id}')"><span class="ic">${dt.icon}</span><div><h2>${t(dt.name)}</h2><p class="muted">${t(dt.desc)}</p></div></div>`).join('')}</div>
    <h2 style="margin:20px 0 10px">🎮 ${t('Tutti i giochi')}</h2><p class="muted" style="margin-bottom:10px">${t('Giocate le stesse parole nello stesso ordine: vince chi fa più risposte giuste; a parità, il più veloce.')}</p>
    <div class="grid3">${DUEL_TYPES.filter(dt => dt.game && (dt.game !== 'speak' || SR)).map(dt => `<div class="card tile" onclick="createDuel('${dt.id}')"><div class="ic">${dt.icon}</div><h2>${t(dt.name)}</h2><p class="muted">${t(dt.desc)}</p></div>`).join('')}</div></div>`);
}
let DUEL_TO = null; // null = partner; altrimenti gli id degli amici sfidati
function createDuel(type, keys, to = DUEL_TO) {
  DUEL_TO = null;
  const pd = partnerData(); const lvl = to ? Math.min(P.level, ...to.map(id => P.friends?.[id]?.level ?? P.level)) : pd ? Math.min(P.level, pd.level) : P.level;
  const pool = shuffle(WORDS.filter(w => w.lv <= lvl));
  const d = { id: 'd' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), type, by: P.id, byName: P.name, byAv: P.avatar, at: Date.now(), lvl, res: {} };
  if (dtype(d).game) d.seed = Math.floor(Math.random() * 2 ** 31) + 1;
  else if (type === 'match') d.words = pool.slice(0, 30).map(w => w.key);
  else if (type === 'blitz') d.pairs = pool.concat(shuffle(pool), shuffle(pool)).slice(0, 180).map(w => {
    if (Math.random() < .5) return { k: w.key, f: null };
    const c = shuffle(WORDS.filter(x => x !== w && !similar(x, w) && Math.abs(x.lv - w.lv) <= 1))[0];
    return { k: w.key, f: c ? c.key : null };
  });
  else d.qs = (keys ? keys.map(k => ITEM[k]).filter(Boolean) : pool.slice(0, 10)).map(w => ({ k: w.key, ty: w.blank && Math.random() < .3 ? 'f' : Math.random() < .5 ? 'm' : 'e' }));
  if (to) { d.to = to; d.who = { [P.id]: { n: P.name, av: P.avatar } }; to.forEach(id => { const f = P.friends?.[id]; if (f) d.who[id] = { n: f.name, av: f.avatar }; }); }
  P.duels = P.duels || []; P.duels.unshift(d); save(); playDuel(d.id);
}
function duelQs(d) {
  return (d.qs || []).map(({ k, ty }) => {
    const w = ITEM[k]; if (!w) return null;
    if (ty === 'f' && w.blank) return { sub: t('Completa la frase'), sentence: true, en: true, prompt: BL(w), reveal: E(w.blank), options: shuffle([w.en, ...distract(w, 'en')]), answer: w.en, answerEn: w.en, key: w.key };
    if (ty === 'e') return { sub: t('Come si dice in persiano?'), prompt: M(mean(w)), options: shuffle([w.en, ...distract(w, 'en')]), answer: w.en, answerEn: w.en, key: w.key };
    return { sub: t('Cosa significa?'), prompt: E(w.en), say: w.en, options: shuffle([mean(w), ...distract(w, 'm')]), answer: mean(w), key: w.key };
  }).filter(Boolean);
}
function playDuel(id) {
  const d = (P.duels || []).find(x => x.id === id); if (!d) return;
  const back = d.to ? 'friends' : 'couple';
  clearTimers(); currentView = back; topbar();
  if (d.res[P.id]) return duelResult(d);
  const dt = dtype(d); const title = `${dt.icon} ${t('Sfida di {n}', { n: esc(d.byName) })}`;
  const save_ = extra => {
    d.res[P.id] = Object.assign({ name: P.name, av: P.avatar, at: Date.now() }, extra);
    addXP(15); P.stats.games++; syncLocalDuels(); save(); quietSync(); duelResult(d);
  };
  const t0 = Date.now();
  if (dt.game) {
    playGameDuel(d, r => { addXP(Math.min(40, (r.ok || 0) * 4 + (r.pts || 0))); save_(r); });
  } else if (dt.id === 'match') {
    matchRun({ items: d.words.map(k => ITEM[k]).filter(Boolean), title, back, limit: 120000, onFinish: (ms, err, got) => { addXP(Math.min(30, got)); save_({ ms, err, got, n: d.words.length }); } });
  } else if (dt.id === 'blitz') {
    let i = 0;
    timeRun({
      title, back,
      nextPair: () => { const p = d.pairs[i++ % d.pairs.length]; const w = ITEM[p.k]; const f = p.f ? ITEM[p.f] : null; return { w, truth: !f, shown: mean(f || w) }; },
      onFinish: ({ score, ok, ko }) => { addXP(Math.min(60, score)); save_({ pts: score, ok, ko }); },
    });
  } else {
    runQuiz({ title, qs: duelQs(d), xpPer: 5, back, onDone: ok => save_({ ok, n: d.qs.length, ms: Date.now() - t0 }) });
  }
}
function duelResult(d) {
  if (d.to) return groupResult(d);
  clearTimers(); currentView = 'couple'; topbar();
  const o = duelOutcome(d); const pd = partnerData(); const dt = dtype(d);
  const box = r => `<div class="duelbox"><div class="av">${r.av || '🙂'}</div><b dir="auto">${esc(r.name)}</b><div class="score">${resBig(d, r)}</div><div class="muted">${resLine(d, r)}</div></div>`;
  let head, body;
  if (o.done) {
    head = o.win > 0 ? `🏆 ${t('Hai vinto!')}` : o.win < 0 ? `💪 ${t('Ha vinto {n}!', { n: esc(o.oth.name) })}` : `🤝 ${t('Pareggio!')}`;
    body = `<div class="vs">${box(o.me)}<div class="heart">⚔️</div>${box(o.oth)}</div>`;
    if (o.win > 0) { confetti(); sfx('win'); }
    if (!P.partner?.local && d.res[P.id].at > (P.lastExport || 0)) body += `<p style="margin-top:14px"><b>📤 ${t('{n} non sa ancora com\'è finita: manda il tuo file così vede il risultato.', { n: esc(o.oth.name) })}</b></p>`;
  } else {
    head = `✅ ${t('Sfida pronta!')}`;
    const who = pd ? esc(pd.name) : t('il tuo partner');
    body = `<div class="vs">${box(o.me)}<div class="heart">⚔️</div><div class="duelbox wait"><div class="av">${pd?.avatar || '❓'}</div><b>${who}</b><div class="score">?</div></div></div>
      <p style="margin-top:14px">${P.partner?.local ? t('Quando {n} apre il suo profilo su questo PC, troverà la sfida nella home.', { n: who })
        : P.partner?.folder ? t('Premi "Sincronizza": {n} troverà la sfida quando sincronizza anche lui.', { n: who })
        : t('Ora manda il tuo file a {n}: quando lo importa trova la sfida e la gioca. Poi {n} ti rimanda il suo file: importalo con "Importa" e vedrai chi ha vinto.', { n: who })}</p>`;
  }
  const t2 = duelTally();
  html(`<div class="play"><div class="card result"><div class="muted">${dt.icon} ${t(dt.name)}</div><h1>${head}</h1>${body}
    <p class="muted" style="margin-top:12px">${t(dt.desc)}</p>
    <p class="muted">${t('Bilancio sfide: {w} vinte · {l} perse · {d} pareggi', { w: t2.w, l: t2.l, d: t2.dr })}</p>
    <div class="row" style="justify-content:center;margin-top:18px">
      ${!P.partner?.local && d.res[P.id].at > (P.lastExport || 0) ? sendBtn() : ''}
      ${o.done ? `<button class="btn ${!P.partner?.local && d.res[P.id].at > (P.lastExport || 0) ? '' : 'primary'}" onclick="createDuel('${dt.id}')">🔁 ${t('Rivincita')}</button>` : ''}<button class="btn" onclick="newDuel()">⚔️ ${t('Nuova sfida')}</button>
      <button class="btn ghost" onclick="go('couple')">${t('Indietro')}</button></div></div></div>`);
}
function unsentDuels() {
  if (P.lastExport === undefined) { P.lastExport = Date.now(); save(); } // profili creati prima di questa versione
  if (!P.partner || P.partner.local) return [];
  return partnerDuels().filter(d => d.res[P.id] && d.res[P.id].at > (P.lastExport || 0));
}
function sendBtn(cls = 'btn primary') {
  return P.partner?.folder ? `<button class="${cls}" onclick="syncFolder(true)">🔄 ${t('Sincronizza')}</button>` : `<button class="${cls}" onclick="exportProgress()">📤 ${t('Esporta e manda il file')}</button>`;
}
function unsentCard() {
  const u = unsentDuels(); if (!u.length) return '';
  const pd = partnerData(); const who = pd ? esc(pd.name) : t('il tuo partner');
  const wait = u.filter(d => !duelOutcome(d).done).length, done = u.length - wait;
  const lines = [];
  if (done) lines.push(t('Sfide di {n} che hai giocato: {c}. Non sa ancora com\'è andata.', { c: done, n: who }));
  if (wait) lines.push(t('Sfide lanciate che {n} non ha ancora ricevuto: {c}.', { c: wait, n: who }));
  return `<div class="card duel-tip"><div class="spread"><div><h2>📤 ${t('Da mandare a {n}', { n: who })}</h2><p class="muted">${lines.join(' ')}</p></div>${sendBtn()}</div></div>`;
}
function openDuel(id) { const d = (P.duels || []).find(x => x.id === id); if (d) (d.res[P.id] ? duelResult(d) : playDuel(id)); }
function duelRow(d) {
  if (d.to) return groupRow(d);
  const o = duelOutcome(d); const dt = dtype(d);
  const scores = Object.values(d.res).map(r => `${r.av || ''} <span dir="auto">${esc(r.name)}</span>: ${resLine(d, r)}`).join(' &nbsp;|&nbsp; ');
  const st = !o.me ? `<button class="btn primary sm">${t('Accetta la sfida')}</button>`
    : !o.done ? `<span class="muted" title="${t('Aspetta il file del partner con il suo risultato')}">⏳ ${t('In attesa del suo file')}</span>`
    : `<span class="res ${o.win > 0 ? 'w' : o.win < 0 ? 'l' : 'd'}">${o.win > 0 ? '🏆 ' + t('Vinta') : o.win < 0 ? t('Persa') : t('Pareggio')}</span>`;
  return `<div class="prow" style="cursor:pointer" onclick="openDuel('${d.id}')"><span style="font-size:1.5rem">${dt.icon}</span>
    <div><div><b>${t(dt.name)}</b> <span class="muted">· ${d.byAv || ''} ${t('Sfida di {n}', { n: esc(d.byName) })} · ${fmtDate(d.at)} · ${LEVELS[d.lvl]?.code || ''}</span></div><div class="muted" style="font-size:.85rem">${scores || t('Nessuno ha ancora giocato')}</div></div>
    <span class="st">${st}</span></div>`;
}
function duelsCard() {
  const ds = partnerDuels(); const t2 = duelTally(); const pd = partnerData();
  return `<div class="card"><div class="spread"><h2>⚔️ ${t('Sfide di coppia')}</h2><button class="btn primary" onclick="newDuel()">⚔️ ${t('Lancia una sfida')}</button></div>
    <p class="muted">${t('Quiz, abbinamenti a tempo o lampo da 60 secondi: giocate le stesse parole e vince il migliore. Il risultato viaggia nel file che vi scambiate.')}</p>
    ${t2.w + t2.l + t2.dr ? `<div class="tally"><div><b>${t2.w}</b><span>${P.avatar} ${t('vinte')}</span></div><div><b>${t2.dr}</b><span>🤝 ${t('pareggi')}</span></div><div><b>${t2.l}</b><span>${pd?.avatar || '💗'} ${t('vinte da {n}', { n: pd ? esc(pd.name) : t('partner') })}</span></div></div>` : ''}
    <div class="plist" style="margin-top:12px">${ds.slice(0, 10).map(duelRow).join('') || `<p class="muted"><i>${t('Ancora nessuna sfida: lancia la prima!')}</i></p>`}</div></div>`;
}

// ================= novità dal partner (a ogni importazione) =================
function receivePartner(d, folder) {
  upgradeSnap(d);
  const prev = P.partner?.snap && P.partner.snap.id === d.id ? P.partner.snap : null;
  if (prev) ['days', 'learnLog', 'time'].forEach(k => { d[k] = Object.assign({}, prev[k] || {}, d[k] || {}); }); // i messaggi portano solo i giorni recenti
  const hadOther = new Set((P.duels || []).filter(x => Object.keys(x.res).some(k => k !== P.id)).map(x => x.id));
  const hadIds = new Set((P.duels || []).map(x => x.id));
  P.partner = folder ? { snap: d, folder: true } : { snap: d };
  mergeDuels(P, mineDuels(d.duels, true)); checkBadges(); save();
  const finished = P.duels.filter(x => !hadOther.has(x.id) && x.res[P.id] && Object.keys(x.res).some(k => k !== P.id));
  const challenges = P.duels.filter(x => !hadIds.has(x.id) && !x.res[P.id]);
  newsView(d, prev, finished, challenges);
}
function newsView(d, prev, finished, challenges, friend) {
  clearTimers(); currentView = friend ? 'friends' : 'couple'; topbar();
  const streak = streakOf(k => (d.days[k] || 0) > 0);
  const tile = (big, small) => `<div class="newstile"><b>${big}</b><span>${small}</span></div>`;
  let tiles;
  if (prev) {
    const since = dstr(prev.at);
    const studied = Object.keys(d.days || {}).filter(k => d.days[k] > 0 && k >= since).length;
    tiles = tile('+' + Math.max(0, d.xp - prev.xp), t('XP guadagnati')) + tile('+' + Math.max(0, (d.learned || 0) - (prev.learned || 0)), t('parole e frasi imparate'))
      + tile('🔥 ' + streak, t('giorni di fila')) + tile(studied, t('giorni di studio dall\'ultimo file'));
  } else {
    tiles = tile('⭐ ' + d.xp, 'XP') + tile(d.learned || 0, t('parole e frasi imparate')) + tile('🔥 ' + streak, t('giorni di fila')) + tile(LEVELS[d.level].code, lvName(d.level));
  }
  const newBadges = prev ? (d.badges || []).filter(b => !(prev.badges || []).includes(b)) : [];
  const levelUp = prev && d.level > prev.level;
  const newMsg = !friend && d.msg && (!prev || !prev.msg || d.msg.at > prev.msg.at) ? d.msg : null;
  const newSweet = !friend && d.sweet && (!prev || !prev.sweet || d.sweet.at > prev.sweet.at) ? d.sweet : null;
  html(`<div class="play" style="max-width:820px">
    <div class="card news-head"><div style="font-size:3rem">${d.avatar}</div><div><h1>📬 ${t('Novità da {n}', { n: esc(d.name) })}</h1>
      <p class="muted">${prev ? t('Rispetto al file precedente ({d})', { d: fmtDate(prev.at) }) : t('Primo file ricevuto: ecco i suoi risultati')}</p></div></div>
    <div class="newstiles">${tiles}</div>
    ${newMsg ? `<div class="card"><h2>💌 ${t('{n} ti ha scritto:', { n: esc(d.name) })}</h2><div class="bubble npc big"><div>${E(newMsg.text)} ${sayBtn(newMsg.text)}</div></div>
      <button class="btn" style="margin-top:10px" onclick="msgModal(doExport, '📤 ' + t('Rispondi ed esporta'))">✍️ ${t('Rispondi')}</button></div>` : ''}
    ${newSweet ? `<div class="card sweet"><h2>💌 ${t('{n} ti ha mandato la frase dolce del giorno', { n: esc(d.name) })}</h2><div class="sweet-en">💕 ${E(newSweet.en)} ${sayBtn(newSweet.en)}</div><div class="muted" dir="auto">${esc(sweetTr(newSweet.en))}</div></div>` : ''}
    ${friend ? '' : weekGoalCard()}
    ${levelUp ? `<div class="card tip">🎉 ${t('{n} è salito al livello {l}!', { n: esc(d.name), l: LEVELS[d.level].code + ' – ' + lvName(d.level) })}</div>` : ''}
    ${finished.length ? `<div class="card"><h2>⚔️ ${t('Risultati delle sfide')}</h2><div class="plist">${finished.map(duelRow).join('')}</div></div>` : ''}
    ${challenges.length ? `<div class="card duel-tip"><h2>⚔️ ${t('{n} ti ha lanciato {c} sfide!', { n: esc(d.name), c: challenges.length })}</h2><div class="plist" style="margin-top:10px">${challenges.map(duelRow).join('')}</div></div>` : ''}
    ${hardCard(d)}
    ${newBadges.length ? `<div class="card"><h2>🏅 ${t('Nuove medaglie')}</h2><div class="badges">${BADGES.filter(b => newBadges.includes(b.id)).map(b => `<div class="badge"><div class="bi">${b.icon}</div><b>${t(b.name)}</b><span>${t(b.desc)}</span></div>`).join('')}</div></div>` : ''}
    <div class="card"><h2>📅 ${t('Attività degli ultimi 14 giorni')}</h2>${activityChart(P.days, d.days || {}, esc(P.name), esc(d.name))}</div>
    <div class="row" style="justify-content:center">
      ${challenges.length ? `<button class="btn primary lg" onclick="playDuel('${challenges[0].id}')">⚔️ ${t('Gioca la sfida')}</button>` : ''}
      <button class="btn" onclick="go('partner'${friend ? `, '${d.id}'` : ''})">📊 ${t('Vedi tutti i risultati di {n}', { n: esc(d.name) })}</button>
      <button class="btn ghost" onclick="go('${friend ? 'friends' : 'couple'}')">${friend ? '👥 ' + t('Amici') : '❤️ ' + t('Partner')}</button></div></div>`);
  if (finished.some(x => duelOutcome(x).win > 0) || challenges.length) sfx('win');
}

// ================= insieme: partner o amici =================
const friendList = () => Object.values(P.friends || {}).sort((a, b) => a.name.localeCompare(b.name));
const weekXPOf = days => weekKeys().reduce((s, k) => s + ((days || {})[k] || 0), 0);
const streakDays = days => streakOf(k => ((days || {})[k] || 0) > 0);
const whoOf = (d, id) => id === P.id ? { n: P.name, av: P.avatar } : (P.friends?.[id] ? { n: P.friends[id].name, av: P.friends[id].avatar } : d.who?.[id] || { n: d.res[id]?.name || '?', av: d.res[id]?.av || '🙂' });
function toLabel(to) { return to.length > 1 ? '👥 ' + t('Tutto il gruppo') : (P.friends?.[to[0]] ? P.friends[to[0]].avatar + ' ' + esc(P.friends[to[0]].name) : ''); }
function switchBar(on) {
  return `<div class="switch"><button class="${on === 'couple' ? 'on' : ''}" onclick="go('couple')">❤️ ${t('Partner')}</button><button class="${on === 'friends' ? 'on' : ''}" onclick="go('friends')">👥 ${t('Amici')}</button></div>`;
}
VIEWS.together = () => {
  const pd = partnerData(), fs = friendList();
  html(`<h1>👥 ${t('Insieme')}</h1><p class="muted" style="margin-bottom:12px">${t('Con chi vuoi studiare?')}</p>
    <div class="choose">
      <div class="pick p" onclick="go('couple')"><div class="ic">❤️</div><h2>${t('Partner')}</h2>
        <p>${t('La vostra pianta, la serie di giorni insieme, frasi dolci, messaggi e sfide a due.')}</p>
        <div class="who">${pd ? `${pd.avatar} <span dir="auto">${esc(pd.name)}</span> · ${PLANT_STAGES[plantStage(plantState(pd).g)][1]} ${t(PLANT_STAGES[plantStage(plantState(pd).g)][2])} · 🔥 ${t('{n} giorni insieme', { n: coupleStreak() })}` : t('Non ancora collegato')}</div></div>
      <div class="pick f" onclick="go('friends')"><div class="ic">👥</div><h2>${t('Amici')}</h2>
        <p>${t('Classifica della settimana, sfide con un amico o con tutto il gruppo, obiettivo di gruppo.')}</p>
        <div class="who">${fs.length ? fs.slice(0, 6).map(f => `${f.avatar} <span dir="auto">${esc(f.name)}</span>`).join(' · ') + (fs.length > 6 ? ' …' : '') : t('Nessun amico ancora')}</div></div>
    </div>
    <p class="muted" style="margin-top:12px">${t('Puoi usarle tutte e due, oppure solo una: chi non ha un partner usa solo Amici.')}</p>`);
};
let RANK_BY = 'xp';
function rankCard() {
  const me = { id: P.id, name: P.name, avatar: P.avatar, days: P.days, learned: learned(), me: true };
  const rows = [me, ...friendList()].map(x => ({ ...x, v: RANK_BY === 'xp' ? weekXPOf(x.days) : RANK_BY === 'days' ? streakDays(x.days) : (x.learned || 0) }));
  rows.sort((a, b) => b.v - a.v); const max = Math.max(1, rows[0].v);
  const unit = RANK_BY === 'xp' ? 'XP' : RANK_BY === 'days' ? '🔥' : '📚';
  const seg = [['xp', '⭐ XP'], ['days', '🔥 ' + t('Giorni')], ['words', '📚 ' + t('Parole')]].map(([k, l]) => `<button class="${RANK_BY === k ? 'on' : ''}" onclick="RANK_BY='${k}';go('friends')">${l}</button>`).join('');
  return `<div class="card"><div class="spread"><h2>🏆 ${t('Classifica della settimana')}</h2><span class="muted">${t('finisce domenica')}</span></div>
    <div class="seg2">${seg}</div>
    <ul class="rank">${rows.map((x, i) => `<li class="${x.me ? 'mine' : ''}" ${x.me ? '' : `onclick="go('partner','${x.id}')" style="cursor:pointer"`}><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="rav">${x.avatar}</span>
      <div class="nm"><b dir="auto">${esc(x.name)}${x.me ? ' (' + t('tu') + ')' : ''}</b><div class="rbar"><div style="width:${Math.round(x.v / max * 100)}%"></div></div></div><span class="xp">${x.v} <small>${unit}</small></span></li>`).join('')}</ul>
    <p class="muted" style="margin-top:8px">${RANK_BY === 'xp' ? t('XP fatti da lunedì.') : RANK_BY === 'days' ? t('Giorni di studio di fila.') : t('Parole e frasi imparate in tutto.')} ${t('Dati aggiornati all\'ultimo file importato di ognuno.')}</p></div>`;
}
function groupGoalCard() {
  const fs = friendList(), goal = 500 * (fs.length + 1), tot = weekXPOf(P.days) + fs.reduce((s, f) => s + weekXPOf(f.days), 0);
  return `<div class="card"><h2>🎯 ${t('Obiettivo del gruppo')}</h2><p style="margin-top:4px"><b>${tot} / ${goal} XP</b> ${t('insieme questa settimana')}</p>
    <div class="pbar" style="--c:#16a34a"><div style="width:${Math.min(100, tot / goal * 100)}%"></div></div>
    <p class="muted" style="margin-top:6px">${tot >= goal ? '🎉 ' + t('Obiettivo raggiunto, grande!') : t('500 XP a testa: ce la fate insieme?')}</p></div>`;
}
function friendUnsent() { return friendDuels().filter(d => d.res[P.id] && d.res[P.id].at > (P.lastExport || 0)); }
VIEWS.friends = () => {
  const fs = friendList();
  const head = `${switchBar('friends')}<div class="spread" style="margin-bottom:10px"><h1>👥 ${t('Amici')}</h1>
    <div class="row"><button class="btn primary" onclick="exportProgress()">📤 ${t('Esporta')}</button><button class="btn" onclick="importProgress('friend')">📥 ${t('Importa')}</button></div></div>
    <p class="muted" style="margin-bottom:12px">${t('Mandate il vostro file (anche in un gruppo WhatsApp) e importate quelli degli altri: compaiono qui.')}</p>`;
  if (!fs.length) return html(`${head}<div class="card"><h2>👋 ${t('Aggiungi i tuoi amici')}</h2>
    <p class="muted">${t('1. Premi «Esporta» e manda il file ai tuoi amici, anche in un gruppo WhatsApp.')}<br>${t('2. Loro fanno lo stesso con te.')}<br>${t('3. Premi «Importa» e scegli i loro file: ognuno compare qui, con la classifica e le sfide.')}</p></div>`);
  const fu = friendUnsent();
  const pend = friendDuels().filter(d => !d.res[P.id]);
  html(`${head}
    <div class="people">${fs.map(f => `<div class="person" onclick="go('partner','${f.id}')"><div class="av">${f.avatar}</div><b dir="auto">${esc(f.name)}</b><small>🔥 ${streakDays(f.days)} · ${LEVELS[f.level]?.code || ''}</small></div>`).join('')}
      <div class="person add" onclick="importProgress('friend')"><div class="av">➕</div><small>${t('Aggiungi un amico')}</small></div></div>
    ${fu.length ? `<div class="card duel-tip"><div class="spread"><div><h2>📤 ${t('Da mandare agli amici')}</h2><p class="muted">${t('Hai giocato {n} sfide dopo l\'ultimo file mandato.', { n: fu.length })}</p></div><button class="btn primary" onclick="exportProgress()">📤 ${t('Esporta e manda il file')}</button></div></div>` : ''}
    ${pend.length ? `<div class="card duel-tip"><div class="spread"><div><h2>⚔️ ${t('Hai {n} sfide da giocare', { n: pend.length })}</h2></div><button class="btn primary" onclick="playDuel('${pend[0].id}')">${t('Accetta la sfida')}</button></div></div>` : ''}
    ${rankCard()}
    <div class="card"><div class="spread"><h2>⚔️ ${t('Sfide')}</h2><button class="btn primary" onclick="chooseTarget(to => newDuel(to), false)">⚔️ ${t('Lancia una sfida')}</button></div>
      <p class="muted">${t('Con un amico o con tutto il gruppo: giocate le stesse parole e vince chi fa meglio.')}</p>
      <div class="plist" style="margin-top:10px">${friendDuels().slice(0, 10).map(groupRow).join('') || `<p class="muted"><i>${t('Ancora nessuna sfida: lancia la prima!')}</i></p>`}</div></div>
    ${groupGoalCard()}`);
};
// a chi mandare la sfida: partner, tutto il gruppo o un amico
function chooseTarget(cb, withPartner) {
  const pd = withPartner ? partnerData() : null, fs = friendList();
  if (!fs.length) { if (withPartner) return cb(null); return toast(t('Aggiungi prima un amico con «Importa»')); }
  const opts = [];
  if (pd) opts.push([`❤️ ${esc(pd.name)}`, null]);
  if (fs.length > 1) opts.push([`👥 ${t('Tutto il gruppo')} (${fs.length})`, fs.map(f => f.id)]);
  fs.forEach(f => opts.push([`${f.avatar} ${esc(f.name)}`, [f.id]]));
  if (opts.length === 1) return cb(opts[0][1]);
  const m = modal(`<h2>⚔️ ${t('Chi vuoi sfidare?')}</h2><div class="msgbtns">${opts.map((o, i) => `<button class="btn ${i ? '' : 'primary'}" data-i="${i}">${o[0]}</button>`).join('')}<button class="btn ghost" data-x="1">${t('Annulla')}</button></div>`);
  m.querySelectorAll('[data-i]').forEach(b => b.onclick = () => { m.remove(); cb(opts[+b.dataset.i][1]); });
  m.querySelector('[data-x]').onclick = () => m.remove();
}
function receiveFriend(d) {
  upgradeSnap(d);
  P.friends = P.friends || {};
  const prev = P.friends[d.id] || null;
  if (prev) ['days', 'learnLog', 'time'].forEach(k => { d[k] = Object.assign({}, prev[k] || {}, d[k] || {}); });
  const before = {}; (P.duels || []).forEach(x => { before[x.id] = Object.keys(x.res).length; });
  P.friends[d.id] = d;
  mergeDuels(P, mineDuels(d.duels, false)); checkBadges(); save();
  const finished = friendDuels().filter(x => before[x.id] !== undefined && Object.keys(x.res).length > before[x.id] && x.res[P.id]);
  const challenges = friendDuels().filter(x => before[x.id] === undefined && !x.res[P.id]);
  newsView(d, prev, finished, challenges, true);
}
function removeFriend(id) {
  const f = P.friends?.[id]; if (!f) return;
  if (!confirm(t('Togliere {n} dagli amici? Potrai aggiungerlo di nuovo importando il suo file.', { n: f.name }))) return;
  delete P.friends[id]; save(); toast(t('Fatto')); go('friends');
}
function groupRow(d) {
  const o = duelOutcome(d), dt = dtype(d);
  const scores = o.ranked.map(([k, r], i) => `${['🥇', '🥈', '🥉'][i] || (i + 1) + '.'} ${whoOf(d, k).av} <span dir="auto">${esc(whoOf(d, k).n)}</span> ${resBig(d, r)}`).join(' · ');
  const wait = o.waiting.map(k => esc(whoOf(d, k).n)).join(', ');
  const st = !o.me ? `<button class="btn primary sm">${t('Accetta la sfida')}</button>` : !o.done ? `<span class="muted">⏳ ${t('In attesa: {n}', { n: wait })}</span>`
    : `<span class="res ${o.pos === 1 ? 'w' : 'l'}">${['🥇', '🥈', '🥉'][o.pos - 1] || o.pos + '°'} ${o.pos === 1 ? t('Vinta') : t('{n}° posto', { n: o.pos })}</span>`;
  return `<div class="prow" style="cursor:pointer" onclick="openDuel('${d.id}')"><span style="font-size:1.5rem">${dt.icon}</span>
    <div><div><b>${t(dt.name)}</b> <span class="muted">· ${toLabel(d.by === P.id ? d.to : [d.by]) || ''} · ${d.by === P.id ? t('lanciata da te') : t('Sfida di {n}', { n: esc(d.byName) })} · ${fmtDate(d.at)}</span></div>
    <div class="muted" style="font-size:.85rem">${scores || t('Nessuno ha ancora giocato')}</div></div><span class="st">${st}</span></div>`;
}
function rematch(id) {
  const d = (P.duels || []).find(x => x.id === id); if (!d) return;
  const to = [d.by, ...d.to].filter(k => k !== P.id && P.friends?.[k]);
  if (!to.length) return toast(t('Aggiungi prima un amico con «Importa»'));
  createDuel(dtype(d).id, null, to);
}
function groupResult(d) {
  clearTimers(); currentView = 'friends'; topbar();
  const o = duelOutcome(d), dt = dtype(d);
  const head = o.done ? (o.pos === 1 ? `🏆 ${t('Hai vinto!')}` : `🏅 ${t('{n}° posto', { n: o.pos })}`) : `✅ ${t('Sfida pronta!')}`;
  if (o.done && o.pos === 1) { confetti(); sfx('win'); }
  const rows = o.ranked.map(([k, r], i) => `<li class="${k === P.id ? 'mine' : ''}"><span class="pos">${['🥇', '🥈', '🥉'][i] || i + 1}</span><span class="rav">${whoOf(d, k).av}</span><div class="nm"><b dir="auto">${esc(whoOf(d, k).n)}</b><div class="muted" style="font-size:.8rem">${resLine(d, r)}</div></div><span class="xp">${resBig(d, r)}</span></li>`).join('')
    + o.waiting.map(k => `<li><span class="pos">⏳</span><span class="rav">${whoOf(d, k).av}</span><div class="nm"><b dir="auto">${esc(whoOf(d, k).n)}</b><div class="muted" style="font-size:.8rem">${t('Non ha ancora giocato')}</div></div><span class="xp">?</span></li>`).join('');
  const unsent = d.res[P.id] && d.res[P.id].at > (P.lastExport || 0);
  html(`<div class="play"><div class="card result"><div class="muted">${dt.icon} ${t(dt.name)} · ${toLabel(d.by === P.id ? d.to : [d.by])}</div><h1>${head}</h1>
    <ul class="rank" style="text-align:left;margin-top:12px">${rows}</ul>
    ${!o.done ? `<p style="margin-top:14px">${t('Ora premi «Esporta» e manda il file agli amici (anche nel gruppo WhatsApp): quando lo importano trovano la sfida. Importa i loro file per vedere la classifica.')}</p>` : ''}
    <p class="muted" style="margin-top:12px">${t(dt.desc)}</p>
    <div class="row" style="justify-content:center;margin-top:18px">
      ${unsent ? `<button class="btn primary" onclick="exportProgress()">📤 ${t('Esporta e manda il file')}</button>` : ''}
      ${o.done ? `<button class="btn ${unsent ? '' : 'primary'}" onclick="rematch('${d.id}')">🔁 ${t('Rivincita')}</button>` : ''}
      <button class="btn" onclick="chooseTarget(to => newDuel(to), false)">⚔️ ${t('Nuova sfida')}</button>
      <button class="btn ghost" onclick="go('friends')">${t('Indietro')}</button></div></div></div>`);
}

// ================= risultati del partner =================
function activityChart(a, b, an, bn) {
  const ks = []; for (let i = 13; i >= 0; i--) { const x = new Date(); x.setDate(x.getDate() - i); ks.push(dstr(x)); }
  const max = Math.max(20, ...ks.map(k => Math.max(a[k] || 0, b[k] || 0)));
  const W = 700, H = 170, gw = W / 14, bw = gw * .32;
  const bars = ks.map((k, i) => {
    const x = i * gw + gw * .16, ha = (a[k] || 0) / max * 130, hb = (b[k] || 0) / max * 130;
    return `<rect x="${x}" y="${140 - ha}" width="${bw}" height="${ha}" rx="3" fill="#15803d"><title>${an}: ${a[k] || 0} XP</title></rect>
      <rect x="${x + bw + 2}" y="${140 - hb}" width="${bw}" height="${hb}" rx="3" fill="#dc2626"><title>${bn}: ${b[k] || 0} XP</title></rect>
      <text x="${i * gw + gw / 2}" y="160" text-anchor="middle" font-size="11" fill="#6b7180">${+k.slice(8)}</text>`;
  }).join('');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" dir="ltr"><line x1="0" y1="140" x2="${W}" y2="140" stroke="#e6e2d9"/>${bars}</svg>
    <div class="legend"><span><i style="background:#15803d"></i>${an}</span><span><i style="background:#dc2626"></i>${bn}</span></div>`;
}
VIEWS.partner = fid => {
  const d = fid ? P.friends?.[fid] : partnerData(); if (!d) return go(fid ? 'friends' : 'couple');
  const st = d.stats || {}, best = d.best || {}, per = d.per || null, badges = d.badges || [];
  const streak = streakOf(k => (d.days[k] || 0) > 0);
  const days = Object.keys(d.days || {}).filter(k => d.days[k] > 0).length;
  const age = Math.floor((Date.now() - d.at) / 3600000);
  const old = !d.per;
  const tl = duelTally();
  html(`<div class="playhead"><button class="btn ghost" onclick="go('${fid ? 'friends' : 'couple'}')">${BACK()} ${fid ? t('Amici') : t('Partner')}</button><span class="muted">${P.partner?.local && !fid ? '' : t('Aggiornato il {d}', { d: fmtDate(d.at) })}</span></div>
    <div class="card" style="text-align:center"><div style="font-size:3.4rem">${d.avatar}</div><h1 dir="auto">${esc(d.name)}</h1>
      <div class="kv"><span>${LEVELS[d.level].code} · ${lvName(d.level)}</span><span>${d.lang === 'fa' ? 'فارسی' : 'Italiano'}</span></div>
      ${old ? `<p class="muted" style="margin-top:8px">${t("Questo file viene da una versione vecchia dell'app: chiedi al partner di aggiornarla e di rimandarti il file per vedere tutti i dettagli.")}</p>` : ''}
      ${age >= 48 && !P.partner?.local ? `<p class="muted">${t('chiedigli di sincronizzare!')}</p>` : ''}</div>
    <div class="grid3" style="margin-bottom:16px">
      <div class="card"><h2>⭐ ${d.xp} XP</h2><p class="muted">🔥 ${t('{n} giorni di fila', { n: streak })} · ${t('{n} giorni di studio in totale', { n: days })}</p></div>
      <div class="card"><h2>📚 ${t('{n} parole e frasi imparate', { n: d.learned || 0 })}</h2><p class="muted">${d.studying != null ? t('{a} frasi imparate · {b} in studio', { a: d.learnedP || 0, b: d.studying }) : ''}</p></div>
      <div class="card"><h2>🎮 ${t('{n} partite', { n: st.games || 0 })}</h2><p class="muted">${t('{a} carte ripassate · {b} quiz perfetti', { a: st.reviews || 0, b: st.perfect || 0 })}</p></div>
    </div>
    <div class="card"><h2>📅 ${t('Attività degli ultimi 14 giorni')}</h2>${activityChart(P.days, d.days || {}, esc(P.name), esc(d.name))}</div>
    <div class="grid2" style="margin-bottom:16px">
      <div class="card"><h2>📝 ${t("Test d'ingresso")}</h2>${d.placement ? `<p class="muted">${t('Ultimo test: {d} · livello {l} · {a}/{b} giuste', { d: fmtDate(d.placement.date), l: LEVELS[d.placement.level].code, a: d.placement.ok, b: d.placement.total })}</p>
        ${d.placement.skills.map(s => `<div style="margin:8px 0"><div class="spread"><b>${SKILLS[s.k].icon} ${t(SKILLS[s.k].name)}</b><span class="muted">${Math.round(s.ok / s.n * 100)}%</span></div>
        <div class="pbar" style="--c:${s.ok / s.n >= .7 ? '#16a34a' : s.ok / s.n >= .4 ? '#f59e0b' : '#dc2626'}"><div style="width:${Math.round(s.ok / s.n * 100)}%"></div></div></div>`).join('')}` : `<p class="muted">${t('Non ha ancora fatto il test.')}</p>`}</div>
      <div class="card"><h2>🏅 ${t('Record')}</h2>
        <p>🧩 ${t('Abbinamenti')}: <b>${best.match ? best.match + ' s' : '–'}</b> <span class="muted">(${t('tu')}: ${P.best.match ? P.best.match + ' s' : '–'})</span></p>
        <p>⚡ ${t('Sfida a tempo')}: <b>${best.time ? t('{n} punti', { n: best.time }) : '–'}</b> <span class="muted">(${t('tu')}: ${P.best.time ? t('{n} punti', { n: P.best.time }) : '–'})</span></p>
        ${fid ? '' : `<p>⚔️ ${t('Sfide di coppia')}: <b>${tl.l}</b> ${t('vinte')} <span class="muted">(${t('tu')}: ${tl.w})</span></p>`}</div>
    </div>
    <div class="card"><h2>🎓 ${t('Attestati')}</h2>${certsRow(d, true)}</div>
    ${fid ? `<div style="text-align:center;margin:6px 0 18px"><button class="btn ghost" onclick="removeFriend('${fid}')">🗑️ ${t('Togli dagli amici')}</button></div>` : ''}
    ${hardCard(d)}
    ${per ? `<div class="card"><h2>📊 ${t('Parole imparate per livello')}</h2>${LEVELS.map((L, i) => {
      const n = WORDS.filter(w => w.lv === i).length; const mine = WORDS.filter(w => w.lv === i && P.cards[w.key]?.box >= 3).length;
      return `<div style="margin:8px 0"><div class="spread"><b style="color:${L.color}">${L.code} · ${lvName(i)}</b><span class="muted"><span dir="auto">${esc(d.name)}</span>: ${per[i]}/${n} · ${t('tu')}: ${mine}/${n}</span></div>
        <div class="pbar" style="--c:#dc2626"><div style="width:${per[i] / n * 100}%"></div></div><div class="pbar" style="--c:#15803d;height:5px;margin-top:3px"><div style="width:${mine / n * 100}%"></div></div></div>`;
    }).join('')}</div>` : ''}
    ${badgesCard(badges, false)}`);
};

// ================= profilo =================
VIEWS.profile = () => {
  const per = LEVELS.map((L, i) => WORDS.filter(w => w.lv === i && P.cards[w.key]?.box >= 3).length);
  const days = Object.keys(P.days).filter(k => P.days[k] > 0).length;
  const cards = Object.entries(P.cards).filter(([k]) => ITEM[k]);
  const r = cards.reduce((s, [, c]) => s + (c.r || 0), 0), w = cards.reduce((s, [, c]) => s + (c.w || 0), 0);
  const acc = r + w ? Math.round(r / (r + w) * 100) + '%' : '–';
  const tm = P.time || {}; const totMin = Math.round(Object.values(tm).reduce((a, b) => a + b, 0) / 60);
  const wk = weekKeys(); const wkMin = Math.round(wk.reduce((s, k) => s + (tm[k] || 0), 0) / 60);
  const prevWk = []; for (let i = 1; i <= 7; i++) { const x = new Date(wk[0]); x.setDate(x.getDate() - i); prevWk.push(dstr(x)); }
  const xpW = wk.reduce((s, k) => s + (P.days[k] || 0), 0), xpPrev = prevWk.reduce((s, k) => s + (P.days[k] || 0), 0);
  const lrnW = wk.reduce((s, k) => s + (P.learnLog?.[k] || 0), 0);
  const mins = {}; lastDays(14).forEach(k => { if (tm[k]) mins[k] = Math.round(tm[k] / 60); });
  const hard = myHardList().slice(0, 12);
  const sec = (txt) => `<h2 class="psec">${txt}</h2>`;
  html(`<h1 style="margin-bottom:6px">${P.avatar} <span dir="auto">${esc(P.name)}</span></h1>
    <p class="muted" style="margin-bottom:14px"><b style="color:${LEVELS[P.level].color}">${LEVELS[P.level].code} · ${lvName(P.level)}</b> · 🔥 ${t('{n} giorni di fila', { n: myStreak() })} · ${t('{n} giorni di studio in totale', { n: days })}</p>
    <div class="newstiles">${tile('⭐ ' + P.xp, 'XP')}${tile('📚 ' + learned('w'), t('parole imparate'))}${tile('⏱️ ' + fmtMin(totMin), t('tempo di studio totale'))}${tile('🎮 ' + P.stats.games, t('partite'))}</div>

    ${sec('📅 ' + t('Questa settimana'))}
    <div class="grid2" style="margin-bottom:16px">
      <div class="card"><h2>📈 XP</h2><div class="big">${xpW} <small>XP</small></div>
        <p class="muted">${t('Settimana scorsa: {n} XP', { n: xpPrev })} ${xpPrev ? (xpW >= xpPrev ? '⬆️ ' + t('Stai facendo meglio!') : '⬇️ ' + t('Dai che la recuperi!')) : ''}</p></div>
      <div class="card"><h2>⏱️ ${fmtMin(wkMin)}</h2><p class="muted">${t('questa settimana')}</p><p style="margin-top:8px">📚 <b>${lrnW}</b> ${t('parole imparate questa settimana')}</p></div>
    </div>
    <div class="card"><h2>📅 ${t('XP degli ultimi 14 giorni')}</h2>${barChart(P.days, '#15803d', 'XP')}</div>
    <div class="card"><h2>⏱️ ${t('Minuti di studio al giorno')}</h2>${Object.keys(mins).length ? barChart(mins, '#0e9f9a', 'min') : `<p class="muted">${t('Il tempo si registra da adesso in poi, mentre usi l\'app.')}</p>`}</div>

    ${sec('📈 ' + t('I tuoi progressi'))}
    <div class="card"><h2>📊 ${t('Parole imparate per livello')}</h2>${LEVELS.map((L, i) => { const n = WORDS.filter(w => w.lv === i).length;
      return `<div style="margin:8px 0"><div class="spread"><b style="color:${L.color}">${L.code} · ${lvName(i)}</b><span class="muted">${per[i]}/${n}</span></div><div class="pbar" style="--c:${L.color}"><div style="width:${per[i] / n * 100}%"></div></div></div>`; }).join('')}</div>
    <div class="card"><h2>🧠 ${t('Le tue carte')}</h2><p>${t('{a} in studio · {b} imparate', { a: cards.length, b: learned() })} · ${t('{n} frasi imparate', { n: learned('p') })}</p>
      <p>🎯 ${acc} ${t('risposte giuste')} · ${t('{a} carte ripassate · {b} quiz perfetti', { a: P.stats.reviews, b: P.stats.perfect })}</p>
      <p class="muted">${t('Una parola è "imparata" quando l\'hai indovinata più volte a giorni di distanza.')}</p></div>
    <div class="card"><div class="spread"><h2>🆘 ${t('Le parole che sbagli di più')}</h2><div class="row"><button class="btn" onclick="mineModal()">➕ ${t('Aggiungi parole')}</button>${hard.length ? `<button class="btn primary" onclick="reviewHard()">🧠 ${t('Ripassale ora')}</button>` : ''}</div></div>
      ${hard.length ? `<div class="plist">${hard.map(([k, c]) => { const x = ITEM[k];
        return `<div class="prow">${sayBtn(x.en)}<div><div class="en">${E(x.en)}</div><div class="it" dir="auto">${esc(mean(x))}</div></div><span class="st"><span class="res l">✗ ${c.w}</span> <span class="res w">✓ ${c.r}</span></span></div>`; }).join('')}</div>`
        : `<p class="muted">${t("Ancora nessun errore registrato. Gioca un po' e torna qui!")}</p>`}</div>

    ${sec('🏆 ' + t('Traguardi'))}
    <div class="card"><div class="spread"><h2>📝 ${t("Test d'ingresso")}</h2><button class="btn" onclick="placementIntro('profile')">${P.placement ? t('Rifai il test') : t('Fai il test')}</button></div>
      ${P.placement ? `<p class="muted">${t('Ultimo test: {d} · livello {l} · {a}/{b} giuste', { d: fmtDate(P.placement.date), l: LEVELS[P.placement.level].code, a: P.placement.ok, b: P.placement.total })}</p>
        <div class="row" style="margin-top:8px">${P.placement.skills.map(s => `<span class="mile">${SKILLS[s.k].icon} ${t(SKILLS[s.k].name)}: ${Math.round(s.ok / s.n * 100)}%</span>`).join('')}</div>
        <p class="muted" style="margin-top:8px">${t('Rifallo ogni tanto per vedere quanto sei migliorato.')}</p>` : `<p class="muted">${t('Scopri il tuo livello e su cosa lavorare.')}</p>`}</div>
    <div class="card"><h2>🎓 ${t('I miei attestati')}</h2>${certsRow(P, false)}</div>
    ${badgesCard(P.badges, true)}
    ${supportOn() ? `<div class="card story-link" onclick="go('about')"><b>💕 ${t('La nostra storia')}</b> · ☕ ${t('Sostieni Persian Together')}<span class="muted"> ›</span></div>` : ''}
`);
};

// ================= impostazioni =================
VIEWS.settings = () => {
  const seg = (vals, cur, fn, lbl = v => v) => `<div class="seg" style="margin-top:6px">${vals.map(v => `<button class="${v === cur ? 'on' : ''}" onclick="${fn}(${JSON.stringify(v).replace(/"/g, "'")})">${lbl(v)}</button>`).join('')}</div>`;
  html(`<h1>⚙️ ${t('Impostazioni')}</h1>
    <div class="card"><h2>👤 ${t('Profilo')}</h2><div class="setgrid">
      <div><b>${t('Nome e avatar')}</b><div class="row" style="margin-top:6px"><input class="txt" id="nm" dir="auto" value="${esc(P.name)}" maxlength="20"><button class="btn" id="svn">${t('Salva')}</button></div>
        <div class="row" style="margin-top:10px;align-items:center"><span class="curav">${P.avatar}</span><button class="btn" onclick="pickAvatar()">🎭 ${t('Cambia avatar')}</button></div></div>
      <div><b>🔁 ${t('Cambia utente')}</b><p class="muted">${t('Solo se usate l\'app in più persone sullo stesso telefono o computer: ognuno ha il suo profilo.')}</p><button class="btn" style="margin-top:6px" onclick="go('profiles')">🔁 ${t('Cambia utente')}</button></div>
    </div></div>
    <div class="card"><h2>📚 ${t('Studio')}</h2><div class="setgrid">
      <div><b>${t('Livello attuale')}</b><p class="muted">${t('Puoi saltare a un livello più alto o tornare indietro quando vuoi.')}</p>
        <div class="seg">${LEVELS.map((L, i) => `<button class="${i === P.level ? 'on' : ''}" onclick="setLevel(${i})">${L.code}</button>`).join('')}</div></div>
      <div><b>${t('Obiettivo giornaliero')}</b><br>${seg([30, 50, 100, 150], P.goal, 'setGoal', v => v + ' XP')}</div>
      <div><b>${t('Parole nuove al giorno')}</b><br>${seg([5, 10, 15, 20], P.newPerDay, 'setNew')}</div>
      <div><b>${t('Pronuncia in lettere italiane')}</b><p class="muted">${t('La scritta sotto le parole persiane (salâm). Quando leggi bene l\'alfabeto, prova a nasconderla.')}</p>${seg([true, false], P.tr !== false, 'setTr', v => v ? '👁️ ' + t('Mostra') : '🙈 ' + t('Nascondi'))}</div>
    </div></div>
    <div class="card"><h2>🎨 ${t('Aspetto e suoni')}</h2><div class="setgrid">
      <div><b>🌙 ${t('Tema')}</b><br>${seg(['light', 'dark'], P.theme === 'dark' ? 'dark' : 'light', 'setTheme', v => v === 'light' ? '☀️ ' + t('Chiaro') : '🌙 ' + t('Scuro'))}</div>
      <div><b>${t('Effetti sonori')}</b><br>${seg([true, false], P.sounds !== false, 'setSounds', v => v ? '🔔 ' + t('Attivi') : '🔕 ' + t('Disattivati'))}</div>
      <div><b>${t('Pronuncia automatica')}</b><br>${seg([true, false], P.voice, 'setVoice', v => v ? '🔊 ' + t('Attiva') : '🔇 ' + t('Disattiva'))}
        ${!EN_VOICE ? `<p class="muted">${t('Questo dispositivo non ha una voce persiana: gli esercizi di ascolto sono nascosti e resta la pronuncia scritta. Sul PC usa Microsoft Edge, che ha due voci persiane molto naturali (serve internet).')}</p>` : ''}</div>
      ${VOICES.length ? `<div><b>🗣️ ${t('Voce persiana')}</b><p class="muted">${t('Scelgo da sola la migliore voce persiana del tuo dispositivo.')}</p>
        <div class="row" style="margin-top:6px"><button class="btn" onclick="sayNow('سلام! صدای من این‌طور است. خوشبختم.')">▶️ ${t('Prova')}</button></div></div>` : ''}
      ${VOICES.length ? `<div><b>🔉 ${t('Volume della voce')}</b><p class="muted">${t('Puoi anche usare i tasti del volume del telefono, ma premili mentre la voce sta parlando: così cambia il volume dei contenuti multimediali e non quello della suoneria.')}</p>${seg(['0.25', '0.5', '0.75', '1'], localStorage.getItem('pt_vol') || '1', 'setVol', v => v === '0.25' ? '🔈 ' + t('Basso') : v === '0.5' ? t('Medio') : v === '0.75' ? t('Alto') : '🔊 ' + t('Massimo'))}</div>` : ''}
    </div></div>
    <div class="card"><h2>📲 ${t('Condividi l\'app')}</h2><p class="muted">${t('Manda il link a chi vuole imparare il persiano con te: si apre dal telefono e si installa in un attimo.')}</p>
      <p dir="ltr" style="margin-top:6px"><b>${esc(appLink())}</b></p>
      <div class="row" style="margin-top:8px"><button class="btn primary" onclick="shareApp()">📲 ${t('Condividi l\'app')}</button>${location.protocol.startsWith('http') && !IS_STANDALONE() ? `<button class="btn" onclick="installApp()">⬇️ ${t('Installa')}</button>` : ''}<button class="btn ghost" onclick="uninstallApp()">🗑️ ${t('Disinstalla')}</button><button class="btn" onclick="copyText(appLink()).then(ok => toast(ok ? '📋 ' + t('Link copiato') : t('Qualcosa non ha funzionato, riprova.')))">📋 ${t('Copia il link')}</button></div></div>
    <div class="card"><h2>💾 ${t('Backup')}</h2><p class="muted">${t('Salva una copia completa dei tuoi progressi (utile se cambi PC).')}</p>
      <div class="row" style="margin-top:8px"><button class="btn" onclick="exportBackup()">💾 ${t('Salva backup')}</button><button class="btn" onclick="importBackup()">📂 ${t('Ripristina backup')}</button></div></div>
    <div class="card danger-zone"><h2>⚠️ ${t('Ricomincia da capo')}</h2>
      <div class="setgrid">
        <div><b>🔄 ${t('Azzera i progressi')}</b><p class="muted">${t('Cancella XP, parole studiate, medaglie, record, test e sfide. Restano nome, avatar, lingua, impostazioni e il collegamento con il partner.')}</p>
          <button class="btn danger" style="margin-top:6px" onclick="resetProfile()">🔄 ${t('Azzera i progressi')}</button></div>
        <div><b>🗑️ ${t('Elimina questo profilo')}</b><p class="muted">${t('Cancella il profilo intero da questo PC.')}</p>
          <button class="btn danger" style="margin-top:6px" onclick="deleteProfile()">🗑️ ${t('Elimina questo profilo')}</button></div>
      </div></div>
    <p class="appver" style="text-align:center;margin:18px 0 6px"><span dir="ltr">Persian Together</span> ${versionLabel()}</p>
    ${CONTACT_EMAIL ? `<p class="appver" style="text-align:center;margin:0 0 6px">✉️ ${t('Problemi, errori o idee? Scrivici:')} <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p>` : ''}
    <p class="appver" style="text-align:center;margin:0 0 6px">© 2026 Michele · ${t('Tutti i diritti riservati.')}</p>
    <p class="appver" style="text-align:center;margin:0 auto 18px;max-width:520px">${t('L\'app è gratuita per uso personale. È vietato copiarla, modificarla o ripubblicarla senza il permesso dell\'autore.')}</p>`);
  $('#svn').onclick = () => { const n = $('#nm').value.trim(); if (n) { P.name = n; save(); toast(t('Salvato')); stay(); } };

};
const APP_VERSION = '2.1.0', APP_DATE = '2026-12-18'; // aggiornati da build_telefono.py
const versionLabel = () => `v${APP_VERSION} · ${new Date(APP_DATE + 'T12:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })}`;
const APP_URL = 'https://michelexh1.github.io/Persian-together/';
const appLink = () => location.protocol.startsWith('http') ? location.origin + location.pathname.replace(/[^/]*$/, '') : APP_URL;
function shareApp() {
  const text = t('Impariamo il persiano insieme con Persian Together! Aprilo dal telefono e installalo:') + ' ' + appLink();
  if (navigator.share) navigator.share({ title: 'Persian Together', text }).catch(() => { });
  else copyText(text).then(ok => toast(ok ? '📋 ' + t('Link copiato') : t('Qualcosa non ha funzionato, riprova.')));
}

function resetProfile() {
  const m = modal(`<h2>🔄 ${t('Azzerare i progressi di {n}?', { n: esc(P.name) })}</h2>
    <p>${t('Verranno cancellati XP, giorni di studio, parole studiate, medaglie, record, test d\'ingresso e sfide.')}</p>
    <p class="muted">${t('Restano nome, avatar, lingua, impostazioni e il collegamento con il partner.')}</p>
    <p class="muted">${t('Non si può annullare: se vuoi, salva prima un backup.')}</p>
    <div class="row" style="justify-content:flex-end;margin-top:14px;flex-wrap:wrap">
      <button class="btn" id="rb">💾 ${t('Salva backup')}</button><button class="btn ghost" id="mx">${t('Annulla')}</button><button class="btn danger" id="ok">🔄 ${t('Azzera')}</button></div>`);
  m.querySelector('#mx').onclick = () => m.remove();
  m.querySelector('#rb').onclick = () => exportBackup();
  let armed = false;
  m.querySelector('#ok').onclick = () => {
    if (!armed) { armed = true; m.querySelector('#ok').textContent = '⚠️ ' + t('Sei sicuro? Premi di nuovo'); return; }
    const keep = { id: P.id, created: P.created, goal: P.goal, newPerDay: P.newPerDay, voice: P.voice, sounds: P.sounds, theme: P.theme, partner: P.partner, coupleWeekly: P.coupleWeekly, resetAt: Date.now() };
    P = Object.assign(newProfile(P.name, P.avatar, P.lang), keep); loadMine();
    save(); m.remove(); toast('🔄 ' + t('Progressi azzerati: si riparte!')); go('levelchoice');
  };
}

function setTr(v) { P.tr = v; save(); stay(); }
function setGoal(v) { P.goal = v; save(); stay(); }
function setNew(v) { P.newPerDay = v; save(); stay(); }
function setVoice(v) { P.voice = v; save(); stay(); }
function setSounds(v) { P.sounds = v; save(); if (v) sfx('ok'); stay(); }
function exportBackup() { P.lastBackup = Date.now(); save(); download(`PersianTogether-backup-${safeName(P.name)}-${today()}.json`, { app: 'persian-together', kind: 'backup', v: 1, profile: P }); toast('💾 ' + (IS_PHONE ? t('Salva il backup in File o mandalo a te stesso, così non lo perdi') : t('Backup salvato nella cartella Download'))); }
function importBackup() {
  pickFile(d => {
    if (d.app !== 'persian-together' || d.kind !== 'backup' || !d.profile?.id) return toast(t('Questo non è un backup di Persian Together'));
    if (store.load(d.profile.id) && !confirm(t('Esiste già il profilo "{n}" su questo PC. Sovrascriverlo con il backup?', { n: d.profile.name }))) return;
    store.save(migrateProfile(d.profile)); toast(t('Backup ripristinato')); login(d.profile.id);
  });
}
function deleteProfile() {
  if (!confirm(t('Eliminare definitivamente il profilo "{n}" e tutti i suoi progressi? Non si può annullare.', { n: P.name }))) return;
  store.remove(P.id); P = null; go('profiles');
}

// ================= la nostra storia =================
VIEWS.about = () => { html(supportOn() ? supportCard() : ''); };
// ================= donazioni (anteprima: si vedono solo se SUPPORT_URL è impostato, o in prova sul PC) =================
const SUPPORT_URL = ''; // link della pagina donazioni (Ko-fi, PayPal, Buy Me a Coffee…): finché è vuoto le donazioni restano nascoste
const supportOn = () => !!SUPPORT_URL || localStorage.getItem('pt_support_preview') === '1';
const supportCard = () => `<div class="card support"><div class="story-hearts" style="font-size:2.4rem">☕</div><h2>${t('Sostieni Persian Together')}</h2>
  <p>${t('Persian Together è e resterà gratis, senza pubblicità e senza abbonamenti. Lo facciamo nel nostro tempo libero.')}</p>
  <p>${t('Se l\'app ti aiuta a imparare, puoi offrirci un caffè: ci aiuta a coprire i costi e a preparare nuove lezioni.')}</p>
  <div class="support-btns"><button class="btn primary lg" onclick="donate()">☕ ${t('Offrici un caffè')}</button></div>
  <p class="muted" style="font-size:.9rem">${t('Puoi scegliere tu quanto dare, anche solo una volta. Il pagamento avviene in modo sicuro sul sito del servizio di donazioni, non nell\'app.')}</p>
  <hr><p><b>💌 ${t('Non puoi donare? Ci aiuti tantissimo anche così:')}</b></p>
  <div class="row" style="justify-content:center"><button class="btn" onclick="shareApp()">📲 ${t('Condividi l\'app con un amico')}</button></div>
  ${P?.supporter ? `<p class="muted" style="margin-top:12px">💜 ${t('Grazie di cuore per il tuo sostegno!')}</p>` : ''}</div>`;
function donate() {
  if (!SUPPORT_URL) return toast(t('Anteprima: il link per le donazioni non è ancora impostato.'));
  P.supportClicked = Date.now(); save(); window.open(SUPPORT_URL, '_blank', 'noopener');
}
// la richiesta arriva solo nei momenti belli (esame superato, serie di giorni) e al massimo una volta ogni 30 giorni
function askSupport(why) {
  if (!P || !supportOn() || P.supporter || DUEL_PLAY) return;
  if (P.supportAsked && Date.now() - P.supportAsked < 30 * DAY) return;
  P.supportAsked = Date.now(); save();
  later(() => {
    const m = modal(`<div style="text-align:center"><div class="story-hearts">💕</div><h2>${esc(why)}</h2>
      <p>${t('Persian Together è nata da una storia d\'amore ed è gratis per tutti. Se ti sta aiutando, puoi darci una mano anche tu.')}</p>
      <div class="row" style="justify-content:center;margin-top:14px"><button class="btn primary" id="sup1">☕ ${t('Scopri come aiutarci')}</button><button class="btn ghost" id="sup0">${t('No grazie')}</button></div></div>`);
    m.querySelector('#sup1').onclick = () => { m.remove(); go('about'); };
    m.querySelector('#sup0').onclick = () => m.remove();
  }, 1500);
}

// ================= avvio =================
if (location.protocol.startsWith('http')) {
  if (!document.querySelector('link[rel=manifest]')) { const l = document.createElement('link'); l.rel = 'manifest'; l.href = 'manifest.webmanifest'; document.head.appendChild(l); }
  if ('serviceWorker' in navigator) {
    const hadSW = !!navigator.serviceWorker.controller; // alla prima installazione non c'è niente da aggiornare
    navigator.serviceWorker.register('sw.js').then(reg => {
      const check = () => reg.update().catch(() => { });
      document.addEventListener('visibilitychange', () => { if (!document.hidden) check(); }); // quando riapri l'app controlla se c'è una versione nuova
      setInterval(check, 30 * 60 * 1000);
    }).catch(() => { });
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadSW) showUpdate(); });
  }
}
// avviso "È pronta la versione nuova" con le novità (le legge da version.json sul sito)
async function showUpdate() {
  if (document.querySelector('.updbar')) return;
  let info = null; try { info = await (await fetch('version.json?' + Date.now(), { cache: 'no-store' })).json(); } catch (e) { }
  if (info && info.v === APP_VERSION) return; // stessa versione: niente da dire
  const fa = lang() === 'fa', notes = info?.notes?.[fa ? 'fa' : 'it'];
  const bar = document.createElement('div'); bar.className = 'updbar card'; bar.dir = fa ? 'rtl' : 'ltr';
  bar.innerHTML = `<div class="updtxt"><b>✨ ${t('È pronta la versione nuova')}${info?.v ? ` <span dir="ltr">(v${esc(info.v)})</span>` : ''}</b>${notes ? `<p class="muted">${t('Novità')}: ${esc(notes)}</p>` : ''}</div>
    <div class="row"><button class="btn primary" id="updgo">🔄 ${t('Aggiorna ora')}</button><button class="btn ghost" id="updno">${t('Più tardi')}</button></div>`;
  document.body.appendChild(bar);
  bar.querySelector('#updgo').onclick = () => location.reload();
  bar.querySelector('#updno').onclick = () => bar.remove();
}
(function start() {
  const list = store.list(); const last = localStorage.getItem('pt_last');
  if (list.length === 1) return login(list[0].id);
  if (list.length > 1 && last && list.find(x => x.id === last) && sessionStorage.getItem('pt_session')) return login(last);
  sessionStorage.setItem('pt_session', '1');
  go('profiles');
})();
checkShared();
installGate();
