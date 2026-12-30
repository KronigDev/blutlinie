// Spielbarer Durchlauf im installierten Firefox, mit eigenem Wegwerfprofil.
import puppeteer from 'puppeteer-core';
const b = await puppeteer.launch({ browser: 'firefox', executablePath: 'C:/Program Files/Mozilla Firefox/firefox.exe', headless: true, defaultViewport: { width: 1440, height: 860 } });
const p = await b.newPage(), errs = [], wait = ms => new Promise(r => setTimeout(r, ms)), txt = s => p.$eval(s, e => e.innerText), ok = (n, v) => console.log(v ? 'ok  ' : 'FEHLT', n);
p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
const at = async (x, y) => { const r = await (await p.$('#field')).boundingBox(); await p.mouse.click(r.x + (x + .5) * r.width / 24, r.y + (y + .5) * r.height / 14); };
await p.goto(new URL('../dist/blutlinie.html', import.meta.url).href); await p.waitForSelector('.map'); console.log(await b.version());
await p.click('#b-start'); await wait(300); const start = await txt('#cash');
for (const [x, y] of [[7, 3], [7, 4], [9, 3]]) { await p.keyboard.press('1'); await at(x, y); } await wait(150); ok('bauen', (await txt('#cash')) !== start);
await p.click('[data-s="3"]'); await p.keyboard.press('Space'); await wait(300); ok('Leertaste startet Welle nach Mausklick', (await txt('#wave')).startsWith('1'));
await p.evaluate(() => { window.ft = []; let l = performance.now(); const f = n => { window.ft.push(n - l); l = n; requestAnimationFrame(f); }; requestAnimationFrame(f); }); await wait(2500); await p.screenshot({ path: new URL('shots/firefox.png', import.meta.url).pathname.replace(/^\/(?=\w:)/, '') });
const ft = (await p.evaluate(() => window.ft)).sort((a, b) => a - b); console.log('Bild median', ft[ft.length >> 1].toFixed(1), 'ms');
await p.waitForFunction(() => document.querySelector('#waveLabel').textContent.includes('Welle 2 starten'), { timeout: 30000 }); ok('Welle 1 geschafft', true); const cash = await txt('#cash');
await p.reload(); await p.waitForSelector('#b-continue:not([hidden])'); await p.click('#b-continue'); await wait(300); ok('Spielstand geladen', (await txt('#cash')) === cash);
console.log('Fehler', errs); await b.close();
