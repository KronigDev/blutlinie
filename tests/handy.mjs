import { open } from './lib.mjs'; // Verlieren ohne Gegenwehr, Handy hoch und quer
const g = await open({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }), { p } = g;
await g.shot('m-menu'); await p.tap('#b-start'); await p.waitForTimeout(300); await p.locator('.buy').nth(1).tap(); await g.tap(7, 4); await p.waitForTimeout(200); await g.shot('m-ghost'); console.log('1. tippen', await g.txt('#toast'), await g.txt('#cash'));
await g.tap(7, 4); await p.waitForTimeout(200); console.log('2. tippen geld', await g.txt('#cash')); await g.tap(7, 4); await p.waitForTimeout(200); await g.shot('m-inspect'); console.log('overflow', await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth, document.querySelector('#game').scrollHeight, innerHeight]));
await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(400); await g.shot('m-land');
await p.tap('#bSell'); await p.tap('[data-s="3"]'); await p.tap('#b-auto');
await p.tap('#b-wave'); await p.waitForSelector('#dialog:not([hidden])', { timeout: 90000 }); await p.waitForTimeout(400); await g.shot('m-over'); console.log((await g.txt('#dialog')).replace(/\n+/g, ' | '));
console.log('fehler', g.errs); await g.b.close();
