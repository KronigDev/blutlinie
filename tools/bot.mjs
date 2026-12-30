// Spielt ganze Partien gegen das echte WASM. `node tools/bot.mjs [strategie] [karte] [grad]`
// Statt eines Namens geht auch ein eigener Bauplan wie 0,0,2,5; dazu --spec=121212 (je Turmart 1 oder 2) und --seed=7.
import { readFileSync } from 'node:fs';
import { loadEngine, W, H } from '../web/engine.js';
const e = await loadEngine(readFileSync(new URL('../web/td.wasm', import.meta.url)));
const [strat, map, diff] = [process.argv[2] ?? 'mix', +(process.argv[3] ?? 0), +(process.argv[4] ?? 1)];
const verbose = process.argv.includes('-v');
const opt = k => process.argv.find(a => a.startsWith(`--${k}=`))?.split('=')[1];
const specs = opt('spec') ?? (['mix', 'good'].includes(process.argv[2]) ? (process.argv[3] === '2' ? '222222' : '222122') : undefined), seed = +(opt('seed') ?? 7);
const MAXW = +(opt('max') ?? 45);
const PLANS = {
  passive: [], blaster: [0], cannon: [1], laser: [4], sniper: [5], tesla: [3],
  good: [0, 0, 2, 5, 3, 1, 5, 4, 3, 0, 5, 4, 1, 3, 2],
  mix: [0, 0, 1, 2, 3, 0, 4, 1, 5, 3, 2, 4, 0, 5, 3, 4],
};
const h = e.create(map, diff, seed), tiles = e.map(map), plan = PLANS[strat] ?? strat.split(',').map(Number);
// Bauplätze nach abgedeckter Weglänge bewerten, wie es ein aufmerksamer Mensch tut.
const cover = (cell, r) => {
  const cx = cell % W, cy = Math.floor(cell / W); let s = 0;
  for (const lane of [0, 1]) for (const p of new Set(e.path(h, lane)))
    if (Math.hypot(p % W - cx, Math.floor(p / W) - cy) <= r) s++;
  return s;
};
// Eigenes Distanzfeld, um einen Bauplatz auf offenem Feld vorab durchzuspielen.
const starts = [...tiles].flatMap((t, c) => t === 'S' ? [c] : []), goal = tiles.indexOf('E');
const DIRS = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[-1,-1],[1,-1]];
function route(block) {
  const free = [...tiles].map((t, c) => '=_SE'.includes(t) && !block.has(c));
  const dist = Array(W * H).fill(1e9), q = [goal]; dist[goal] = 0;
  const nb = c => DIRS.flatMap(([dx, dy], i) => {
    const x = c % W, y = Math.floor(c / W), X = x + dx, Y = y + dy;
    if (X < 0 || Y < 0 || X >= W || Y >= H || !free[Y * W + X]) return [];
    if (i > 3 && !(free[y * W + X] && free[Y * W + x])) return [];
    return [[Y * W + X, i > 3 ? 14 : 10]];
  });
  for (let k = 0; k < q.length; k++) for (const [m, w] of nb(q[k])) if (dist[q[k]] + w < dist[m]) { dist[m] = dist[q[k]] + w; q.push(m); }
  const cells = [];
  for (let c of starts) { if (dist[c] >= 1e9) return null; while (c !== goal) { cells.push(c); c = nb(c).reduce((a, [m, w]) => dist[m] + w < a[1] ? [m, dist[m] + w] : a, [goal, 1e9])[0]; } }
  return cells;
}
const covered = (cells, cell, r) => cells.filter(p => Math.hypot(p % W - cell % W, Math.floor(p / W) - Math.floor(cell / W)) <= r).length;
let n = 0; const spots = [];
function spend() {
  for (let guard = 0; guard < 60; guard++) {
    if (!plan.length) return;
    const cash = e.hud(h).cash, tw = e.towers(h);
    const list = []; for (let k = 0; k < tw.length; k += 12) list.push([tw[k], tw[k + 1], tw[k + 2], tw[k + 3]]);
    // Abwechselnd ausbauen und erweitern.
    const up = list.filter(t => !t[3]).sort((a, b) => b[2] - a[2])[0];
    const wantUp = up && list.length >= 4 && list.length > n * 0 + list.reduce((s, t) => s + (t[2] - 1) + (t[3] ? 1 : 0), 0) * 0.9;
    if (wantUp) {
      const spec = up[2] === 3 ? (specs ? +specs[up[1]] : 1 + (up[0] % 2)) : 0;
      if (e.upgrade(h, up[0], spec) !== 'ok') return; continue;
    }
    const kind = plan[n % plan.length], st = e.stats(kind, 1);
    if (cash < st.cost) return;
    let best = -1, bs = -1;
    if (map === 2) {
      const block = new Set(list.map(t => t[0]));
      for (let c = 0; c < W * H; c++) {
        if (tiles[c] !== '_' || block.has(c)) continue;
        const cells = route(new Set([...block, c])); if (!cells) continue;
        let s = covered(cells, c, st.range); for (const t of list) s += covered(cells, t[0], 2.8);
        if (s > bs && e.canBuild(h, kind, c) === 'ok') { bs = s; best = c; }
      }
    }
    if (best < 0) for (let c = 0; c < W * H; c++) {
      if (tiles[c] !== '.' && tiles[c] !== '_') continue;
      const s = cover(c, st.range); if (s > bs && e.canBuild(h, kind, c) === 'ok') { bs = s; best = c; }
    }
    if (best < 0) return;
    e.build(h, kind, best); n++;
  }
}
const log = []; let worst = 0, u;
for (;;) {
  spend(); u = e.hud(h);
  if (u.wave >= MAXW) break;
  e.callWave(h); let t = 0;
  do { const t0 = performance.now(); e.tick(h, 30); worst = Math.max(worst, (performance.now() - t0) / 30); t += .5; if (t % 4 === 0) spend(); e.events(h); u = e.hud(h); } while (u.active && !u.over && t < 400);
  log.push(`${u.wave}:${u.lives}`);
  if (t >= 400) { log.push('TIMEOUT'); break; }
  if (u.over) break;
}
console.log(`${strat.padEnd(8)} karte ${map} grad ${diff}: ${u.over ? 'verloren in Welle ' + u.wave : 'lebt nach Welle ' + u.wave} | Leben nach W30: ${log.find(s => s.startsWith('30:'))?.slice(3) ?? '-'} | Türme ${e.towers(h).length / 12} | Geld ${u.cash} | max ${worst.toFixed(2)} ms/Schritt`);
if (verbose) console.log(log.join(' '));
