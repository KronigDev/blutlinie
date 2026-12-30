import { open } from './lib.mjs'; import { make } from './saves.mjs';
const [map, wave, lives, count, name, wait] = process.argv.slice(2).map((v, i) => i === 4 ? v : +v);
const g = await open(), { p } = g; const data = make(map, wave, lives, count);
await p.evaluate(d => localStorage.setItem('blutlinie.save', JSON.stringify({ data: d })), data); await p.reload(); await p.click('#b-continue');
await p.click('[data-s="3"]'); await p.keyboard.press('Space');
await p.evaluate(() => { window.ft = []; let l = performance.now(); const f = n => { window.ft.push(n - l); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); });
await p.waitForTimeout(wait); console.log(name, 'läuft:', await g.txt('#waveLabel')); await g.shot(name);
if (name === 'boss') { await p.evaluate(() => 0); await p.waitForSelector('#dialog:not([hidden])', { timeout: 25000 }); await p.waitForTimeout(400); await g.shot('win'); console.log(name, (await g.txt('#dialog')).replace(/\n+/g, ' | ')); await p.click('#dActions button'); await p.waitForTimeout(300); console.log('endlos:', await g.txt('#waveLabel'), 'pausiert?', await p.getAttribute('#b-pause', 'aria-label')); }
else { await p.waitForTimeout(3000); }
const ft = (await p.evaluate(() => window.ft)).sort((a, b) => a - b); console.log(name, 'Bilder', ft.length, 'median', ft[ft.length >> 1].toFixed(1), 'ms, p99', ft[Math.floor(ft.length * .99)].toFixed(1), 'ms | Leben', await g.txt('#lives'), 'Fehler', g.errs);
await g.b.close();
