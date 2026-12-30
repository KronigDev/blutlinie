// Eingabe, Anzeige und Spielschleife. Alle Regeln entscheidet das Blood-Modul.
import { loadEngine, W, H } from './engine.js';
import { Renderer, paintMap } from './render.js';
import { TOWERS, ENEMIES, MAPS, DIFFS, PRIOS, REFUSALS } from './text.js';
import * as audio from './audio.js';

const $ = (id) => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const n = Object.assign(document.createElement(tag), props); n.append(...kids); return n; };
const num = (n) => Math.round(n).toLocaleString('de-DE');
const dec = (n) => (Math.round(n * 100) / 100).toLocaleString('de-DE');
// Ohne Speicherzugriff (privates Fenster) läuft das Spiel weiter, nur ohne Spielstand.
const store = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('blutlinie.' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v === null ? localStorage.removeItem('blutlinie.' + k) : localStorage.setItem('blutlinie.' + k, JSON.stringify(v)); } catch { /* kein Speicher */ } },
};

let E, R, h = 0n, map = 0, diff = 1, tiles = '';
let kind = -1, hover = -1, hoverCode = '', selected = -1, keyboard = false, touchCell = -1;
let paused = true, speed = 1, acc = 0, lastT = 0, hud = null, towers = new Float32Array(), prev = new Map(), cur = new Float32Array();
let seen = new Set(store.get('seen', [])), shown = {}, layout = '', finished = false, dialogClose = null;
const taken = new Set();

const pathsOf = () => { const n = [...tiles].filter((t) => t === 'S').length; return Array.from({ length: n }, (_, i) => E.path(h, i)); };

// ---------- Meldungen ----------
let toastTimer;
function toast(text, bad = false, ms = 2600) {
  const t = $('toast'); t.textContent = text; t.className = bad ? 'on bad' : 'on';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => { t.className = bad ? 'bad' : ''; }, ms);
}
const refuse = (code) => { audio.play('deny'); toast(REFUSALS[code] ?? REFUSALS.denied, true); };

