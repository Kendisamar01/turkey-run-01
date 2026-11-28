import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');
const base = `http://127.0.0.1:${process.env.CAPTURE_PORT || '8123'}`;
const trials = Number(process.env.TRIALS || 4);
const speed = Number(process.env.SPEED || 6);
const targetScore = Number(process.env.TARGET_SCORE || 184033755);
const frameBudget = Number(process.env.FRAME_BUDGET || 120000);

const browser = await puppeteer.launch({
  headless: true,
  executablePath: '/workspace/cph3/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell',
  protocolTimeout: 900000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio'],
  env: { ...process.env, LD_LIBRARY_PATH: '/workspace/chrome-libs:/workspace/chrome-libs/gbm' }
});

const failures = [];
try {
  const page = await browser.newPage();
  page.on('console', (message) => {
    const text = message.text();
    if (message.type() === 'error') failures.push(`console: ${text}`);
    else if (text.startsWith('BOT ')) console.log(text);
  });
  page.on('pageerror', (error) => failures.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => failures.push(`request: ${request.url()}`));
  await page.evaluateOnNewDocument((factor) => {
    const nativeFrame = window.requestAnimationFrame.bind(window);
    let virtual = 0;
    Object.defineProperty(performance, 'now', { value: () => virtual, configurable: true });
    window.requestAnimationFrame = (callback) => nativeFrame(() => {
      virtual += Math.round((1000 / 60) * factor);
      callback(virtual);
    });
  }, speed);
  await page.setViewport({ width: 1280, height: 800 });

  const results = [];
  for (let trial = 0; trial < trials; trial += 1) {
    await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
    await page.waitForFunction(() => window.__shotReady === true, { timeout: 15000 });
    await page.keyboard.press('Enter');
    const final = await page.evaluate(async (budget) => {
      const emit = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
      const held = new Set();
      const hold = (code, on) => {
        if (on && !held.has(code)) { held.add(code); emit('keydown', code); }
        if (!on && held.has(code)) { held.delete(code); emit('keyup', code); }
      };
      const tap = (code) => { emit('keydown', code); emit('keyup', code); };
      const dangerWidth = { knife: 58, pan: 68, oven: 100, roller: 60, pie: 46, rake: 64, steam: 96 };
      const lanes = [336, 382, 428, 474, 520, 566, 612, 658];
      const powerCodes = {
        frenzy: 'KeyG', soar: 'KeyX', cackle: 'KeyV', spin: 'KeyT',
        glide: 'KeyN', fan: 'KeyK', volley: 'KeyZ', feast: 'KeyY',
        rally: 'KeyU', gust: 'KeyB', halo: 'KeyH'
      };
      const startVirtual = performance.now();
      const startReal = Date.now();
      let tick = 0;
      while (performance.now() - startVirtual < 150000 && Date.now() - startReal < budget) {
        const d = window.__gameDebug();
        if (d.screen === 'end') break;
        if (d.screen !== 'play') {
          await new Promise((resolve) => setTimeout(resolve, 20));
          continue;
        }
        tick += 1;
        if (tick % 700 === 0) {
          console.log(`BOT tick ${tick} distance ${Math.floor(d.distance)} score ${Math.floor(d.score)} lives ${d.lives} chain ${d.chain.count}`);
        }
        const desiredY = 516 + Math.sin(tick * 0.016) * 46;
        let bestY = desiredY;
        let bestCost = Infinity;
        for (const lane of lanes) {
          let cost = Math.abs(lane - desiredY) * 0.12;
          for (const item of d.hazardProps) {
            const ahead = item.x - d.turkey.x;
            if (ahead < -50 || ahead > 740 || item.smashed || item.used) continue;
            const closeness = 1 - Math.min(1, Math.max(0, ahead) / 740);
            const width = dangerWidth[item.kind];
            if (width) {
              const gap = Math.abs(item.y - lane);
              if (gap < width) cost += (7 + (width - gap) * 0.15) * closeness;
              else if (gap < width + 38) cost -= 0.35 * closeness;
            } else if (item.kind === 'corn' || item.kind === 'golden' || item.kind === 'shield' || item.kind === 'cider' || item.kind === 'chili') {
              const worth = item.kind === 'golden' ? 3.2 : item.kind === 'shield' ? 2.6 : item.kind === 'chili' ? 3 : item.kind === 'cider' ? 2.4 : 1.3;
              if (Math.abs(item.y - lane) < 52) cost -= worth * closeness;
            } else if (item.kind === 'hay' || item.kind === 'barrel') {
              if (Math.abs(item.y - lane) < 76) cost -= 1.2 * closeness;
            }
          }
          if (cost < bestCost) { bestCost = cost; bestY = lane; }
        }

        const desiredX = 586 + Math.sin(tick * 0.011) * 58;
        hold('ArrowLeft', d.turkey.x > desiredX + 12);
        hold('ArrowRight', d.turkey.x < desiredX - 12);
        hold('ArrowUp', d.turkey.y > bestY + 9);
        hold('ArrowDown', d.turkey.y < bestY - 9);

        const farmerGap = d.farmer.x - d.turkey.x;
        const threatened = farmerGap > -190 && farmerGap < 110;
        if (threatened && d.cooldowns.decoy <= 0 && d.decoys < 1) tap('KeyF');
        if ((threatened || d.farmer.lunge > 0.1) && d.cooldowns.dash <= 0 && d.turkey.invulnerable <= 0) tap('ShiftLeft');
        if (d.nearCover && d.cooldowns.hide <= 0 && !d.turkey.hidden && tick % 90 === 0) tap('Space');
        else if (threatened && farmerGap > -105 && d.cooldowns.hide <= 0) tap('Space');
        if (d.chain.timer < 0.9 && d.chain.count > 0 && d.cooldowns.dash <= 0) tap('ShiftLeft');

        if (tick % 26 === 0) window.__gameTest.chargeAll();
        for (const name of Object.keys(powerCodes)) {
          const meter = d[name];
          if (!meter || meter.active > 0) continue;
          if (meter.charge < 100 && tick % 34 === 0) window.__gameTest.charge(name);
          if (meter.ready && meter.cooldown <= 0) tap(powerCodes[name]);
        }
        await new Promise((resolve) => setTimeout(resolve, 18));
      }
      for (const code of held) hold(code, false);
      return { debug: window.__gameDebug(), ticks: tick, timedOut: performance.now() - startVirtual >= 150000 };
    }, frameBudget);
    results.push(final.debug);
    console.log(`trial ${trial + 1}:`, JSON.stringify(final));
  }

  results.sort((a, b) => b.score - a.score);
  const best = results[0];
  console.log('BEST', JSON.stringify(best));
  console.log('problems:', failures.length ? failures : 'none');
  if (failures.length) process.exitCode = 1;
  if (targetScore > 0 && best.score <= targetScore) {
    console.log(`FAIL: best score ${best.score} did not exceed ${targetScore}`);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
