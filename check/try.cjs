const { chromium, webkit, devices } = require('playwright');
const name = process.argv[2], out = `check/results/${name}-`;
const base = 'http://127.0.0.1:8000/test2/dorama-3motions/index.html';
const results = [];
const note = (what, value) => { results.push([what, value]); console.log(what + ': ' + JSON.stringify(value)); };
const step = async (what, run) => { try { const v = await run(); if (v !== undefined) note(what, v); } catch (e) { note('PROBLEM ' + what, String(e.message).slice(0, 400)); } };
(async () => {
  const browser = await (name === 'webkit' ? webkit : chromium).launch(name === 'chromium' ? { args: ['--autoplay-policy=user-gesture-required'] } : {});
  const phone = name === 'webkit' ? devices['iPhone 14'] : devices['Pixel 7'];
  const make = async (options = {}) => {
    const context = await browser.newContext({ ...phone, viewport: { width: 390, height: 760 }, ...options });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    page.on('pageerror', e => note('PAGE ERROR', e.message));
    page.on('response', r => { if (r.status() >= 400) note('HTTP', r.status() + ' ' + r.url()); });
    return page;
  };
  // stop every running effect at a moment, so that a picture can be taken of it
  const freeze = (page, ms) => page.evaluate(t => { document.getAnimations().forEach(a => { if (a.effect?.target?.closest?.('video')) return; a.pause(); a.currentTime = t; }); return document.getAnimations().length; }, ms);
  const goOn = page => page.evaluate(() => document.getAnimations().forEach(a => a.play()));
  const shot = (page, file, clip) => page.screenshot({ path: `${out}${file}.png`, scale: 'css', ...(clip ? { clip } : {}) });
  const rect = (page, s) => page.locator(s).first().evaluate(e => { const r = e.getBoundingClientRect(); return [r.left, r.top, r.width, r.height].map(v => Math.round(v * 10) / 10); });
  // the click and the freeze run in one go inside the page, so nothing moves in between
  const clickFrozen = (page, selector, t) => page.evaluate(([s, t]) => new Promise(done => {
    document.querySelector(s).click();
    const look = () => { const list = document.getAnimations(); if (list.length) { list.forEach(a => { a.pause(); a.currentTime = t; }); done(list.length); } else if (n++ < 60) requestAnimationFrame(look); else done(0); };
    let n = 0; requestAnimationFrame(look);
  }), [selector, t]);
  const at = (page, t) => page.evaluate(t => document.getAnimations().forEach(a => { a.currentTime = t; }), t);

  const page = await make();
  await page.goto(base); await page.waitForSelector('.home-lesson');
  await shot(page, '01-home');
  const card = '.home-lesson[href="#lesson/11/reading"]';
  await page.locator(card).scrollIntoViewIfNeeded(); await page.waitForTimeout(300);
  await step('list picture', () => rect(page, card + ' img'));
  const y0 = await page.evaluate(() => scrollY);
  await step('open: effects running', () => clickFrozen(page, card, 0));
  await step('open: picture at the start (same as list picture)', () => page.evaluate(() => { const e = document.querySelector('.motion-picture'); if (!e) return null; const s = getComputedStyle(e), r = e.getBoundingClientRect(), k = r.height / e.offsetHeight, cut = parseFloat(s.clipPath.split(' ')[1]) * k; return [r.left + cut, r.top, r.width - 2 * cut, r.height].map(v => Math.round(v * 10) / 10); }));
  for (const t of [0, 70, 150, 260, 419]) await step(`open ${t}`, async () => { await at(page, t); await page.waitForTimeout(80); await shot(page, `02-open-${t}`); });
  await step('open: go on', async () => { await goOn(page); await page.waitForTimeout(900); });
  await step('open: extra picture left behind', () => page.locator('.motion-picture').count());
  await step('open: cover', () => rect(page, '.dv-poster'));
  await shot(page, '03-lesson');
  // by hand: how evenly do the frames come
  await step('close: frames', async () => page.evaluate(() => new Promise(done => { const t = []; const go = x => { t.push(x); if (t.length < 26) requestAnimationFrame(go); else done({ longest: Math.round(Math.max(...t.slice(1).map((v, i) => v - t[i]))), scrollY }); }; document.querySelector('.back-home').click(); requestAnimationFrame(go); })));
  await page.waitForTimeout(500);
  await step('close: list place kept', async () => [y0, await page.evaluate(() => scrollY)]);
  await step('close: left behind', () => page.locator('.motion-picture').count());
  await clickFrozen(page, card, 0); await goOn(page); await page.waitForTimeout(900);
  await step('close effects', () => clickFrozen(page, '.back-home', 0));
  for (const t of [0, 90, 200, 339]) await step(`close ${t}`, async () => { await at(page, t); await page.waitForTimeout(80); await shot(page, `04-close-${t}`); });
  await goOn(page); await page.waitForTimeout(600); await shot(page, '05-home-again');

  // the browser's own back key
  await page.locator(card).scrollIntoViewIfNeeded(); const y1 = await page.evaluate(() => scrollY);
  await page.locator(card).tap(); await page.waitForTimeout(900);
  await page.evaluate(() => { window.seen = []; new MutationObserver(m => m.forEach(x => x.addedNodes.forEach(n => { if (n.className === 'motion-picture') seen.push([n.style.top, n.style.left, n.style.width]); }))).observe(document.body, { childList: true }); });
  await step('back key', async () => { const big = await rect(page, '.dv-poster'); await page.goBack(); await page.waitForTimeout(700); return { cover: big, picture: await page.evaluate(() => seen), scroll: [y1, await page.evaluate(() => scrollY)] }; });

  // line under the tabs
  await page.goto(base + '#lesson/11/reading'); await page.waitForTimeout(600);
  await step('line', () => page.evaluate(() => { const l = document.querySelector('.tab-line').getBoundingClientRect(), t = document.querySelector('.tab.active').getBoundingClientRect(); return { line: [l.left, l.bottom, l.width], tab: [t.left, t.bottom, t.width] }; }));
  await clickFrozen(page, '.tab[href$="grammar"]', 0);
  for (const t of [0, 60, 120, 200, 419]) await step(`line ${t}`, async () => { await at(page, t); await page.waitForTimeout(60); await shot(page, `06-line-${t}`, { x: 0, y: 0, width: 390, height: 110 }); const o = await page.evaluate(() => document.documentElement.scrollWidth); if (o > 390) note('PROBLEM wider than the phone', o); });
  await goOn(page); await page.waitForTimeout(500);

  // white base in 設定
  await page.goto(base + '#lesson/11/reading'); await page.reload(); await page.waitForTimeout(500);
  await page.locator('.more-settings').tap(); await page.waitForTimeout(200);
  await step('white base', () => page.evaluate(() => [...document.querySelectorAll('.seg')].map(s => { const a = s.querySelector('.seg-thumb').getBoundingClientRect(), b = s.querySelector('[aria-pressed=true]').getBoundingClientRect(); return [a.left - b.left, a.top - b.top, a.width - b.width, a.height - b.height].map(v => Math.round(v * 10) / 10); })));
  const seg = page.locator('.display-tools'); await seg.scrollIntoViewIfNeeded();
  const box = await seg.boundingBox(); const clip = { x: 0, y: Math.max(0, box.y - 6), width: 390, height: Math.min(box.height + 12, 300) };
  await clickFrozen(page, '[data-pref="speed"][data-value="0.65"]', 0);
  for (const t of [0, 80, 160, 419]) await step(`base ${t}`, async () => { await at(page, t); await page.waitForTimeout(60); await shot(page, `07-base-${t}`, clip); });
  await goOn(page); await page.waitForTimeout(500); await page.locator('.more-settings').tap();

  // press, hold, let go; and does it still sound
  const play = page.locator('.line-play').first(); await play.scrollIntoViewIfNeeded();
  await step('pressed and let go', async () => page.evaluate(() => new Promise(done => {
    const b = document.querySelector('.line-play'), size = () => Math.round(b.getBoundingClientRect().width * 10) / 10, got = [size()], o = { bubbles: true, button: 0, pointerId: 1 };
    b.dispatchEvent(new PointerEvent('pointerdown', o));
    setTimeout(() => { got.push(size()); b.dispatchEvent(new PointerEvent('pointerup', o)); let i = 0; const f = () => { got.push(size()); if (i++ < 34) requestAnimationFrame(f); else done(got); }; requestAnimationFrame(f); }, 160);
  })));
  await step('▶ plays', async () => { await play.tap(); await page.waitForTimeout(700); return page.evaluate(() => ({ bar: !document.querySelector('#player').hidden, playing: document.querySelectorAll('.is-playing').length, word: document.querySelector('.current-word')?.textContent, toast: document.querySelector('#status').textContent })); });
  await shot(page, '08-playing');
  await step('player button', async () => { await page.locator('.play-main').tap(); await page.waitForTimeout(150); return page.evaluate(() => document.querySelector('.play-main').getAnimations().length); });
  await page.locator('[data-action="player-close"]').tap();
  await step('word tap', async () => { await page.locator('.reading-word[role=button]').nth(1).tap(); await page.waitForTimeout(150); return page.evaluate(() => [document.querySelector('.current-word')?.textContent, document.querySelector('#status').textContent]); });
  await step('role-play opens', async () => { await page.locator('.rp-entry').tap(); await page.waitForTimeout(400); const v = await page.locator('.rp-dialog').isVisible(); await shot(page, '09-role'); await page.locator('.rp-dialog [data-rp="close"]').tap(); return v; });
  // switch off: as the site is today
  await step('switch off', async () => { await page.locator('.sample-switch').tap(); await page.locator('.back-home').tap(); await page.waitForTimeout(100); return page.evaluate(() => [document.getAnimations().filter(a => !(a instanceof CSSTransition)).length, document.documentElement.className]); });
  await page.context().close();

  // other sizes, and a phone that asks for less motion
  for (const [w, h] of [[320, 640], [360, 740], [820, 1180], [1280, 800]]) await step(`size ${w}`, async () => {
    const p = await make({ viewport: { width: w, height: h } }); await p.goto(base); await p.waitForSelector('.home-lesson'); await shot(p, `10-home-${w}`);
    await clickFrozen(p, '.home-lesson[href="#lesson/3/reading"]', 150); await p.waitForTimeout(80); await shot(p, `10-open-${w}`); await goOn(p); await p.waitForTimeout(900);
    const r = await p.evaluate(() => { const l = document.querySelector('.tab-line').getBoundingClientRect(), t = document.querySelector('.tab.active').getBoundingClientRect(); return { wide: document.documentElement.scrollWidth, line: [l.left - t.left, l.bottom - t.bottom, l.width - t.width].map(v => Math.round(v * 10) / 10) }; });
    await p.context().close(); return r;
  });
  await step('less motion', async () => { const p = await make({ reducedMotion: 'reduce' }); await p.goto(base); await p.waitForSelector('.home-lesson'); await shot(p, '11-less-motion'); await p.locator('.home-lesson').first().tap(); await p.waitForTimeout(60); const r = await p.evaluate(() => [document.getAnimations().length, document.documentElement.className, document.querySelectorAll('.motion-picture,.tab-line').length]); await p.context().close(); return r; });
  await browser.close();
  console.log('done');
})().catch(e => { console.log('STOPPED', e.stack); });
