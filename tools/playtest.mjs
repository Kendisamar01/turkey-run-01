import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');
const port = process.env.CAPTURE_PORT || '8123';
const base = `http://127.0.0.1:${port}`;

const browser = await puppeteer.launch({
  headless: true,
  executablePath: '/workspace/cph3/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio'],
  env: { ...process.env, LD_LIBRARY_PATH: '/workspace/chrome-libs:/workspace/chrome-libs/gbm' }
});

async function chargeAndPress(page, name, key, field) {
  await page.evaluate((power) => window.__gameTest.charge(power), name);
  await page.keyboard.press(key);
  await page.waitForFunction((power) => window.__gameDebug()[power].active > 0, { timeout: 3000 }, field);
}

try {
  const page = await browser.newPage();
  const failures = [];
  page.on('console', (message) => {
    if (message.type() === 'error') failures.push(`console: ${message.text()}`);
  });
  page.on('pageerror', (error) => failures.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => failures.push(`request: ${request.url()}`));

  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  await page.setCacheEnabled(false);
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  console.log('title status:', await page.$eval('#announcement', (node) => node.textContent));
  const requests = await page.evaluate(() => performance.getEntriesByType('resource').map((entry) => entry.name));
  const offsite = requests.filter((url) => !url.startsWith(base));
  console.log('offsite requests:', offsite);
  if (offsite.length) throw new Error(`offsite requests: ${offsite.join(' | ')}`);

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

  await chargeAndPress(page, 'gust', 'b', 'gust');
  await chargeAndPress(page, 'halo', 'h', 'halo');
  await chargeAndPress(page, 'frenzy', 'g', 'frenzy');
  await chargeAndPress(page, 'soar', 'x', 'soar');
  await chargeAndPress(page, 'cackle', 'v', 'cackle');
  await chargeAndPress(page, 'spin', 't', 'spin');
  await chargeAndPress(page, 'glide', 'n', 'glide');
  await chargeAndPress(page, 'fan', 'k', 'fan');
  await chargeAndPress(page, 'volley', 'z', 'volley');
  await chargeAndPress(page, 'feast', 'y', 'feast');
  await chargeAndPress(page, 'rally', 'u', 'rally');
  await new Promise((resolve) => setTimeout(resolve, 320));
  await page.keyboard.up('ArrowRight');

  const desktop = await page.evaluate(() => window.__gameDebug());
  console.log('desktop powers:', Object.fromEntries(
    ['frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo']
      .map((name) => [name, desktop[name].uses])
  ));
  for (const key of ['move', 'hide', 'dash', 'decoy', 'frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo']) {
    if (!desktop.tutorial[key]) throw new Error(`desktop tutorial did not register ${key}`);
  }
  for (const name of ['frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo']) {
    if (desktop[name].uses !== 1) throw new Error(`${name} did not activate`);
  }

  await page.keyboard.press('p');
  await page.waitForFunction(() => window.__gameDebug().screen === 'paused', { timeout: 3000 });
  await page.keyboard.press('r');
  await page.waitForFunction(() => window.__gameDebug().screen === 'play' && window.__gameDebug().distance < 20, { timeout: 3000 });

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await new Promise((resolve) => setTimeout(resolve, 350));
  const canvasBounds = await page.$eval('#stage', (node) => {
    const rect = node.getBoundingClientRect();
    return { css: [Math.round(rect.width), Math.round(rect.height)], pixels: [node.width, node.height] };
  });
  console.log('portrait canvas:', canvasBounds);
  if (canvasBounds.css[0] !== 390 || canvasBounds.css[1] !== 844) throw new Error('portrait canvas did not fit viewport');

  await page.keyboard.down('ArrowRight');
  await new Promise((resolve) => setTimeout(resolve, 520));
  await page.keyboard.up('ArrowRight');
  await page.mouse.click(320, 598);
  await new Promise((resolve) => setTimeout(resolve, 160));
  const mobile = await page.evaluate(() => window.__gameDebug());
  if (!mobile.turkey.hidden) throw new Error('portrait HIDE button did not fire');

  await page.evaluate(() => window.__gameTest.charge('rally'));
  await page.mouse.click(320, 560);
  await page.waitForFunction(() => window.__gameDebug().rally.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.charge('fan'));
  await page.mouse.click(320, 729);
  await page.waitForFunction(() => window.__gameDebug().fan.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.charge('volley'));
  await page.mouse.click(320, 767);
  await page.waitForFunction(() => window.__gameDebug().volley.active > 0, { timeout: 3000 });
  await page.evaluate(() => window.__gameTest.charge('halo'));
  await page.mouse.click(320, 636);
  await page.waitForFunction(() => window.__gameDebug().halo.active > 0, { timeout: 3000 });
  const mobilePowers = await page.evaluate(() => window.__gameDebug());
  console.log('portrait powers:', {
    rally: mobilePowers.rally.uses,
    fan: mobilePowers.fan.uses,
    volley: mobilePowers.volley.uses,
    halo: mobilePowers.halo.uses
  });
  for (const name of ['rally', 'fan', 'volley', 'halo']) {
    if (mobilePowers[name].uses !== 1) throw new Error(`portrait ${name} button did not fire`);
  }

  await page.goto(`${base}/?shot=kitchen&seed=7`, { waitUntil: 'domcontentloaded' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  const staged = await page.evaluate(() => window.__gameDebug());
  console.log('kitchen staging:', {
    stage: staged.stage,
    shield: staged.shield,
    golden: staged.golden,
    powers: Object.fromEntries(['frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo'].map((name) => [name, staged[name].uses]))
  });
  if (staged.shield !== 1 || staged.stage !== 'kitchen') throw new Error('kitchen staging missing shield');
  if (staged.golden < 3.5) throw new Error('kitchen staging missing golden corn');
  if (staged.rush.active <= 0 || staged.rush.uses !== 1) throw new Error('kitchen staging missing chili rush');
  for (const name of ['frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo']) {
    if (staged[name].active <= 0 || staged[name].uses < 1) throw new Error(`kitchen staging missing ${name}`);
  }
  if (!staged.hazards.kinds.cider) throw new Error('kitchen staging missing cider flask');
  if (!staged.hazards.kinds.chili) throw new Error('kitchen staging missing chili pepper');
  if (!staged.hazards.kinds.oven) throw new Error('kitchen staging missing oven');

  console.log('problems:', failures.length ? failures : 'none');
  if (failures.length) throw new Error(`playtest problems: ${failures.join(' | ')}`);
} finally {
  await browser.close();
}