// ---------- Spielstart und Ende ----------
function begin(handle) {
  if (!handle) return false;
  if (h) E.free(h);
  h = handle; tiles = E.map(map);
  kind = selected = hover = touchCell = -1; prev = new Map(); cur = new Float32Array(); acc = 0; shown = {}; finished = false; layout = '';
  R.reset(); refresh(); R.setMap(tiles, pathsOf()); fit(); setSpeed(1); R.handle(E.events(h), () => {});
  $('menu').hidden = true; $('game').inert = false; paused = false; syncPause(); renderPanel(); $('field').focus({ preventScroll: true });
  return true;
}
function start() {
  audio.unlock(); begin(E.create(map, diff, (Math.random() * 2 ** 31) | 0)); store.set('save', null);
  toast(map === 2 ? 'Kein Pfad: Stelle Türme so, dass Gegner Umwege laufen müssen.' : 'Wähle einen Turm und setze ihn neben die Ader.', false, 5000);
}
function resume() {
  const s = store.get('save', null); audio.unlock();
  if (s) { map = s.data[1]; diff = s.data[2]; }
  const handle = s ? E.load(s.data) : 0n;
  if (!handle) { store.set('save', null); showMenu(); return; }
  begin(handle); toast('Weiter geht’s.');
}
function autosave() { if (!h || hud.over) return; const d = E.save(h); if (d) store.set('save', { data: d }); }
function record() {
  const all = store.get('best', {}), k = `${map}-${diff}`, b = all[k];
  const fresh = !b || hud.score > b.score;
  all[k] = { score: Math.max(hud.score, b?.score ?? 0), wave: Math.max(hud.wave, b?.wave ?? 0), won: !!(b?.won || hud.won) };
  store.set('best', all); return fresh;
}
function showMenu(focus = true) {
  paused = true; syncPause(); closeDialog(); $('game').inert = true; $('menu').hidden = false; audio.setIntense(false);
  const s = store.get('save', null); $('b-continue').hidden = !s;
  if (s) $('b-continue').textContent = `Weiterspielen: ${MAPS[s.data[1]]?.name}, ${DIFFS[s.data[2]]}, nach Welle ${s.data[3]}`;
  paintMenu(); if (focus) (s ? $('b-continue') : $('b-start')).focus({ preventScroll: true });
}
function paintMenu() {
  const best = store.get('best', {});
  [...$('maps').children].forEach((n, i) => { n.setAttribute('aria-checked', i === map); n.tabIndex = i === map ? 0 : -1; });
  [...$('diffs').children].forEach((n, i) => n.setAttribute('aria-pressed', i === diff));
  const b = best[`${map}-${diff}`];
  $('best').textContent = b ? `Rekord: ${num(b.score)} Punkte, Welle ${b.wave}${b.won ? ', gewonnen' : ''}` : 'Hier hast du noch keinen Rekord.';
}
function dialog(title, text, stats, actions, onEsc) {
  $('dTitle').textContent = title; $('dText').textContent = text; $('dText').hidden = !text;
  $('dStats').replaceChildren(...stats.map(([k, v]) => el('div', {}, el('span', { textContent: k }), el('b', { textContent: v }))));
  $('dActions').replaceChildren(...actions.map(([label, fn], i) => el('button', { textContent: label, className: i ? '' : 'primary', onclick: () => { audio.play('click'); closeDialog(); fn(); } })));
  $('dialog').hidden = false; $('game').inert = true; paused = true; syncPause(); dialogClose = onEsc; $('dActions').firstChild.focus();
}
function closeDialog() { $('dialog').hidden = true; dialogClose = null; $('game').inert = false; }
const goOn = () => { paused = false; syncPause(); $('field').focus({ preventScroll: true }); };
function pauseMenu() {
  const note = hud.active ? 'Der letzte Spielstand ist vom Beginn dieser Welle.' : 'Dein Spiel ist gespeichert.';
  dialog('Pause', note, [], [['Weiter', goOn], ['Neu starten', start], ['Zum Hauptmenü', () => showMenu()]], goOn);
}
function result(win) {
  const fresh = record(), stats = [['Punkte', num(hud.score) + (fresh ? ' (Rekord)' : '')], ['Welle', num(hud.wave)], ['Abschüsse', num(hud.kills)], ['Türme', num(towers.length / 12)]];
  if (win) dialog('Der Kern hält', 'Alle 30 Wellen abgewehrt. Wie lange hältst du im Endlosmodus durch?', stats, [['Endlos weiterspielen', goOn], ['Zum Hauptmenü', showMenu]]);
  else { store.set('save', null); dialog('Der Kern ist gefallen', hud.won ? 'Die Karte hast du trotzdem gewonnen.' : `In Welle ${hud.wave} war Schluss.`, stats, [['Noch einmal', start], ['Zum Hauptmenü', showMenu]]); }
}

// ---------- Aktionen ----------
function refresh() { hud = E.hud(h); towers = E.towers(h); taken.clear(); for (let i = 0; i < towers.length; i += 12) taken.add(towers[i]); }
function changed() { refresh(); if (map === 2) R.setPaths(pathsOf()); flush(); if (!hud.active) autosave(); updateHover(); renderPanel(); }
const flush = () => R.handle(E.events(h), audio.play);
function pick(k) { kind = kind === k ? -1 : k; selected = -1; touchCell = -1; audio.play('click'); updateHover(); renderPanel(); }
function select(cell) { selected = cell; kind = -1; touchCell = -1; if (cell >= 0) audio.play('click'); updateHover(); renderPanel(); }
function updateHover() { hoverCode = kind >= 0 && hover >= 0 ? E.canBuild(h, kind, hover) : ''; }
function buildAt(cell, keep) {
  const code = E.build(h, kind, cell);
  if (code !== 'ok') { if (code === 'occupied') select(cell); else refuse(code); return; }
  if (!keep) kind = -1; touchCell = -1; changed();
  if (hud.wave === 0 && towers.length === 12) toast('Gut. Starte die erste Welle, wenn du bereit bist.', false, 4000);
}
function act(cell, keep) { if (kind >= 0) buildAt(cell, keep); else select(taken.has(cell) && cell !== selected ? cell : -1); }
function upgrade(spec = 0) { if (selected < 0) return; const c = E.upgrade(h, selected, spec); c === 'ok' ? changed() : refuse(c); }
function sell() { if (selected < 0) return; const c = E.sell(h, selected); if (c === 'ok') { selected = -1; changed(); } else refuse(c); }
function callWave() {
  if (!E.callWave(h)) { refuse('denied'); return; }
  E.preview(hud.wave + 1).forEach((n, k) => { if (n && k && !seen.has(k)) { seen.add(k); store.set('seen', [...seen]); setTimeout(() => toast(ENEMIES[k].tip, false, 5500), 900); } });
  refresh(); flush(); renderPanel();
}
function setSpeed(s) { speed = s; [...$('speed').children].forEach((b) => b.setAttribute('aria-pressed', +b.dataset.s === s)); }
function syncPause() { $('b-pause').querySelector('use').setAttribute('href', paused ? '#i-play' : '#i-pause'); $('b-pause').setAttribute('aria-label', paused ? 'Weiter' : 'Pause'); }
function togglePause() { paused = !paused; syncPause(); if (paused) toast('Pausiert. Du kannst trotzdem bauen.'); }
function toggleAuto() { const on = !hud.auto; E.setAuto(h, on); refresh(); renderPanel(); }
function togglePref(key) { audio.prefs[key] = !audio.prefs[key]; audio.apply(); store.set('prefs', audio.prefs); syncPrefs(); }
function syncPrefs() { $('b-sound').setAttribute('aria-pressed', audio.prefs.sound); $('b-music').setAttribute('aria-pressed', audio.prefs.music); }

