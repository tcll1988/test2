const { chromium, webkit, devices } = require('playwright');
(async () => {
  for (const [name, kind, phone] of [['chromium', chromium, 'Pixel 7'], ['webkit', webkit, 'iPhone 14']]) try {
    const browser = await kind.launch(); const page = await (await browser.newContext({ ...devices[phone] })).newPage();
    page.on('pageerror', e => console.log(name, 'ERROR', e.message)); page.on('response', r => { if (r.status() >= 400) console.log(name, 'HTTP', r.status(), r.url()); });
    await page.addInitScript(() => { const A = window.Audio; window.Audio = new Proxy(A, { construct(t, a) { return window.lineAudio = new t(...a); } }); });
    await page.goto('http://127.0.0.1:8000/trial/index.html');
    await page.locator('.home-lesson').nth(10).tap(); await page.waitForTimeout(1500);
    const line = async () => { const t = []; for (let i = 0; i < 4; i++) { t.push(await page.evaluate(() => [Math.round(lineAudio.currentTime * 100) / 100, lineAudio.duration, lineAudio.playbackRate, lineAudio.error?.code || 0])); await page.waitForTimeout(250); } return JSON.stringify(t); };
    await page.locator('.line-play').first().tap(); await page.waitForTimeout(300); console.log(name, 'line', await line());
    await page.locator('[data-action="speed-cycle"]').tap(); console.log(name, 'faster', await line());
    await page.locator('[data-action="player-close"]').tap();
    await page.locator('.reading-word[role=button]').nth(1).tap(); await page.waitForTimeout(200); console.log(name, 'word', await page.evaluate(() => [document.querySelector('.current-word')?.textContent, document.querySelector('#status').textContent]));
    await page.locator('.tab').nth(1).tap(); await page.waitForTimeout(500); await page.locator('.words-play').tap(); await page.waitForTimeout(400); console.log(name, 'words', await line());
    await page.goBack(); await page.waitForTimeout(300); await page.locator('.dv-poster').tap(); await page.waitForTimeout(1500); console.log(name, 'video', await page.evaluate(() => { const v = document.querySelector('.dv video'); return [v.currentTime, v.error?.code || 0, document.querySelector('.dv-status').textContent]; }));
    await page.screenshot({ path: `check/results/${name}-trial.png`, scale: 'css' });
    await browser.close();
  } catch (e) { console.log(name, 'STOPPED', String(e.message).slice(0, 300)); }
})();
