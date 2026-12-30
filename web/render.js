// Zeichnet Momentaufnahmen aus dem Blood-Modul. Entscheidet nichts über das Spiel.
import { W, H } from './engine.js';
import { TOWERS, ENEMIES } from './text.js';
const TAU = Math.PI * 2, RED = '#ff3b55';
const SIZE = [0.27, 0.25, 0.37, 0.17, 0.3, 0.29, 0.33, 0.62];
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const at = (c) => [c % W + 0.5, Math.floor(c / W) + 0.5];
const rgba = (hex, a) => `rgba(${parseInt(hex.slice(1, 3), 16)},${parseInt(hex.slice(3, 5), 16)},${parseInt(hex.slice(5, 7), 16)},${a})`;
const poly = (c, n, r, rot = 0, squash = 1) => {
  c.beginPath();
  for (let i = 0; i < n; i++) { const a = rot + i / n * TAU; c.lineTo(Math.cos(a) * r, Math.sin(a) * r * squash); }
  c.closePath();
};

// Einheit ist eine Kachel, Blickrichtung nach rechts.
function enemyShape(c, kind) {
  const col = ENEMIES[kind].color, r = SIZE[kind];
  c.lineWidth = 0.045; c.lineJoin = 'round'; c.strokeStyle = col; c.fillStyle = rgba(col, 0.28);
  const both = () => { c.fill(); c.stroke(); };
  if (kind === 0) { c.beginPath(); c.moveTo(r, 0); c.lineTo(-r * .7, r * .8); c.lineTo(-r * .35, 0); c.lineTo(-r * .7, -r * .8); c.closePath(); both(); }
  if (kind === 1) { c.beginPath(); c.moveTo(r * 1.25, 0); c.lineTo(-r * .4, r * .5); c.lineTo(-r * 1.1, 0); c.lineTo(-r * .4, -r * .5); c.closePath(); both(); c.beginPath(); c.moveTo(-r * 1.2, r * .55); c.lineTo(-r * 1.7, r * .55); c.moveTo(-r * 1.2, -r * .55); c.lineTo(-r * 1.7, -r * .55); c.stroke(); }
  if (kind === 2) { c.lineWidth = 0.07; poly(c, 6, r); both(); c.lineWidth = 0.04; poly(c, 6, r * .5); c.stroke(); }
  if (kind === 3) { c.beginPath(); c.arc(0, 0, r * .75, 0, TAU); c.fillStyle = rgba(col, .6); both(); }
  if (kind === 4) { for (const [x, y] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { c.beginPath(); c.moveTo(0, 0); c.lineTo(x * r * .7, y * r * .7); c.stroke(); c.beginPath(); c.arc(x * r * .75, y * r * .75, r * .38, 0, TAU); both(); } poly(c, 4, r * .45); c.fillStyle = col; c.fill(); }
  if (kind === 5) { c.beginPath(); c.arc(0, 0, r, 0, TAU); both(); c.lineWidth = 0.09; c.beginPath(); c.moveTo(-r * .5, 0); c.lineTo(r * .5, 0); c.moveTo(0, -r * .5); c.lineTo(0, r * .5); c.stroke(); }
  if (kind === 6) { poly(c, 5, r); both(); poly(c, 5, r * .45); c.fillStyle = col; c.fill(); }
  if (kind === 7) {
    c.lineWidth = 0.07; c.beginPath();
    for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, q = i % 2 ? r * .72 : r; c.lineTo(Math.cos(a) * q, Math.sin(a) * q); }
    c.closePath(); both(); c.beginPath(); c.arc(0, 0, r * .42, 0, TAU); c.fillStyle = '#2a0610'; both();
    c.beginPath(); c.arc(r * .12, 0, r * .16, 0, TAU); c.fillStyle = '#fff'; c.fill();
  }
}
function towerBase(c, kind, level, spec) {
  const col = TOWERS[kind].color;
  c.lineWidth = 0.04; c.fillStyle = '#1b1726'; c.strokeStyle = rgba(col, spec ? 1 : .55);
  poly(c, 8, .44, TAU / 16); c.fill(); c.stroke();
  if (spec) { c.lineWidth = .025; poly(c, 8, .36, TAU / 16); c.stroke(); }
  c.fillStyle = col;
  if (!spec) for (let i = 0; i < level; i++) { c.beginPath(); c.arc((i - (level - 1) / 2) * .14, .36, .035, 0, TAU); c.fill(); }
}
function turret(c, kind, level, spec) {
  const col = TOWERS[kind].color;
  c.lineWidth = 0.045; c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.fillStyle = rgba(col, .25);
  const box = (x, y, w, h) => { c.beginPath(); c.rect(x, y, w, h); c.fill(); c.stroke(); };
  const disc = (r) => { c.beginPath(); c.arc(0, 0, r, 0, TAU); c.fill(); c.stroke(); };
  if (kind === 0) { const n = spec === 1 ? 3 : level > 1 || spec ? 2 : 1; for (let i = 0; i < n; i++) box(.06, (i - (n - 1) / 2) * .12 - .035, spec === 2 ? .3 : .36, .07); disc(.16); }
  if (kind === 1) { const w = spec === 1 ? .28 : .16 + level * .02; box(0, -w / 2, spec === 1 ? .28 : .38, w); disc(.19); if (spec === 2) { c.fillStyle = '#ff7a2f'; c.beginPath(); c.arc(0, 0, .08, 0, TAU); c.fill(); } }
  if (kind === 2) { const n = spec ? 8 : 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, l = .2 + level * .035; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * l, Math.sin(a) * l); c.moveTo(Math.cos(a - .3) * l * .8, Math.sin(a - .3) * l * .8); c.lineTo(Math.cos(a) * l * .55, Math.sin(a) * l * .55); c.lineTo(Math.cos(a + .3) * l * .8, Math.sin(a + .3) * l * .8); c.stroke(); } }
  if (kind === 3) { disc(.25); disc(.15); c.fillStyle = col; c.beginPath(); c.arc(0, 0, .05 + level * .015, 0, TAU); c.fill(); if (spec) for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .78; c.beginPath(); c.moveTo(Math.cos(a) * .25, Math.sin(a) * .25); c.lineTo(Math.cos(a) * .35, Math.sin(a) * .35); c.stroke(); } }
  if (kind === 4) { if (spec === 1) { poly(c, 3, .27); } else { c.beginPath(); c.moveTo(.34, 0); c.lineTo(-.14, .18); c.lineTo(-.14, -.18); c.closePath(); } c.fill(); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(.02, 0, .05 + level * .012, 0, TAU); c.fill(); }
  if (kind === 5) { box(0, -.03, .43, .06); if (spec === 1) { box(.02, -.12, .34, .04); box(.02, .08, .34, .04); } poly(c, 4, .19); c.fill(); c.stroke(); }
}

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas; this.c = canvas.getContext('2d', { alpha: false });
    this.sprites = new Map(); this.parts = []; this.rings = []; this.lines = []; this.texts = [];
    this.shake = 0; this.flash = 0; this.t = 0; this.kick = new Map(); this.S = 40;
  }
  resize(w, h) {
    const dpr = Math.min(devicePixelRatio || 1, 2), s = Math.max(8, Math.floor(Math.min(w / W, h / H) * dpr));
    if (s === this.S && this.canvas.width === s * W) return;
    this.S = s; this.canvas.width = s * W; this.canvas.height = s * H;
    this.canvas.style.width = `${s * W / dpr}px`; this.canvas.style.height = `${s * H / dpr}px`;
    this.sprites.clear(); if (this.tiles) this.setMap(this.tiles, this.paths);
  }
  cellAt(clientX, clientY) {
    const r = this.canvas.getBoundingClientRect();
    const x = Math.floor((clientX - r.left) / r.width * W), y = Math.floor((clientY - r.top) / r.height * H);
    return x < 0 || y < 0 || x >= W || y >= H ? -1 : y * W + x;
  }
  reset() { this.parts.length = this.rings.length = this.lines.length = this.texts.length = 0; this.shake = this.flash = 0; this.kick.clear(); }
  sprite(key, size, draw, glow) {
    let s = this.sprites.get(key);
    if (!s) {
      const px = Math.ceil(size * this.S); s = document.createElement('canvas'); s.width = s.height = px;
      const c = s.getContext('2d'); c.translate(px / 2, px / 2); c.scale(this.S, this.S);
      if (glow) { c.shadowColor = glow; c.shadowBlur = this.S * .22; }
      draw(c); this.sprites.set(key, s);
    }
    return s;
  }
  blit(img, x, y, ang = 0, scale = 1) {
    const { c, S } = this; c.setTransform(Math.cos(ang) * scale, Math.sin(ang) * scale, -Math.sin(ang) * scale, Math.cos(ang) * scale, x * S + this.ox, y * S + this.oy);
    c.drawImage(img, -img.width / 2, -img.height / 2); c.setTransform(1, 0, 0, 1, this.ox, this.oy);
  }
  icon(canvas, type, kind) {
    const dpr = Math.min(devicePixelRatio || 1, 2), px = canvas.clientWidth * dpr || 72; canvas.width = canvas.height = px;
    const c = canvas.getContext('2d'); c.translate(px / 2, px / 2);
    if (type === 'tower') { c.scale(px, px); towerBase(c, kind, 0, 0); c.rotate(-.6); turret(c, kind, 1, 0); }
    else { const k = px / (SIZE[kind] * 2.9); c.scale(k, k); enemyShape(c, kind); }
  }
  setPaths(paths) { this.paths = paths; }
  // Der unbewegte Hintergrund wird einmal gezeichnet und danach nur kopiert.
  setMap(tiles, paths) {
    this.tiles = tiles; this.paths = paths;
    const { S } = this, b = this.back = document.createElement('canvas'); b.width = S * W; b.height = S * H;
    paintMap(b.getContext('2d'), S, tiles, paths);
  }

  handle(ev, sound) {
    for (let i = 0; i < ev.length; i += 6) {
      const [k, x, y, a, b, d] = ev.subarray(i, i + 6);
      if (k === 1) { this.kick.set(Math.floor(y) * W + Math.floor(x), .12); sound(a === 1 ? 'cannon' : 'blaster'); this.burst(x + Math.cos(b) * .42, y + Math.sin(b) * .42, TOWERS[a].color, 2, 1.5, .15); }
      if (k === 2) this.burst(x, y, TOWERS[a].color, 3, 2, .2);
      if (k === 3) { const col = d === 2 && b === 1 ? '#ff7a2f' : TOWERS[b].color; this.rings.push({ x, y, r: a, t: 0, len: .35, col, fill: true }); this.burst(x, y, col, 12, 4.5, .45); if (a > 1.9) this.jolt(.08); sound('boom'); }
      if (k === 4) { const boss = a === 7; this.burst(x, y, ENEMIES[a].color, boss ? 90 : a === 3 ? 5 : 12, boss ? 8 : 3.5, boss ? 1.1 : .5); if (b >= 10) this.texts.push({ x, y, s: `+${b}`, t: 0, col: '#ffc857' }); if (boss) { this.jolt(.5); this.rings.push({ x, y, r: 3.5, t: 0, len: .8, col: '#ffffff' }); } sound(boss ? 'bossDeath' : 'death'); }
      if (k === 5) { this.lines.push({ x, y, x2: a, y2: b, t: 0, len: .16, col: TOWERS[3].color, zig: true, w: d === 2 ? .09 : .06 }); this.burst(a, b, TOWERS[3].color, 2, 2, .2); sound('arc'); }
      if (k === 6) { this.rings.push({ x, y, r: a, t: 0, len: .5, col: TOWERS[2].color, fill: true }); sound('frost'); }
      if (k === 7) { const crit = d >= 10; this.lines.push({ x, y, x2: a, y2: b, t: 0, len: .28, col: crit ? '#ffc857' : TOWERS[5].color, w: d % 10 === 1 ? .16 : .07 }); this.kick.set(Math.floor(y) * W + Math.floor(x), .2); this.burst(a, b, crit ? '#ffc857' : '#ffffff', crit ? 12 : 5, 4, .3); sound('sniper'); }
      if (k === 8) { this.flash = 1; this.jolt(.3); this.rings.push({ x, y, r: 2, t: 0, len: .6, col: RED }); this.texts.push({ x: x - .6, y: y - .5, s: `−${a}`, t: 0, col: RED, big: true }); sound('leak'); }
      if (k === 9) { this.rings.push({ x, y, r: a, t: 0, len: .6, col: '#ffffff', fill: true }); sound('emp'); }
      if (k === 10) sound(d ? 'bossWave' : 'wave');
      if (k === 11) sound('clear');
      if (k === 12) { this.rings.push({ x, y, r: .9, t: 0, len: .35, col: TOWERS[a].color }); sound('build'); }
      if (k === 13) { this.rings.push({ x, y, r: 1.2, t: 0, len: .5, col: TOWERS[a].color, fill: true }); this.burst(x, y, TOWERS[a].color, 16, 3, .6); sound('upgrade'); }
      if (k === 14) { this.texts.push({ x, y, s: `+${a}`, t: 0, col: '#ffc857' }); sound('sell'); }
      if (k === 15) sound('over');
      if (k === 16) sound('win');
      if (k === 17) this.rings.push({ x, y, r: a, t: 0, len: .5, col: '#ffc9d2' });
    }
  }
  jolt(v) { if (!calm.matches) this.shake = Math.max(this.shake, v); }
  burst(x, y, col, n, v, len) {
    if (calm.matches) n = Math.ceil(n / 4);
    for (let i = 0; i < n && this.parts.length < 900; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random() * .7); this.parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q, t: 0, len: len * (.6 + Math.random() * .6), col }); }
  }

  draw(v, dt) {
    const { c, S } = this; this.t += dt;
    this.shake = Math.max(0, this.shake - dt * 1.2); this.flash = Math.max(0, this.flash - dt * 2.5);
    this.ox = (Math.random() - .5) * this.shake * S * .5; this.oy = (Math.random() - .5) * this.shake * S * .5;
    c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = '#0c0a12'; c.fillRect(0, 0, S * W, S * H);
    c.setTransform(1, 0, 0, 1, this.ox, this.oy); c.drawImage(this.back, 0, 0);
    this.flow(); this.gates(v);
    if (v.showGrid) this.sites(v);
    this.towers(v); this.enemies(v); this.shots(v); this.effects(dt); this.cursor(v);
    if (this.flash > 0) { c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = rgba(RED, this.flash * .16); c.fillRect(0, 0, S * W, S * H); }
  }
  trace(path) { const { c, S } = this; c.beginPath(); path.forEach((p, i) => { const [x, y] = at(p); i ? c.lineTo(x * S, y * S) : c.moveTo(x * S, y * S); }); }
  flow() {
    const { c, S } = this; c.lineCap = 'round'; c.lineJoin = 'round'; c.lineWidth = S * .07; c.strokeStyle = rgba(RED, .5);
    c.setLineDash([S * .16, S * .84]); c.lineDashOffset = -this.t * S * 1.3;
    for (const p of this.paths) { this.trace(p); c.stroke(); }
    c.setLineDash([]);
  }
  gates(v) {
    const { c, S } = this, beat = Math.pow(Math.max(0, Math.sin(this.t * (v.hud.active ? 4.4 : 2.2))), 6);
    for (const p of this.paths) { const [x, y] = at(p[0]); c.strokeStyle = rgba(RED, .8); c.lineWidth = S * .05; for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(x * S, y * S, S * (.16 + i * .13), this.t * (1 + i * .4), this.t * (1 + i * .4) + 4.2); c.stroke(); } }
    const [x, y] = at(this.paths[0][this.paths[0].length - 1]), hurt = 1 - v.hud.lives / v.hud.maxLives;
    const core = this.sprite('core', 2.2, (g) => { g.fillStyle = '#ffe3e7'; g.strokeStyle = RED; g.lineWidth = .06; poly(g, 6, .2, .52); g.fill(); poly(g, 6, .33, .52); g.stroke(); }, RED);
    this.blit(core, x, y, 0, 1 + beat * .14);
    c.strokeStyle = '#ffe3e7'; c.lineWidth = S * .06; c.beginPath(); c.arc(x * S, y * S, S * .45, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - hurt)); c.stroke();
  }
  sites(v) {
    const { c, S } = this; c.fillStyle = rgba(TOWERS[v.kind].color, .07);
    for (let i = 0; i < W * H; i++) if ((this.tiles[i] === '.' || this.tiles[i] === '_') && !v.taken.has(i)) c.fillRect((i % W) * S + S * .08, Math.floor(i / W) * S + S * .08, S * .84, S * .84);
  }
  towers(v) {
    const { c, S } = this, t = v.towers;
    for (let i = 0; i < t.length; i += 12) {
      const [cell, kind, level, spec, ang, cd, stun, heat] = t.subarray(i, i + 8), [x, y] = at(cell), id = `${kind}${level}${spec}`;
      this.blit(this.sprite('b' + id, 1.1, (g) => towerBase(g, kind, level, spec)), x, y);
      let k = this.kick.get(cell) ?? 0;
      const spin = kind === 2 ? this.t * .5 : kind === 3 ? 0 : ang;
      if (stun) c.globalAlpha = .4;
      this.blit(this.sprite('t' + id, 1.5, (g) => turret(g, kind, level, spec), TOWERS[kind].color), x - Math.cos(ang) * k, y - Math.sin(ang) * k, spin, kind === 3 ? 1 + (1 - cd) * .12 : 1 + heat * .15);
      c.globalAlpha = 1;
      if (k > 0) { k -= .012; k > 0 ? this.kick.set(cell, k) : this.kick.delete(cell); }
      if (stun) { c.strokeStyle = '#fff'; c.lineWidth = S * .03; for (let n = 0; n < 2; n++) this.zig(x - .35, y + (Math.random() - .5) * .6, x + .35, y + (Math.random() - .5) * .6); }
    }
  }
  enemies(v) {
    const { c, S } = this, e = v.enemies;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < e.length; i += 11) {
      const kind = e[i + 1]; if ((kind === 4) !== (pass === 1)) continue;
      const p = v.prev.get(e[i]), x = p ? p[0] + (e[i + 2] - p[0]) * v.alpha : e[i + 2], y = p ? p[1] + (e[i + 3] - p[1]) * v.alpha : e[i + 3], r = SIZE[kind];
      if (kind === 4) { c.fillStyle = 'rgba(0,0,0,.4)'; c.beginPath(); c.ellipse(x * S, (y + .4) * S, S * .22, S * .1, 0, 0, TAU); c.fill(); }
      if (e[i + 7] > 0) { c.fillStyle = rgba(TOWERS[2].color, .2); c.beginPath(); c.arc(x * S, y * S, S * (r + .08), 0, TAU); c.fill(); }
      const spin = kind === 7 ? this.t * .8 : kind === 5 ? 0 : kind === 4 ? this.t * 3 : e[i + 4];
      this.blit(this.sprite('e' + kind, r * 2 + .9, (g) => enemyShape(g, kind), ENEMIES[kind].color), x, y, spin);
      if (e[i + 6] > 0) { c.strokeStyle = rgba('#d9a2ff', .4 + e[i + 6] * .6); c.lineWidth = S * .045; c.beginPath(); c.arc(x * S, y * S, S * (r + .1), 0, TAU * e[i + 6]); c.stroke(); }
      if (e[i + 8]) { c.strokeStyle = '#fff'; c.lineWidth = S * .04; c.strokeRect((x - r) * S, (y - r) * S, r * 2 * S, r * 2 * S); }
      if (e[i + 10]) { c.strokeStyle = TOWERS[2].color; c.lineWidth = S * .03; c.beginPath(); c.moveTo((x - r * .6) * S, (y - r * .4) * S); c.lineTo(x * S, y * S); c.lineTo((x - r * .1) * S, (y + r * .7) * S); c.moveTo(x * S, y * S); c.lineTo((x + r * .6) * S, (y - r * .1) * S); c.stroke(); }
      if (e[i + 9] && Math.random() < .35) this.burst(x, y, '#ff7a2f', 1, 1.2, .4);
      if (e[i + 5] < .999 && kind !== 7) { const w = r * 2 + .08; c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect((x - w / 2) * S, (y - r - .2) * S, w * S, S * .075); c.fillStyle = e[i + 5] > .4 ? '#ffe3e7' : '#ffc857'; c.fillRect((x - w / 2) * S, (y - r - .2) * S, w * S * e[i + 5], S * .075); }
    }
  }
  shots(v) {
    const { c, S } = this, s = v.shots, b = v.beams; c.lineCap = 'round';
    for (let i = 0; i < s.length; i += 5) {
      const [k, x, y, a] = s.subarray(i, i + 4), col = TOWERS[k].color;
      if (k === 1) this.blit(this.sprite('shell', .7, (g) => { g.fillStyle = col; g.beginPath(); g.arc(0, 0, .1, 0, TAU); g.fill(); }, col), x, y);
      else { c.strokeStyle = col; c.lineWidth = S * .06; c.beginPath(); c.moveTo(x * S, y * S); c.lineTo((x - Math.cos(a) * .28) * S, (y - Math.sin(a) * .28) * S); c.stroke(); }
    }
    c.globalCompositeOperation = 'lighter';
    for (let i = 0; i < b.length; i += 6) {
      const heat = b[i + 4], hum = 1 + Math.sin(this.t * 40) * .12;
      for (const [w, col] of [[.2 + heat * .22, rgba(TOWERS[4].color, .22)], [.05 + heat * .07, TOWERS[4].color], [.02 + heat * .03, '#ffffff']]) { c.strokeStyle = col; c.lineWidth = S * w * hum; c.beginPath(); c.moveTo(b[i] * S, b[i + 1] * S); c.lineTo(b[i + 2] * S, b[i + 3] * S); c.stroke(); }
      if (Math.random() < .3) this.burst(b[i + 2], b[i + 3], TOWERS[4].color, 1, 2.5, .25);
    }
    c.globalCompositeOperation = 'source-over';
  }
  zig(x, y, x2, y2) {
    const { c, S } = this, n = Math.max(3, Math.ceil(Math.hypot(x2 - x, y2 - y) * 4)); c.beginPath(); c.moveTo(x * S, y * S);
    for (let i = 1; i < n; i++) c.lineTo((x + (x2 - x) * i / n + (Math.random() - .5) * .22) * S, (y + (y2 - y) * i / n + (Math.random() - .5) * .22) * S);
    c.lineTo(x2 * S, y2 * S); c.stroke();
  }
  effects(dt) {
    const { c, S } = this, age = (list) => { let n = 0; for (const o of list) { o.t += dt; if (o.t < (o.len ?? .9)) list[n++] = o; } list.length = n; };
    [this.rings, this.lines, this.parts, this.texts].forEach(age);
    c.globalCompositeOperation = 'lighter';
    for (const o of this.rings) { const k = o.t / o.len, r = o.r * (1 - (1 - k) ** 3); c.beginPath(); c.arc(o.x * S, o.y * S, r * S, 0, TAU); if (o.fill) { c.fillStyle = rgba(o.col, .16 * (1 - k)); c.fill(); } c.strokeStyle = rgba(o.col, .8 * (1 - k)); c.lineWidth = S * .06 * (1 - k * .5); c.stroke(); }
    for (const o of this.lines) { const k = 1 - o.t / o.len; for (const [w, a] of [[3.2, .25], [1, 1]]) { c.strokeStyle = rgba(o.col, k * a); c.lineWidth = S * o.w * w * k; if (o.zig) this.zig(o.x, o.y, o.x2, o.y2); else { c.beginPath(); c.moveTo(o.x * S, o.y * S); c.lineTo(o.x2 * S, o.y2 * S); c.stroke(); } } }
    for (const o of this.parts) { o.x += o.vx * dt; o.y += o.vy * dt; o.vx *= 1 - 3 * dt; o.vy *= 1 - 3 * dt; const k = 1 - o.t / o.len, q = S * .075 * k; c.fillStyle = o.col; c.globalAlpha = k; c.fillRect(o.x * S - q / 2, o.y * S - q / 2, q, q); }
    c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; c.textAlign = 'center';
    for (const o of this.texts) { c.globalAlpha = Math.min(1, (0.9 - o.t) * 3); c.font = `700 ${S * (o.big ? .7 : .36)}px "Chakra Petch", sans-serif`; c.fillStyle = o.col; c.fillText(o.s, o.x * S, (o.y - .3 - o.t * .8) * S); }
    c.globalAlpha = 1;
  }
  circle(cell, r, col) { const { c, S } = this, [x, y] = at(cell); c.beginPath(); c.arc(x * S, y * S, r * S, 0, TAU); c.fillStyle = rgba(col, .07); c.fill(); c.strokeStyle = rgba(col, .75); c.lineWidth = S * .035; c.stroke(); }
  cursor(v) {
    const { c, S } = this;
    if (v.selected >= 0) { this.circle(v.selected, v.selRange, v.selColor); const [x, y] = at(v.selected); c.strokeStyle = '#fff'; c.lineWidth = S * .04; c.strokeRect((x - .5) * S, (y - .5) * S, S, S); }
    if (v.hover < 0) return;
    const [x, y] = at(v.hover);
    if (v.kind >= 0) {
      const ok = v.hoverCode === 'ok', col = ok ? TOWERS[v.kind].color : RED;
      this.circle(v.hover, v.ghostRange, col); c.globalAlpha = ok ? .85 : .4;
      this.blit(this.sprite(`b${v.kind}10`, 1.1, (g) => towerBase(g, v.kind, 1, 0)), x, y);
      this.blit(this.sprite(`t${v.kind}10`, 1.5, (g) => turret(g, v.kind, 1, 0), TOWERS[v.kind].color), x, y, -Math.PI / 2); c.globalAlpha = 1;
      if (!ok) { c.strokeStyle = RED; c.lineWidth = S * .08; c.beginPath(); c.moveTo((x - .3) * S, (y - .3) * S); c.lineTo((x + .3) * S, (y + .3) * S); c.moveTo((x + .3) * S, (y - .3) * S); c.lineTo((x - .3) * S, (y + .3) * S); c.stroke(); }
    } else if (v.taken.has(v.hover) || v.keyboard) { c.strokeStyle = rgba('#ffffff', .5); c.lineWidth = S * .03; c.strokeRect((x - .5) * S, (y - .5) * S, S, S); }
  }
}

