const { webkit, devices } = require('playwright');
(async () => {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices['iPhone 14'], viewport: { width: 390, height: 760 } });
  const page = await context.newPage();
  page.on('console', m => console.log('  page:', m.text())); page.on('pageerror', e => console.log('  ERROR', e.message));
  await page.addInitScript(() => {
    const t0 = performance.now(), now = () => Math.round(performance.now() - t0);
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (k, o) { const a = animate.call(this, k, o); console.log(now(), 'animate', this.className || this.tagName, JSON.stringify(o).slice(0, 60), a.playState); a.addEventListener('finish', () => console.log(now(), 'finish', this.className)); a.addEventListener('cancel', () => console.log(now(), 'cancel', this.className)); return a; };
    addEventListener('popstate', e => console.log(now(), 'popstate', e.hasUAVisualTransition));
    addEventListener('hashchange', () => console.log(now(), 'hashchange', location.hash, 'on', window.DoramaMotion?.on));
  });
  await page.goto('http://127.0.0.1:8000/test2/dorama-3motions/index.html'); await page.waitForSelector('.home-lesson');
  const timeline = await page.evaluate(() => new Promise(done => { const e = document.createElement('div'); e.style.cssText = 'width:100px;height:9px'; document.body.append(e); const got = []; const a = e.animate([{ transform: 'scale(1)' }, { transform: 'scale(.5)' }], { duration: 300, fill: 'forwards' }); const b = document.createElement('div'); b.style.cssText = 'width:100px;height:9px'; document.body.append(b); b.animate([{ scale: '1' }, { scale: '.5' }], { duration: 300, fill: 'forwards' }); const t0 = performance.now(); const f = () => { got.push([Math.round(performance.now() - t0), Math.round(document.timeline.currentTime), Math.round(a.currentTime), Math.round(e.getBoundingClientRect().width), Math.round(b.getBoundingClientRect().width)]); if (performance.now() - t0 < 500) requestAnimationFrame(f); else { e.remove(); b.remove(); done(got); } }; f(); }));
  console.log('time, timeline, animation, transform, scale'); timeline.filter((_, i) => i % 4 === 0).forEach(r => console.log(r.join(' ')));
  const go = async (what, act, wait = 1200) => { console.log('==', what); await act(); await page.waitForTimeout(wait); console.log('   left:', await page.locator('.motion-picture').count(), 'class:', await page.evaluate(() => document.documentElement.className)); };
  await go('open 2', () => page.locator('.home-lesson').nth(1).tap());
  await go('words', () => page.locator('.tab').nth(1).tap());
  await go('reading', () => page.locator('.tab').nth(0).tap());
  await go('home', () => page.locator('.back-home').tap());
  await go('open 3', () => page.locator('.home-lesson').nth(2).tap());
  await go('back key', () => page.goBack());
  await go('open 3', () => page.locator('.home-lesson').nth(2).tap());
  await go('press', () => page.locator('.line-play').first().tap());
  await browser.close();
})().catch(e => console.log('STOPPED', e.stack));
