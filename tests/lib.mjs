import { chromium } from 'playwright-core';
export const URL_ = new URL('../dist/blutlinie.html', import.meta.url).href;
export async function open(opts = {}) {
  const b = await chromium.launch({ channel: 'chrome', headless: true }); const c = await b.newContext({ viewport: { width: 1440, height: 860 }, ...opts });
  const p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(String(e))); p.on('console', m => m.type() === 'error' && errs.push(m.text()));
  await p.goto(URL_); await p.waitForSelector('.map');
  const pos = async (x, y) => { const r = await p.locator('#field').boundingBox(); return [r.x + (x + .5) * r.width / 24, r.y + (y + .5) * r.height / 14]; };
  return { b, c, p, errs, click: async (x, y, o) => p.mouse.click(...await pos(x, y), o), tap: async (x, y) => p.touchscreen.tap(...await pos(x, y)), move: async (x, y) => p.mouse.move(...await pos(x, y)),
    shot: n => p.screenshot({ path: new URL(`shots/${n}.png`, import.meta.url).pathname.replace(/^\/(?=\w:)/, "") }), txt: s => p.locator(s).innerText() };
}
