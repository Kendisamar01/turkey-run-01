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

const stage = document.getElementById('stage');
const announcement = document.getElementById('announcement');
const query = new URLSearchParams(window.location.search);
const openingSeed = Number(query.get('seed')) || 7;
const run = makeRun(openingSeed);
const staged = stageShot(run);
const view = createView(stage);
const controls = createControls(stage, view.toScene);
const sound = createSoundscape();
const spin = createHuskSpin();
if (staged) stageHuskSpin(spin, run);
else resetHuskSpin(spin, run);

const brush = stage.getContext('2d', { alpha: false });
let restarts = 0;
let heldTouch = null;
let ready = false;
let previous = performance.now();
let accumulator = 0;

function announce(message) {
  announcement.textContent = message;
}

function launchRun() {
  restarts += 1;
  restartRun(run, openingSeed + restarts * 7919);
  resetHuskSpin(spin, run);
  sound.wake();
  announce('Running: farmyard to kitchen');
}

function syncPads() {
  const pointer = controls.pointer;
  if (view.ui.compact && run.screen === 'play' && (pointer.down || pointer.clicked)) {
    const husk = huskHitBox(view.ui);
    if (husk && pointer.clicked && pointer.uiX >= husk.x && pointer.uiX <= husk.x + husk.w
      && pointer.uiY >= husk.y && pointer.uiY <= husk.y + husk.h) {
      queueHuskTap(spin);
    }
    const action = touchAt(pointer.uiX, pointer.uiY, view.ui);
    if (action === 'pause') {
      if (pointer.clicked) controls.press('pause');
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
    if (pointer.clicked && action) controls.press(action);
  } else if (heldTouch) {
    controls.hold(heldTouch, false);
    heldTouch = null;
  }
}

function handleMenus() {
  if (staged) return;
  if (controls.take('mute')) {
    const on = sound.toggle();
    announce(on ? 'Sound on' : 'Sound off');
  }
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
  if (!staged) {
    updateWorld(run, controls, SPECS.step, sound);
    advanceHuskSpin(run, spin, controls, SPECS.step, sound);
  }
  controls.finish();
}

function paintOverlay(clock) {
  const ui = view.ui;
  const focusX = ui.compact ? clamp(run.bird.x + 70 - ui.w / 2, 0, VIEW.width - ui.w) : 0;
  brush.save();
  brush.translate(ui.offsetX, ui.offsetY);
  brush.scale(ui.scale, ui.scale);
  brush.translate(-focusX, 0);
  drawHuskWorld(brush, run, spin, clock);
  brush.restore();

  brush.save();
  brush.translate(ui.offsetX, ui.offsetY);
  brush.scale(ui.scale, ui.scale);
  drawHuskHud(brush, run, spin, clock, ui);
  brush.restore();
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
  }
};

window.__gameDebug = () => ({
  screen: run.screen,
  distance: Math.floor(run.distance),
  score: Math.floor(run.score),
  lives: run.lives,
  stage: run.scene.id,
  spotted: Number(run.spotted.toFixed(2)),
  farmer: {
    x: Math.round(run.farmer.x),
    y: Math.round(run.farmer.y),
    state: run.farmer.state,
    lunge: Number(run.farmer.lunge.toFixed(2))
  },
  turkey: {
    x: Math.round(run.bird.x),
    y: Math.round(run.bird.y),
    groundY: Math.round(run.bird.groundY),
    hidden: run.bird.veiled,
    dash: Number(run.bird.burstLeft.toFixed(2)),
    invulnerable: Number(run.bird.grace.toFixed(2))
  },
  chain: {
    count: run.streak.count,
    peak: run.streak.peak,
    multiplier: Number(run.streak.mult.toFixed(2)),
    timer: Number(run.streak.left.toFixed(2))
  },
  decoys: run.decoys.length,
  shield: run.bird.guard,
  golden: Number(run.power.golden.toFixed(2)),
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
  spin: huskSnapshot(spin, run),
  smashes: run.smashes,
  particles: run.particles.items.length,
  hazards: propSnapshot(run.props),
  cooldowns: {
    hide: Number(run.bird.veilCooldown.toFixed(2)),
    dash: Number(run.bird.burstCooldown.toFixed(2)),
    decoy: Number(run.power.lureCooldown.toFixed(2))
  },
  tutorial: { ...run.tutorial.used },
  input: {
    uiX: Math.round(controls.pointer.uiX),
    uiY: Math.round(controls.pointer.uiY),
    down: controls.pointer.down,
    clicked: controls.pointer.clicked,
    compact: view.ui.compact,
    uiW: Math.round(view.ui.w),
    touchAction: touchAt(controls.pointer.uiX, controls.pointer.uiY, view.ui)
  }
});

function frame(now) {
  const step = Math.min(0.05, Math.max(0, (now - previous) / 1000));
  previous = now;
  accumulator += step;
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
