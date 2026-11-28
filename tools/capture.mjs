import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');

const port = process.env.CAPTURE_PORT || '8123';

const shots = [
  { file: '01-kitchen-chase.jpg', query: '?shot=kitchen&seed=7' },
  { file: '02-title-screen.jpg', query: '?shot=title&seed=7' },
  { file: '03-farmyard-run.jpg', query: '?shot=farmyard&seed=7' },
  { file: '04-escaped-end.jpg', query: '?shot=end&seed=7' }
];

mkdirSync('screenshots', { recursive: true });

const browser = await puppeteer.launch({
  headless: true,
  executablePath: '/workspace/cph3/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell',
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
  env: { ...process.env, LD_LIBRARY_PATH: '/workspace/chrome-libs:/workspace/chrome-libs/gbm' }
});

try {
  const page = await browser.newPage();
  const problems = [];
  page.on('pageerror', (error) => problems.push(`page error: ${error.message}`));
  page.on('console', (message) => { if (message.type() === 'error') problems.push(`console: ${message.text()}`); });
  page.on('requestfailed', (request) => problems.push(`request: ${request.url()}`));
  await page.setViewport({ width: 1280, height: 800, deviceScaleFactor: 1 });
  for (const shot of shots) {
    await page.goto(`http://127.0.0.1:${port}/${shot.query}`, { waitUntil: 'networkidle0' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    await new Promise((resolve) => setTimeout(resolve, 250));
    const path = join('screenshots', shot.file);
    await page.screenshot({ path, type: 'jpeg', quality: 88 });
    console.log(path);
  }
  if (problems.length) throw new Error(`capture problems: ${problems.join(' | ')}`);
} finally {
  await browser.close();
}