// ---------- Seitenleiste ----------
const dps = (s) => s.rate ? s.dmg * s.rate : s.dmg;
function rowsFor(s, n) {
  const line = (k, a, b, unit = '') => [k, dec(a) + unit, n && Math.abs(a - b) > .001 ? dec(b) + unit : ''];
  const out = [line(s.rate ? 'Schaden' : 'Schaden pro Sekunde', s.dmg, n?.dmg)];
  if (s.rate) out.push(line('Pro Sekunde', dps(s), n && dps(n)));
  out.push(line('Reichweite', s.range, n?.range));
  if (s.splash || n?.splash) out.push(line('Explosion', s.splash, n?.splash));
  if (s.slow) out.push(line('Bremst um', s.slow * 100, n && n.slow * 100, ' %'));
  if (s.chain) out.push(line('Ziele', s.chain, n?.chain));
  if (s.beams > 1) out.push(line('Strahlen', s.beams, n?.beams));
  if (s.burn) out.push(line('Brand pro Sekunde', s.burn, n?.burn));
  if (s.ramp > 1) out.push(['Aufladung', `bis ${dec(s.ramp)}×`, '']);
  return out;
}
const info = () => { let i = -1; for (let k = 0; k < towers.length; k += 12) if (towers[k] === selected) i = k; return i < 0 ? null : { kind: towers[i + 1], level: towers[i + 2], spec: towers[i + 3], prio: towers[i + 8], kills: towers[i + 9], dealt: towers[i + 10], sell: towers[i + 11] }; };
function renderPanel() {
  const t = selected >= 0 ? info() : null;
  $('shop').hidden = !!t; $('inspect').hidden = !t;
  $('shop').querySelectorAll('.buy').forEach((b, k) => { b.setAttribute('aria-pressed', k === kind); b.classList.toggle('poor', hud.cash < b.cost); });
  const k = kind, box = $('shopInfo');
  if (k >= 0) { const s = E.stats(k, 1); box.replaceChildren(el('b', { textContent: TOWERS[k].name + '. ' }), `${TOWERS[k].desc} Schaden ${dec(s.dmg)}${s.rate ? '' : '/s'}, Reichweite ${dec(s.range)}.`); }
  else box.textContent = 'Wähle einen Turm zum Bauen oder klicke einen gebauten an, um ihn auszubauen.';
  if (t) renderInspect(t);
  const next = E.preview(hud.wave + 1), key = hud.wave + '';
  if (shown.preview !== key) { shown.preview = key; const p = $('preview'); p.replaceChildren(...next.flatMap((n, i) => n ? [el('span', { title: ENEMIES[i].tip }, el('canvas', { ariaHidden: 'true' }), `${n} ${n > 1 ? ENEMIES[i].many : ENEMIES[i].name}`)] : [])); let q = 0; next.forEach((n, i) => { if (n) R.icon(p.children[q++].firstChild, 'enemy', i); }); }
  $('b-wave').disabled = !hud.canCall;
  $('waveLabel').textContent = !hud.canCall ? `Welle ${hud.wave} läuft` : hud.active ? `Welle ${hud.wave + 1} rufen +${hud.earlyBonus}` : `Welle ${hud.wave + 1} starten`;
  $('b-auto').setAttribute('aria-pressed', !!hud.auto);
}
function renderInspect(t) {
  const T = TOWERS[t.kind], now = E.stats(t.kind, t.level, t.spec), max = t.spec > 0, spec = !max && t.level === 3, next = !max && !spec ? E.stats(t.kind, t.level + 1) : null;
  const key = [selected, t.level, t.spec].join();
  if (shown.inspect !== key) {
    shown.inspect = key;
    const name = max ? `${T.specs[t.spec - 1][0]}` : T.name;
    const upBtn = (label, sub, cost, s, hot) => { const b = el('button', { className: 'up', onclick: () => upgrade(s) }, el('span', {}, label + ' ', el('kbd', { textContent: hot }), el('small', { textContent: sub })), el('b', { textContent: num(cost) })); b.cost = cost; return b; };
    const ups = spec ? [1, 2].map((s) => upBtn(T.specs[s - 1][0], T.specs[s - 1][1], E.stats(t.kind, 3, s).cost, s, s === 1 ? 'Q' : 'E')) : next ? [upBtn(`Stufe ${t.level + 1}`, 'Ausbauen', next.cost, 0, 'U')] : [];
    const icon = el('canvas', { ariaHidden: 'true' });
    const prio = el('select', { onchange: (e) => { E.setPriority(h, selected, e.target.selectedIndex); changed(); } }, ...PRIOS.map((p) => el('option', { textContent: p })));
    $('inspect').replaceChildren(
      el('div', { className: 'top' }, icon, el('div', {}, el('h2', { textContent: name }), el('p', { textContent: max ? `${T.name}, voll ausgebaut` : `Stufe ${t.level} von 3` })), el('button', { className: 'icon', ariaLabel: 'Schließen', innerHTML: '<svg><use href="#i-close"/></svg>', onclick: () => select(-1) })),
      el('table', { className: 'values' }, el('tbody', {}, ...rowsFor(now, next).map(([a, b, c]) => el('tr', {}, el('td', { textContent: a }), el('td', {}, b, ...(c ? [' → ', el('em', { textContent: c })] : [])))), el('tr', {}, el('td', { textContent: 'Abschüsse' }), el('td', { id: 'tKills' })), el('tr', {}, el('td', { textContent: 'Schaden gesamt' }), el('td', { id: 'tDealt' })))),
      ...ups, ...(t.kind === 2 ? [] : [el('label', {}, 'Ziel zuerst', prio)]), el('button', { className: 'sell', id: 'bSell', onclick: sell }));
    R.icon(icon, 'tower', t.kind);
  }
  const sel = $('inspect').querySelector('select'); if (sel) sel.selectedIndex = t.prio;
  $('tKills').textContent = num(t.kills); $('tDealt').textContent = num(t.dealt); $('bSell').textContent = `Verkaufen für ${num(t.sell)}`;
  $('inspect').querySelectorAll('.up').forEach((b) => b.classList.toggle('poor', hud.cash < b.cost));
}
function put(id, v) { if (shown[id] === v) return false; const first = shown[id] === undefined; shown[id] = v; $(id).textContent = num(v); return !first; }
function renderHud() {
  if (put('lives', hud.lives)) { const n = $('lives').parentNode; n.classList.remove('bump'); void n.offsetWidth; n.classList.add('bump'); }
  $('lives').parentNode.classList.toggle('low', hud.lives <= hud.maxLives * .3);
  const money = put('cash', hud.cash); put('wave', hud.wave); put('score', hud.score);
  const of = hud.wave > 30 ? 'endlos' : '/ 30'; if (shown.of !== of) $('waveOf').textContent = shown.of = of;
  const state = `${hud.active}${hud.canCall}${hud.wave}${hud.auto}`;
  if (money || shown.state !== state) { shown.state = state; renderPanel(); }
  $('boss').hidden = hud.boss < 0; if (hud.boss >= 0) $('boss').querySelector('i').style.transform = `scaleX(${hud.boss})`;
}

