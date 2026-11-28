import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');
const port = process.env.CAPTURE_PORT || '8123';
const base = `http://127.0.0.1:${port}`;

const browser = await puppeteer.launch({
  headless: true,
  executablePath: '/workspace/cph3/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
  env: { ...process.env, LD_LIBRARY_PATH: '/workspace/chrome-libs:/workspace/chrome-libs/gbm' }
});

try {
  const page = await browser.newPage();
  const problems = [];
  page.on('console', (message) => {
    if (message.type() === 'error') problems.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => problems.push(`request: ${request.url()}`));

  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.setCacheEnabled(false);
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  console.log('title status:', await page.$eval('#announcement', (node) => node.textContent));
  const resources = await page.evaluate(() => performance.getEntriesByType('resource').map((item) => item.name));
  console.log('offsite requests:', resources.filter((url) => !url.startsWith(base)));

  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#announcement').textContent.startsWith('Running'), { timeout: 5000 });
  await page.keyboard.down('ArrowRight');
  await new Promise((resolve) => setTimeout(resolve, 620));
  await page.keyboard.press('Space');
  await page.waitForFunction(() => window.__gameDebug().turkey.hidden, { timeout: 3000 });
  await page.keyboard.down('ArrowUp');
  await new Promise((resolve) => setTimeout(resolve, 500));
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('f');
  await page.waitForFunction(() => window.__gameDebug().decoys > 0, { timeout: 3000 });
  await page.keyboard.press('Shift');
  await new Promise((resolve) => setTimeout(resolve, 80));
  await page.evaluate(() => window.__gameTest.chargeFrenzy());
  await page.keyboard.press('g');
  await page.waitForFunction(() => window.__gameDebug().frenzy.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeSoar());
  await page.keyboard.press('x');
  await page.waitForFunction(() => window.__gameDebug().soar.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeCackle());
  await page.keyboard.press('v');
  await page.waitForFunction(() => window.__gameDebug().cackle.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeSpin());
  await page.keyboard.press('t');
  await page.waitForFunction(() => window.__gameDebug().spin.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeGlide());
  await page.keyboard.press('n');
  await page.waitForFunction(() => window.__gameDebug().glide.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeFan());
  await page.keyboard.press('k');
  await page.waitForFunction(() => window.__gameDebug().fan.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeVolley());
  await page.keyboard.press('z');
  await page.waitForFunction(() => window.__gameDebug().volley.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeFeast());
  await page.keyboard.press('y');
  await page.waitForFunction(() => window.__gameDebug().feast.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.chargeRally());
  await page.keyboard.press('u');
  await page.waitForFunction(() => window.__gameDebug().rally.active > 0, { timeout: 3000 });
  await new Promise((resolve) => setTimeout(resolve, 350));
  await page.keyboard.up('ArrowRight');
  const desktop = await page.evaluate(() => window.__gameDebug());
  console.log('desktop debug:', desktop);
  for (const key of ['move', 'hide', 'dash', 'decoy', 'frenzy', 'soar', 'cackle', 'glide', 'fan', 'volley', 'feast', 'rally']) {
    if (!desktop.tutorial[key]) throw new Error(`desktop tutorial did not register ${key}`);
  }
  if (desktop.frenzy.uses !== 1) throw new Error('frenzy did not activate');
  if (desktop.soar.uses !== 1) throw new Error('soar did not activate');
  if (desktop.cackle.uses !== 1) throw new Error('cackle did not activate');
  if (desktop.spin.uses !== 1) throw new Error('husk spin did not activate');
  if (desktop.glide.uses !== 1) throw new Error('gravy glide did not activate');
  if (desktop.fan.uses !== 1) throw new Error('feather fan did not activate');
  if (desktop.volley.uses !== 1) throw new Error('cranberry volley did not activate');
  if (desktop.feast.uses !== 1) throw new Error('harvest feast did not activate');
  if (desktop.rally.uses !== 1) throw new Error('gobble rally did not activate');

  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__gameDebug().screen === 'paused', { timeout: 3000 });
  await page.keyboard.press('r');
  await page.waitForFunction(() => window.__gameDebug().screen === 'play' && window.__gameDebug().distance < 20, { timeout: 3000 });
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await new Promise((resolve) => setTimeout(resolve, 350));
  console.log('portrait canvas:', await page.$eval('#stage', (node) => {
    const bounds = node.getBoundingClientRect();
    return { css: [Math.round(bounds.width), Math.round(bounds.height)], pixels: [node.width, node.height] };
  }));
  await page.keyboard.down('ArrowRight');
  await new Promise((resolve) => setTimeout(resolve, 520));
  await page.keyboard.up('ArrowRight');
  await page.mouse.click(320, 598);
  await new Promise((resolve) => setTimeout(resolve, 160));
  const mobile = await page.evaluate(() => window.__gameDebug());
  console.log('portrait debug after HIDE tap:', mobile);
  if (!mobile.turkey.hidden) throw new Error('portrait HIDE button did not fire');

  await page.evaluate(() => window.__gameTest.chargeRally());
  await page.mouse.click(320, 560);
  await page.waitForFunction(() => window.__gameDebug().rally.active > 0, { timeout: 3000 });
  const mobileRally = await page.evaluate(() => window.__gameDebug());
  console.log('portrait debug after RALLY tap:', mobileRally);
  if (mobileRally.rally.uses !== 1) throw new Error('portrait RALLY button did not fire');

  await page.evaluate(() => window.__gameTest.chargeFan());
  await page.mouse.click(320, 729);
  await page.waitForFunction(() => window.__gameDebug().fan.active > 0, { timeout: 3000 });
  const mobileFan = await page.evaluate(() => window.__gameDebug());
  console.log('portrait debug after FAN tap:', mobileFan);
  if (mobileFan.fan.uses !== 1) throw new Error('portrait FAN button did not fire');

  await page.evaluate(() => window.__gameTest.chargeVolley());
  await page.mouse.click(320, 767);
  await page.waitForFunction(() => window.__gameDebug().volley.active > 0, { timeout: 3000 });
  const mobileVolley = await page.evaluate(() => window.__gameDebug());
  console.log('portrait debug after BERRY tap:', mobileVolley);
  if (mobileVolley.volley.uses !== 1) throw new Error('portrait BERRY button did not fire');

  await page.goto(`${base}/?shot=kitchen&seed=7`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  const staged = await page.evaluate(() => window.__gameDebug());
  console.log('kitchen staging:', staged);
  if (staged.shield !== 1 || staged.stage !== 'kitchen') throw new Error('kitchen staging missing shield');
  if (staged.golden < 3.5) throw new Error('kitchen staging missing golden corn');
  if (staged.frenzy.active <= 0 || staged.frenzy.uses !== 1) throw new Error('kitchen staging missing frenzy');
  if (staged.soar.active <= 0 || staged.soar.uses !== 1) throw new Error('kitchen staging missing soar');
  if (staged.rush.active <= 0 || staged.rush.uses !== 1) throw new Error('kitchen staging missing rush');
  if (staged.cackle.active <= 0 || staged.cackle.uses !== 1) throw new Error('kitchen staging missing cackle');
  if (staged.glide.active <= 0 || staged.glide.uses < 1) throw new Error('kitchen staging missing gravy glide');
  if (!staged.fan || staged.fan.active <= 0 || staged.fan.uses < 1) throw new Error('kitchen staging missing feather fan');
  if (!staged.volley || staged.volley.active <= 0 || staged.volley.uses < 1) throw new Error('kitchen staging missing cranberry volley');
  if (!staged.feast || staged.feast.active <= 0 || staged.feast.uses < 1) throw new Error('kitchen staging missing harvest feast');
  if (!staged.rally || staged.rally.active <= 0 || staged.rally.uses < 1) throw new Error('kitchen staging missing gobble rally');
  if (!staged.hazards.kinds.flask) throw new Error('kitchen staging missing cider flask');
  if (!staged.hazards.kinds.pepper) throw new Error('kitchen staging missing chili pepper');

  console.log('problems:', problems.length ? problems : 'none');
  if (problems.length) throw new Error(`playtest problems: ${problems.join(' | ')}`);
} finally {
  await browser.close();
}
