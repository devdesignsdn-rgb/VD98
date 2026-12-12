const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1080 } });
  p.on('console', m => console.log('console:', m.text())); p.on('pageerror', e => console.log('err:', e.message));
  for (const [q, out] of [['', 'glass.png'], ['?mask', 'mask.png']]) {
    await p.goto('http://localhost:8765/logo.html' + q);
    await p.waitForFunction(() => window.__done, null, { timeout: 120000 });
    await p.locator('canvas').screenshot({ path: out, omitBackground: true });
  }
  await b.close();
})();