// ---------- Schleife ----------
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(.1, (now - lastT) / 1000 || 0); lastT = now;
  if (!h || !$('menu').hidden) return;
  if (!paused) {
    acc += dt * speed; const steps = Math.floor(acc * 60); acc -= steps / 60;
    if (steps) {
      const wasActive = hud.active;
      if (steps > 1) E.tick(h, steps - 1);
      const before = E.enemies(h); E.tick(h, 1); cur = E.enemies(h);
      prev = new Map(); for (let i = 0; i < before.length; i += 11) prev.set(before[i], [before[i + 2], before[i + 3]]);
      const won = hud.won; refresh(); flush();
      if (selected >= 0 && !taken.has(selected)) selected = -1;
      if (wasActive && !hud.active && !hud.over) { autosave(); if (!won && !hud.won) toast(`Welle ${hud.wave} abgewehrt.`, false, 1600); }
      if (map === 2 && kind >= 0) updateHover();
      if (!wasActive !== !hud.active) audio.setIntense(!!hud.active);
      if (!won && hud.won) { renderHud(); autosave(); setTimeout(() => result(true), 900); paused = true; }
      if (hud.over && !finished) { finished = true; renderHud(); setTimeout(() => result(false), 900); }
    }
  }
  renderHud(); if (selected >= 0) { const t = info(); if (t) renderInspect(t); }
  const s = selected >= 0 ? info() : null;
  R.draw({ enemies: cur, prev, alpha: paused ? 1 : acc * 60, towers, shots: E.shots(h), beams: E.beams(h), hud, taken, kind, hover, hoverCode, keyboard, selected,
    selRange: s ? E.stats(s.kind, s.level, s.spec).range : 0, selColor: s ? TOWERS[s.kind].color : '#ffffff', ghostRange: kind >= 0 ? E.stats(kind, 1).range : 0, showGrid: kind >= 0 }, paused ? 0 : dt * Math.min(speed, 2));
}
function fit() {
  const s = $('stage'), stacked = getComputedStyle($('game').querySelector('main')).flexDirection === 'column';
  R.resize(s.clientWidth, stacked ? Math.min(innerHeight * .5, s.clientWidth * H / W + 1) : s.clientHeight);
}

