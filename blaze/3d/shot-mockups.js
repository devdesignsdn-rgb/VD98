const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } });
  p.on('pageerror', e => console.log('err:', e.message));
  for (const s of (process.argv[2] || 'hero,bag,cup').split(',')) {
    await p.goto('http://localhost:8765/mockup.html?scene=' + s);
    await p.waitForFunction(() => window.__done, null, { timeout: 180000 });
    await p.locator('canvas').screenshot({ path: `mockup-${s}.png` });
    console.log('rendered', s);
  }
  await b.close();
})();
