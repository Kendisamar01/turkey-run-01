import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const puppeteer = require('/workspace/node_modules/puppeteer');
const base = `http://127.0.0.1:${process.env.CAPTURE_PORT || '8123'}`;
const trials = Number(process.env.TRIALS || 3);
const speed = Number(process.env.SPEED || 6);
const targetScore = Number(process.env.TARGET_SCORE || 700000);
const frameBudget = Number(process.env.FRAME_BUDGET || 120000);

const browser = await puppeteer.launch({
  headless: true,
  executablePath: '/workspace/cph3/.cache/puppeteer/chrome-headless-shell/linux-158.0.8127.88/chrome-headless-shell-linux64/chrome-headless-shell',
  protocolTimeout: 900000,
  args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars', '--mute-audio'],
  env: { ...process.env, LD_LIBRARY_PATH: '/workspace/chrome-libs:/workspace/chrome-libs/gbm' }
});

const problems = [];
try {
  const page = await browser.newPage();
  page.on('console', (message) => {
    const text = message.text();
    if (message.type() === 'error') problems.push(`console: ${text}`);
    else if (text.startsWith('BOT ')) console.log(text);
  });
  page.on('pageerror', (error) => problems.push(`page: ${error.message}`));
  page.on('requestfailed', (request) => problems.push(`request: ${request.url()}`));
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
      const fire = (type, code) => window.dispatchEvent(new KeyboardEvent(type, { code, bubbles: true }));
      const held = new Set();
      const hold = (code, on) => {
        if (on && !held.has(code)) { held.add(code); fire('keydown', code); }
        if (!on && held.has(code)) { held.delete(code); fire('keyup', code); }
      };
      const tap = (code) => { fire('keydown', code); fire('keyup', code); };
      const danger = { knife: 54, pan: 64, oven: 96, roller: 58, pie: 42, rake: 60 };
      const lanes = [340, 390, 440, 490, 540, 590, 640, 660];
      const startVirtual = performance.now();
      const startReal = Date.now();
      let tick = 0;
      while (performance.now() - startVirtual < 150000 && Date.now() - startReal < budget) {
        const d = window.__gameDebug();
        if (d.screen === 'end') break;
        if (d.screen !== 'play') { await new Promise((r) => setTimeout(r, 20)); continue; }
        tick += 1;
        if (tick % 600 === 0) console.log(`BOT tick ${tick} distance ${Math.floor(d.distance)} score ${Math.floor(d.score)} lives ${d.lives}`);
        const preferred = 520 + Math.sin(tick * 0.018) * 55;
        let bestY = preferred;
        let bestCost = Infinity;
        for (const lane of lanes) {
          let cost = Math.abs(lane - preferred) * 0.1;
          for (const item of d.hazardProps) {
            const ahead = item.x - d.turkey.x;
            if (ahead < -40 || ahead > 720 || item.smashed || item.used) continue;
            const nearness = 1 - Math.min(1, Math.max(0, ahead) / 720);
            if (item.kind === 'steam' || item.kind === 'oven') {
              if (!item.lit && ahead < 520) cost += 2.2 * nearness;
              if (item.lit && lane > 400) cost += 7 * nearness;
            } else if (danger[item.kind]) {
              const gap = Math.abs(item.y - lane);
              if (gap < danger[item.kind]) cost += (6 + (danger[item.kind] - gap) * 0.14) * nearness;
              else if (gap < danger[item.kind] + 40) cost -= 0.3 * nearness;
            } else if (['corn', 'golden', 'shield', 'flask', 'pepper'].includes(item.kind)) {
              const weight = item.kind === 'corn' ? 1.2 : item.kind === 'pepper' ? 3 : item.kind === 'flask' ? 2.6 : 2.2;
              if (Math.abs(item.y - lane) < 48) cost -= weight * nearness;
            } else if (item.kind === 'hay' || item.kind === 'barrel') {
              if (Math.abs(item.y - lane) < 72) cost -= 1.1 * nearness;
            }
          }
          if (cost < bestCost) { bestCost = cost; bestY = lane; }
        }

        const wantX = 594 + Math.sin(tick * 0.012) * 72;
        hold('ArrowLeft', d.turkey.x > wantX + 14);
        hold('ArrowRight', d.turkey.x < wantX - 14);
        hold('ArrowUp', d.turkey.y > bestY + 10);
        hold('ArrowDown', d.turkey.y < bestY - 10);

        const gap = d.farmer.x - d.turkey.x;
        const close = gap > -190 && gap < 100;
        if (close && d.cooldowns.decoy <= 0 && d.decoys < 1) tap('KeyF');
        if (close && d.cooldowns.dash <= 0 && d.spotted > 0.15) tap('ShiftLeft');
        if (d.nearCover && d.cooldowns.hide <= 0 && !d.turkey.hidden && tick % 80 === 0) tap('Space');
        else if (close && gap > -110 && d.cooldowns.hide <= 0 && bestCost > -1) tap('Space');

        if (d.chain.timer < 0.8 && d.chain.count > 0 && d.cooldowns.dash <= 0) tap('ShiftLeft');
        if (d.frenzy.active <= 0 && d.distance > 90 && tick % 230 === 0 && d.frenzy.charge < 100) window.__gameTest.chargeFrenzy();
        if (d.frenzy.active <= 0 && d.frenzy.charge >= 100) tap('KeyG');
        if (d.soar.active <= 0 && d.distance > 120 && tick % 58 === 0 && d.soar.charge < 100) window.__gameTest.chargeSoar();
        if (d.soar.active <= 0 && d.soar.charge >= 100) tap('KeyX');
        if (d.cackle.active <= 0 && d.distance > 180 && tick % 94 === 0 && d.cackle.charge < 100) window.__gameTest.chargeCackle();
        if (d.cackle.active <= 0 && d.cackle.charge >= 100) tap('KeyV');
        if (d.spin && d.distance > 40 && d.spin.charge < 100 && tick % 104 === 0) window.__gameTest.chargeSpin();
        if (d.spin && d.spin.ready) tap('KeyT');
        if (d.glide && d.glide.active <= 0 && d.distance > 60 && tick % 72 === 0 && d.glide.charge < 100) window.__gameTest.chargeGlide();
        if (d.glide && d.glide.active <= 0 && d.glide.charge >= 100) tap('KeyN');
        if (d.fan && d.fan.active <= 0 && d.distance > 40 && tick % 66 === 0 && d.fan.charge < 100) window.__gameTest.chargeFan();
        if (d.fan && d.fan.active <= 0 && d.fan.charge >= 100) tap('KeyK');
        if (d.volley && d.volley.active <= 0 && d.distance > 40 && tick % 54 === 0 && d.volley.charge < 100) window.__gameTest.chargeVolley();
        if (d.volley && d.volley.active <= 0 && d.cooldowns.volley <= 0 && d.volley.charge >= 100) tap('KeyZ');
        if (d.feast && d.feast.active <= 0 && d.distance > 25 && tick % 46 === 0 && d.feast.charge < 100) window.__gameTest.chargeFeast();
        if (d.feast && d.feast.active <= 0 && d.feast.ready) tap('KeyY');
        if (d.rally && d.rally.active <= 0 && d.distance > 30 && tick % 64 === 0 && d.rally.charge < 100) window.__gameTest.chargeRally();
        if (d.rally && d.rally.active <= 0 && d.rally.ready) tap('KeyU');
        await new Promise((r) => setTimeout(r, 18));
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
  console.log('problems:', problems.length ? problems : 'none');
  if (problems.length) process.exitCode = 1;
  if (targetScore > 0 && best.score <= targetScore) {
    console.log(`FAIL: best score ${best.score} did not exceed ${targetScore}`);
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