// ---------- Eingabe ----------
function wire() {
  const f = $('field');
  f.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; keyboard = false; const c = R.cellAt(e.clientX, e.clientY); if (c !== hover) { hover = c; updateHover(); } });
  f.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') hover = -1; });
  f.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    const c = R.cellAt(e.clientX, e.clientY); if (c < 0) return;
    keyboard = false;
    // Finger verdecken das Feld: erst zeigen, beim zweiten Tippen bauen.
    if (e.pointerType === 'touch' && kind >= 0 && !taken.has(c)) { hover = c; updateHover(); if (touchCell !== c) { touchCell = c; if (hoverCode === 'ok') toast('Noch einmal tippen zum Bauen.'); else refuse(hoverCode); return; } }
    act(c, e.shiftKey); if (e.pointerType === 'touch') hover = -1;
  });
  // Nach einem Mausklick auf einen Knopf gehört die Tastatur wieder dem Spiel (Leertaste = Welle).
  $('game').addEventListener('click', (e) => { if (e.detail && e.target.closest('button') && $('dialog').hidden && $('menu').hidden) f.focus({ preventScroll: true }); });
  f.addEventListener('contextmenu', (e) => { e.preventDefault(); kind = -1; select(-1); });
  addEventListener('keydown', (e) => {
    if (!$('dialog').hidden) { if (e.key === 'Escape' && dialogClose) { const fn = dialogClose; closeDialog(); fn(); } return; }
    if (!$('menu').hidden || e.ctrlKey || e.metaKey || e.altKey || e.target.tagName === 'SELECT') return;
    const k = e.key.length === 1 ? e.key.toLowerCase() : e.key, onField = e.target === f || e.target === document.body;
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[k];
    if (step && onField) { e.preventDefault(); keyboard = true; const c = hover < 0 ? 6 * W + 11 : hover + step; if (c >= 0 && c < W * H && !(Math.abs(step) === 1 && hover >= 0 && Math.floor(c / W) !== Math.floor(hover / W))) hover = c; updateHover(); return; }
    if (k === 'Enter' && onField && hover >= 0) { act(hover, e.shiftKey); return; }
    if (k === ' ') { if (e.target.tagName === 'BUTTON') return; e.preventDefault(); if (!e.repeat) callWave(); return; }
    if (e.repeat) return;
    if (k === 'Escape') { if (kind >= 0 || selected >= 0) { kind = -1; select(-1); } else pauseMenu(); return; }
    if (k >= '1' && k <= '6') pick(+k - 1);
    const t = selected >= 0 ? info() : null;
    const keys = { p: togglePause, f: () => setSpeed(speed % 3 + 1), a: toggleAuto, m: () => togglePref('sound'), n: () => togglePref('music'), u: () => t && t.level < 3 && upgrade(), q: () => t && t.level === 3 && !t.spec && upgrade(1), e: () => t && t.level === 3 && !t.spec && upgrade(2), x: sell, Delete: sell, t: () => { if (t && t.kind !== 2) { E.setPriority(h, selected, (t.prio + 1) % 5); changed(); } } };
    keys[k]?.();
  });
  $('b-menu').onclick = pauseMenu; $('b-sound').onclick = () => togglePref('sound'); $('b-music').onclick = () => togglePref('music');
  $('b-wave').onclick = callWave; $('b-pause').onclick = togglePause; $('b-auto').onclick = toggleAuto; $('b-start').onclick = start; $('b-continue').onclick = resume;
  $('speed').onclick = (e) => { if (e.target.dataset.s) setSpeed(+e.target.dataset.s); };
  document.addEventListener('visibilitychange', () => { audio.suspend(document.hidden); if (document.hidden && h && $('menu').hidden && $('dialog').hidden && hud.active) pauseMenu(); });
  new ResizeObserver(() => { if (h) fit(); }).observe($('stage')); addEventListener('resize', () => { if (h) fit(); });
}
function buildUi() {
  TOWERS.forEach((t, k) => { const cost = E.stats(k, 1).cost, b = el('button', { className: 'buy', onclick: () => pick(k) }, el('canvas', { ariaHidden: 'true' }), el('b', { textContent: t.name }), el('span', { textContent: num(cost) }), el('kbd', { textContent: k + 1 })); b.cost = cost; b.style.setProperty('--c', t.color); $('shop').append(b); });
  $('shop').append(el('p', { id: 'shopInfo' }));
  MAPS.forEach((m, i) => {
    const cv = el('canvas', { width: 480, height: 280, ariaHidden: 'true' }), t = E.map(i), tmp = E.create(i, 1, 1), n = [...t].filter((x) => x === 'S').length;
    paintMap(cv.getContext('2d'), 20, t, Array.from({ length: n }, (_, l) => E.path(tmp, l))); E.free(tmp);
    const b = el('button', { className: 'map', onclick: () => { map = i; paintMenu(); } }, cv, el('div', {}, el('b', { textContent: m.name }), el('p', { textContent: m.desc }))); b.setAttribute('role', 'radio');
    b.onkeydown = (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: 2, ArrowUp: 2 }[e.key]; if (d) { e.preventDefault(); map = (i + d) % 3; paintMenu(); $('maps').children[map].focus(); } };
    $('maps').append(b);
  });
  DIFFS.forEach((d, i) => $('diffs').append(el('button', { textContent: d, onclick: () => { diff = i; paintMenu(); } })));
}

try {
  const embedded = document.getElementById('wasm');
  const bytes = embedded ? Uint8Array.from(atob(embedded.textContent.trim()), (c) => c.charCodeAt(0)) : await (await fetch('td.wasm')).arrayBuffer();
  E = await loadEngine(bytes); R = new Renderer($('field')); Object.assign(audio.prefs, store.get('prefs', {}));
  buildUi(); wire(); syncPrefs(); showMenu(false); $('game').inert = true;
  $('shop').querySelectorAll('canvas').forEach((c, k) => R.icon(c, 'tower', k));
  requestAnimationFrame(frame);
} catch (err) {
  console.error(err);
  $('menu').replaceChildren(el('p', { className: 'fail', textContent: 'Das Spiel konnte nicht geladen werden. Dein Browser braucht WebAssembly mit SIMD: Aktualisiere Chrome, Edge, Firefox oder Safari und lade die Seite neu.' }));
}
