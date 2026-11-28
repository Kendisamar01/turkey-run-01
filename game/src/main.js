import { clamp, SPECS, VIEW } from './config.js';
import { makeRun, restartRun, updateWorld } from './world.js';
import { createView } from './renderer.js';
import { createControls } from './input.js';
import { createSoundscape } from './audio.js';
import { propSnapshot } from './hazards.js';
import { stageShot } from './shot-staging.js';
import { touchAt } from './render/mobile.js';
import {
  createHuskSpin, resetHuskSpin, stageHuskSpin, advanceHuskSpin,
  drawHuskWorld, drawHuskHud, huskSnapshot, queueHuskTap,
  fillHuskSpin, huskHitBox
} from './husk-spin.js';
import {
  createGravyGlide, resetGravyGlide, advanceGravyGlide,
  settleGravyGlide, gravySnapshot, drawGravyWorld, fillGravyGlide
} from './gravy-glide.js';
import {
  createFeatherFan, resetFeatherFan, advanceFeatherFan,
  settleFeatherFan, featherSnapshot, drawFeatherWorld, fillFeatherFan
} from './feather-fan.js';
import {
  createVolley, resetVolley, drawVolleyWorld,
  volleySnapshot, fillVolley
} from './cranberry-volley.js';
import {
  createHarvestFeast, resetHarvestFeast, fillHarvestFeast,
  harvestSnapshot, drawHarvestWorld
} from './harvest-feast.js';
import {
  createRally, resetRally, stageRally, advanceRally, settleRally,
  rallySnapshot, drawRallyWorld, drawRallyHud, fillRally
} from './gobble-rally.js';
import { drawFrenzyWorld } from './frenzy.js';
import { drawSoarWorld } from './soar.js';
import { drawRushWorld } from './rush.js';
import { drawCackleWorld } from './cackle.js';
import {
  createAutumnFlair, advanceAutumnFlair, drawAutumnWorld,
  drawTitleFlair, drawEndFlair
} from './render/autumn-flair.js';

const surface = document.getElementById('stage');
const announcement = document.getElementById('announcement');
const query = new URLSearchParams(window.location.search);
const openingSeed = Number(query.get('seed')) || 7;
const run = makeRun(openingSeed);
const shotName = stageShot(run) ? query.get('shot') : null;
const glide = run.glide;
const fan = run.fan;
const spin = run.spin;
const volley = run.volley;
const feast = run.feast;
const rally = run.rally;
const flair = createAutumnFlair();
const view = createView(surface);
const controls = createControls(surface, view.toScene);
const sound = createSoundscape();

if (!shotName) {
  resetGravyGlide(glide, run);
  resetFeatherFan(fan, run);
  resetHuskSpin(spin);
  resetVolley(volley);
  resetHarvestFeast(feast);
  resetRally(rally, run);
} else {
  stageHuskSpin(spin, run);
}

const brush = surface.getContext('2d', { alpha: false });
let restarts = 0;
let heldTouch = null;
let ready = false;
let previous = performance.now();
let accumulator = 0;
let lastScreen = run.screen;

function announce(text) {
  announcement.textContent = text;
}

function launchRun() {
  restarts += 1;
  restartRun(run, openingSeed + restarts * 7919);
  resetHuskSpin(spin);
  resetGravyGlide(glide, run);
  resetFeatherFan(fan, run);
  resetVolley(volley);
  resetHarvestFeast(feast);
  resetRally(rally, run);
  sound.wake();
  sound.cue('start');
  lastScreen = 'play';
  announce('Running: farmyard to kitchen');
}

function syncPads() {
  const finger = controls.pointer;
  const playing = view.ui.compact && run.screen === 'play' && (finger.down || finger.clicked);
  if (!playing) {
    if (heldTouch) {
      controls.hold(heldTouch, false);
      heldTouch = null;
    }
    return;
  }
  const huskZone = huskHitBox(view.ui);
  if (huskZone && finger.clicked && finger.uiX >= huskZone.x && finger.uiX <= huskZone.x + huskZone.w &&
    finger.uiY >= huskZone.y && finger.uiY <= huskZone.y + huskZone.h) {
    queueHuskTap(spin);
  }
  const action = touchAt(finger.uiX, finger.uiY, view.ui);
  if (action === 'pause') {
    if (finger.clicked) controls.press('pause');
    return;
  }
  if (action && controls.holdable.has(action)) {
    if (heldTouch !== action) {
      if (heldTouch) controls.hold(heldTouch, false);
      heldTouch = action;
      controls.hold(action, true);
    }
  } else if (heldTouch) {
    controls.hold(heldTouch, false);
    heldTouch = null;
  }
  if (finger.clicked && action) controls.press(action);
}

