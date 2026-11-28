import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');
const port = process.env.CAPTURE_PORT || '8123';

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
  await page.goto(`http://127.0.0.1:${port}/`, { waitUntil: 'networkidle0' });
  await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
  console.log('title status:', await page.$eval('#status', (node) => node.textContent));
  console.log('requests:', await page.evaluate(() => performance.getEntriesByType('resource').map((item) => item.name)));

  await page.keyboard.press('Enter');
  await page.waitForFunction(() => document.querySelector('#status').textContent.startsWith('Running'), { timeout: 5000 });
  console.log('play status:', await page.$eval('#status', (node) => node.textContent));
  await page.keyboard.down('ArrowRight');
  await page.keyboard.down('ArrowUp');
  await new Promise((resolve) => setTimeout(resolve, 900));
  await page.keyboard.up('ArrowUp');
  await page.keyboard.press('KeyF');
  await page.waitForFunction(() => window.__gameDebug().decoys > 0, { timeout: 3000 });
  await page.keyboard.press('Space');
  await page.keyboard.press('Shift');
  await new Promise((resolve) => setTimeout(resolve, 1400));
  await page.keyboard.up('ArrowRight');
  console.log('status after moving:', await page.$eval('#status', (node) => node.textContent));
  console.log('debug after abilities:', await page.evaluate(() => window.__gameDebug()));

  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 2 });
  await new Promise((resolve) => setTimeout(resolve, 400));
  console.log('portrait canvas:', await page.$eval('#game', (node) => {
    const bounds = node.getBoundingClientRect();
    return { css: [Math.round(bounds.width), Math.round(bounds.height)], pixels: [node.width, node.height] };
  }));
  await page.mouse.click(56, 594);
  await new Promise((resolve) => setTimeout(resolve, 200));
  console.log('debug after mobile tap:', await page.evaluate(() => window.__gameDebug()));
  console.log('problems:', problems.length ? problems : 'none');
} finally {
  await browser.close();
}
