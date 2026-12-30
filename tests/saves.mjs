// Baut über die echte Engine starke Spielstände für das Endspiel.
import { readFileSync } from 'node:fs'; import { loadEngine } from '../web/engine.js';
const e = await loadEngine(readFileSync(new URL('../web/td.wasm', import.meta.url)));
export function make(map, wave, lives, count, cash = 5000) {
  const t = e.map(map), cells = [];
  if (map === 2) for (let k = 0; k < 6; k++) for (let y = 1; y < 13; y++) { if (k % 2 ? y !== 1 : y !== 12) cells.push(y * 24 + 4 + k * 3); }
  else for (let c = 0; c < 336; c++) if (t[c] === '.' && [1, -1, 24, -24].some(d => t[c + d] === '=')) cells.push(c);
  const use = cells.filter((c, i) => t[c] !== '#' && (map === 2 || i % Math.max(1, Math.floor(cells.length / count)) === 0)).slice(0, count), towers = [];
  use.forEach((c, i) => { const s = i % 4 ? 1 + i % 2 : 0; towers.push(c, i % 6, s ? 3 : 1 + i % 3, s, 0, 500, 0, 0); });
  const data = [1, map, 1, wave, cash, lives, 9000, 400, 0, 0, 77, 500, use.length, ...towers];
  const h = e.load(data); if (!h) throw new Error('Spielstand ungültig'); return data;
}