function handleMenus() {
  if (shotName) return;
  if (controls.take('mute')) announce(sound.toggle() ? 'Sound on' : 'Sound off');
  if (run.screen === 'title') {
    if (controls.takeClick() || controls.take('start')) launchRun();
    return;
  }
  if (run.screen === 'end') {
    if (controls.takeClick() || controls.take('restart') || controls.take('start')) launchRun();
    return;
  }
  if (run.screen === 'paused') {
    if (controls.take('restart')) {
      launchRun();
      return;
    }
    if (controls.take('pause') || controls.take('start') || controls.takeClick()) {
      run.screen = 'play';
      announce('Running: farmyard to kitchen');
    }
    return;
  }
  if (controls.take('pause')) {
    run.screen = 'paused';
    announce('Paused');
  }
}

function simulate() {
  syncPads();
  handleMenus();
  if (shotName) {
    controls.finish();
    return;
  }
  updateWorld(run, controls, SPECS.step, sound);
  if (run.screen === 'play') {
    advanceGravyGlide(run, glide, controls, SPECS.step, sound);
    advanceFeatherFan(fan, run, controls, SPECS.step, sound);
    advanceRally(rally, run, controls, SPECS.step, sound);
  }
  if (lastScreen === 'play' && run.screen === 'end') {
    settleFeatherFan(fan, run);
    settleGravyGlide(glide, run);
    settleRally(rally, run);
  }
  lastScreen = run.screen;
  advanceHuskSpin(run, spin, controls, SPECS.step, sound);
  advanceAutumnFlair(flair, run, SPECS.step);
  controls.finish();
}

function paintOverlay(clock) {
  const ui = view.ui;
  const focusX = ui.compact ? clamp(run.bird.x + 70 - ui.w / 2, 0, VIEW.width - ui.w) : 0;
  brush.save();
  brush.translate(ui.offsetX, ui.offsetY);
  brush.scale(ui.scale, ui.scale);
  brush.translate(-focusX, 0);
  drawAutumnWorld(brush, run, flair, clock);
  if (run.screen === 'play' || run.screen === 'paused') {
    drawFrenzyWorld(brush, run);
    drawSoarWorld(brush, run);
    drawRushWorld(brush, run);
    drawCackleWorld(brush, run);
    drawVolleyWorld(brush, run, volley, clock);
    drawHarvestWorld(brush, run, feast, clock);
    drawGravyWorld(brush, run, glide, clock);
    drawFeatherWorld(brush, run, fan, clock);
    drawRallyWorld(brush, run, rally, clock);
    drawHuskWorld(brush, run, spin, clock);
  }
  brush.restore();

  brush.save();
  brush.translate(ui.offsetX, ui.offsetY);
  brush.scale(ui.scale, ui.scale);
  if (run.screen === 'title') drawTitleFlair(brush, flair, clock, ui);
  if (run.screen === 'end') drawEndFlair(brush, run, flair, clock, ui);
  if (!ui.compact && (run.screen === 'play' || run.screen === 'paused')) drawRallyHud(brush, rally, 364, 724, 320);
  drawHuskHud(brush, run, spin, clock, ui);
  brush.restore();
}

function farmerReport() {
  return {
    x: Math.round(run.farmer.x),
    y: Math.round(run.farmer.y),
    state: run.farmer.state,
    lunge: Number(run.farmer.lunge.toFixed(2))
  };
}

function birdReport() {
  return {
    x: Math.round(run.bird.x),
    y: Math.round(run.bird.y),
    groundY: Math.round(run.bird.groundY),
    hidden: run.bird.veiled,
    dash: Number(run.bird.burst.toFixed(2)),
    invulnerable: Number(run.bird.grace.toFixed(2))
  };
}

function streakReport() {
  return {
    count: run.streak.count,
    peak: run.streak.peak,
    multiplier: Number(run.streak.mult.toFixed(2)),
    timer: Number(run.streak.left.toFixed(2))
  };
}

