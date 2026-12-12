const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');
(async () => {
  const dir = __dirname, out = path.join(dir, 'frames');
  fs.mkdirSync(out, { recursive: true });
  const FPS = 30, DUR = +(process.argv[2] || 20), only = process.argv[3] || '', LAND = process.argv[4] === 'land';
  const outDir = LAND ? path.join(dir, 'frames16') : out; fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: LAND ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.join(dir, 'ad.html') + (LAND ? '?land' : ''));
  await page.evaluate(() => document.fonts.ready);
  const el = await page.$('#stage');
  const times = only ? only.split(',').map(Number) : [...Array(Math.round(FPS * DUR)).keys()].map(i => i / FPS);
  for (let i = 0; i < times.length; i++) {
    await page.evaluate(t => window.render(t), times[i]);
    const name = only ? `check_${times[i]}.png` : `f${String(i).padStart(4, '0')}.png`;
    await el.screenshot({ path: path.join(only ? dir : outDir, (LAND && only ? 'land_' : '') + name), type: 'png' });
  }
  await browser.close();
})();
