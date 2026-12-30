// Rendert jeden Ton und die Musik offline und misst Pegel, Dauer und Übersteuerung.
import { chromium } from 'playwright-core'; import { readFileSync } from 'node:fs';
const src = readFileSync(new URL('../web/audio.js', import.meta.url), 'utf8'), names = [...src.matchAll(/^  (\w+): \[\d+, /gm)].map(m => m[1]);
const b = await chromium.launch({ channel: 'chrome', headless: true }), p = await b.newPage(), errs = []; p.on('pageerror', e => errs.push(String(e)));
await p.route('**/*', r => r.fulfill(r.request().url().includes('audio.js') ? { contentType: 'text/javascript', body: src } : { contentType: 'text/html', body: '<p>x' })); await p.goto('http://localhost/');
const measure = (mode, name, id) => p.evaluate(async ({ mode, name, id }) => {
  const SR = 44100, len = mode === 'one' ? 3.5 : 20; let now = 0.5, seq, ctx; const RI = window.setInterval, PN = performance.now;
  window.AudioContext = function () { ctx = new OfflineAudioContext(1, SR * len, SR); Object.defineProperty(ctx, 'currentTime', { get: () => now }); Object.defineProperty(ctx, 'state', { get: () => 'running' }); return ctx; };
  window.setInterval = f => (seq = f, 0); performance.now = () => now * 1000;
  const a = await import('/audio.js?' + id); a.prefs.music = mode !== 'one'; a.prefs.sound = mode !== 'music'; now = 0; a.unlock(); now = 0.5;
  if (mode === 'one') a.play(name); else { a.setIntense(true); for (; now < len - 1; now += 0.05) { seq(); if (mode === 'mix') for (const n of ['blaster', 'cannon', 'boom', 'arc', 'frost', 'sniper', 'death']) a.play(n); } }
  window.setInterval = RI; performance.now = PN; const d = (await ctx.startRendering()).getChannelData(0); let peak = 0, sum = 0, bad = 0, end = 0, first = -1, clip = 0;
  for (let i = 0; i < d.length; i++) { const v = Math.abs(d[i]); if (!(v < 1e9)) bad++; if (v > peak) peak = v; if (v > 1) clip++; if (v > .002) { if (first < 0) first = i; end = i; } sum += v * v; }
  return { peak: +peak.toFixed(3), rmsDb: +(10 * Math.log10(sum / Math.max(1, end - first))).toFixed(1), sek: +((end - first) / SR).toFixed(2), clip, bad };
}, { mode, name, id });
for (const n of names) console.log(n.padEnd(10), JSON.stringify(await measure('one', n, n)));
console.log('Musik     ', JSON.stringify(await measure('music', '', 'm'))); console.log('Gefecht   ', JSON.stringify(await measure('mix', '', 'x'))); console.log('Fehler', errs); await b.close();