export function paintMap(c, S, tiles, paths) {
  c.fillStyle = '#0c0a12'; c.fillRect(0, 0, S * W, S * H);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < W * H; i++) {
    const x = i % W, y = Math.floor(i / W), t = tiles[i];
    if (t === '.') { c.fillStyle = (x + y) % 2 ? '#16131f' : '#181522'; c.fillRect(x * S + S * .03, y * S + S * .03, S * .94, S * .94); }
    if (t === '_') { c.fillStyle = '#130f1a'; c.fillRect(x * S, y * S, S, S); c.fillStyle = '#3a2f49'; c.fillRect((x + .5) * S - S * .03, (y + .5) * S - S * .03, S * .06, S * .06); }
    if (t === '#') {
      const pts = [...Array(7)].map((_, n) => { const a = n / 7 * TAU, r = .34 + rnd() * .16; return [(x + .5 + Math.cos(a) * r) * S, (y + .5 + Math.sin(a) * r) * S]; });
      c.fillStyle = '#221c2e'; c.strokeStyle = '#3b3150'; c.lineWidth = S * .025; c.beginPath(); pts.forEach((p) => c.lineTo(...p)); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); for (const n of [0, 2, 5]) { c.moveTo((x + .45) * S, (y + .42) * S); c.lineTo(...pts[n]); } c.stroke();
    }
  }
  const open = tiles.includes('_'), line = (p) => { c.beginPath(); p.forEach((q, i) => { const [x, y] = at(q); i ? c.lineTo(x * S, y * S) : (c.moveTo((x - 1) * S, y * S), c.lineTo(x * S, y * S)); }); c.stroke(); };
  c.lineCap = c.lineJoin = 'round';
  if (open) { c.fillStyle = '#2a0b14'; for (let i = 0; i < W * H; i++) if ('S=E'.includes(tiles[i])) c.fillRect((i % W) * S, Math.floor(i / W) * S, S, S); return; }
  c.save(); c.shadowColor = RED; c.shadowBlur = S * .35; c.strokeStyle = '#d92c45'; c.lineWidth = S * .9; paths.forEach(line); c.restore();
  c.strokeStyle = '#1d0a12'; c.lineWidth = S * .82; paths.forEach(line);
  c.strokeStyle = '#2b0d18'; c.lineWidth = S * .5; paths.forEach(line);
}