function cooldownReport() {
  return {
    hide: Number(run.bird.veilCooldown.toFixed(2)),
    dash: Number(run.bird.burstCooldown.toFixed(2)),
    decoy: Number(run.power.lureCooldown.toFixed(2)),
    fan: Number(fan.cooldown.toFixed(2)),
    volley: Number(volley.cooldown.toFixed(2)),
    feast: Number(feast.cooldown.toFixed(2)),
    rally: Number(rally.cooldown.toFixed(2))
  };
}

function inputReport() {
  return {
    uiX: Math.round(controls.pointer.uiX),
    uiY: Math.round(controls.pointer.uiY),
    down: controls.pointer.down,
    clicked: controls.pointer.clicked,
    compact: view.ui.compact,
    uiW: Math.round(view.ui.w),
    taps: controls.pending(),
    touchAction: touchAt(controls.pointer.uiX, controls.pointer.uiY, view.ui)
  };
}

window.__gameTest = {
  chargeFrenzy() {
    run.frenzy.charge = 100;
    run.frenzy.ready = true;
  },
  chargeSoar() {
    run.soar.charge = 100;
    run.soar.ready = true;
  },
  chargeCackle() {
    run.cackle.charge = 100;
    run.cackle.ready = true;
  },
  chargeSpin() {
    fillHuskSpin(spin);
  },
  chargeGlide() {
    fillGravyGlide(glide);
  },
  chargeFan() {
    fillFeatherFan(fan);
  },
  chargeVolley() {
    fillVolley(volley);
  },
  chargeFeast() {
    fillHarvestFeast(feast);
  },
  chargeRally() {
    fillRally(rally);
  }
};

window.__gameDebug = () => ({
  screen: run.screen,
  distance: Math.floor(run.distance),
  score: Math.floor(run.score),
  lives: run.lives,
  stage: run.scene.id,
  spotted: Number(run.spotted.toFixed(2)),
  nearCover: Boolean(run.nearCover),
  farmer: farmerReport(),
  turkey: birdReport(),
  chain: streakReport(),
  decoys: run.decoys.length,
  shield: run.bird.guard,
  golden: Number(run.power.golden.toFixed(2)),
  sneaks: run.sneaks,
  frenzy: {
    charge: Math.floor(run.frenzy.charge),
    active: Number(run.frenzy.active.toFixed(2)),
    uses: run.frenzy.uses
  },
  soar: {
    charge: Math.floor(run.soar.charge),
    active: Number(run.soar.active.toFixed(2)),
    lift: Math.round(run.soar.lift),
    uses: run.soar.uses,
    ready: run.soar.ready
  },
  rush: { active: Number(run.rush.active.toFixed(2)), uses: run.rush.uses },
  cackle: {
    charge: Math.floor(run.cackle.charge),
    active: Number(run.cackle.active.toFixed(2)),
    uses: run.cackle.uses,
    ready: run.cackle.ready
  },
  glide: gravySnapshot(glide),
  fan: featherSnapshot(fan),
  spin: huskSnapshot(spin, run),
  volley: volleySnapshot(volley),
  feast: harvestSnapshot(feast),
  rally: rallySnapshot(rally),
  smashes: run.smashes,
  particles: run.particles.particles.length,
  hazards: propSnapshot(run.props),
  hazardProps: run.props.map((item) => ({
    x: Math.round(item.x),
    y: Math.round(item.y),
    kind: item.kind,
    lit: Boolean(item.lit),
    smashed: Boolean(item.smashed),
    used: Boolean(item.used)
  })),
  cooldowns: cooldownReport(),
  tutorial: { ...run.tutorial.used },
  input: inputReport()
});

function frame(now) {
  const delta = Math.min(0.05, Math.max(0, (now - previous) / 1000));
  previous = now;
  accumulator += delta;
  while (accumulator >= SPECS.step) {
    simulate();
    accumulator -= SPECS.step;
  }
  sound.update(run);
  view.draw(run, controls, now / 1000, sound);
  paintOverlay(now / 1000);
  if (!ready) {
    ready = true;
    window.__shotReady = true;
  }
  window.requestAnimationFrame(frame);
}

announce('Title: The Great Gobble Getaway');
window.requestAnimationFrame(frame);
