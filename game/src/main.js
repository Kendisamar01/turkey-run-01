import { makeRenderer } from './renderer.js';
import { makeControls } from './input.js';
import { makeSoundscape } from './audio.js';
import { applyShot } from './shot-staging.js';
import { debugReport, finishRun, makeRun, restartRun, updateWorld } from './world.js';
import { fillMeter, POWER_NAMES } from './powers.js';

const canvas = document.getElementById('stage');
const announcement = document.getElementById('announcement');
const renderer = makeRenderer(canvas);
const controls = makeControls(canvas, renderer.locate);
const sound = makeSoundscape();
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || Math.floor(Date.now() % 1000000);
const run = makeRun(seed);

let lastStamp = 0;
let pointerAction = null;
let announced = '';
let ready = false;

applyShot(run, params);

function say(text) {
  if (text === announced) return;
  announced = text;
  announcement.textContent = text;
}

function statusLine() {
  if (run.mode === 'title') return 'Title screen — press Enter to start the gobble getaway';
  if (run.mode === 'pause' || run.mode === 'paused') return 'Paused — press P to resume or R to restart';
  if (run.mode === 'end') {
    return `${run.outcome === 'escaped' ? 'Escaped' : 'Caught'} — score ${Math.floor(run.score)} — press Enter to run again`;
  }
  const extras = [];
  if (run.golden > 0) extras.push('golden corn');
  if (run.chili.active > 0) extras.push('chili rush');
  if (run.cascade.active > 0) extras.push('harvest cascade');
  if (run.meters.halo.active > 0) extras.push('molasses time');
  if (run.meters.rally.active > 0) extras.push('gobble rally');
  const suffix = extras.length ? ` — ${extras.join(', ')}` : '';
  return `Running — ${Math.floor(run.distance)} metres — chain x${run.chain.mult.toFixed(1)}${suffix}`;
}

function releasePointer() {
  if (pointerAction) {
    controls.hold(pointerAction, false);
    pointerAction = null;
  }
}

function handlePointer() {
  const pointer = controls.pointer;
  if (!pointer.clicked) return;
  pointer.clicked = false;
  const target = renderer.view.targets.find((item) =>
    pointer.uiX >= item.x && pointer.uiX <= item.x + item.w &&
    pointer.uiY >= item.y && pointer.uiY <= item.y + item.h
  );
  if (target) {
    if (target.action === 'left' || target.action === 'right' || target.action === 'up' || target.action === 'down') {
      pointerAction = target.action;
      controls.hold(target.action, true);
    } else {
      controls.press(target.action);
    }
    return;
  }
  if (run.mode === 'title' || run.mode === 'end') controls.press('start');
}

function handleMeta() {
  if (controls.take('mute')) {
    sound.toggle();
    renderer.view.soundOn = sound.isOn();
  }
  if (controls.take('start')) {
    if (run.mode === 'title' || run.mode === 'end') {
      sound.cue('start');
      restartRun(run, seed + Math.floor(run.distance * 13) + Math.floor(run.clock * 7));
    }
    return;
  }
  if (controls.take('pause')) {
    if (run.mode === 'play') run.mode = 'paused';
    else if (run.mode === 'paused' || run.mode === 'pause') run.mode = 'play';
  }
  if (controls.take('restart') && run.mode !== 'title') {
    restartRun(run, seed + run.lives * 31 + Math.floor(run.clock * 3));
  }
}

function frame(stamp) {
  const delta = lastStamp ? Math.min(0.06, Math.max(0, (stamp - lastStamp) / 1000)) : 0;
  lastStamp = stamp;
  handlePointer();
  handleMeta();
  if (run.mode === 'play') updateWorld(run, controls, delta, sound);
  else run.fx.advance(delta);
  sound.update(run, delta);
  renderer.paint(run, stamp / 1000);
  say(statusLine());
  if (!ready) {
    ready = true;
    window.__shotReady = true;
  }
  requestAnimationFrame(frame);
}

window.addEventListener('resize', renderer.resize);
window.addEventListener('pointerup', releasePointer);
window.addEventListener('pointercancel', releasePointer);
window.addEventListener('keydown', () => sound.wake(), { once: true });
canvas.addEventListener('pointerdown', () => sound.wake(), { once: true });

window.__gameDebug = () => debugReport(run, controls.queued());

window.__gameTest = {
  charge(name) {
    if (POWER_NAMES.includes(name)) fillMeter(run.meters, name);
  },
  chargeFrenzy() { fillMeter(run.meters, 'frenzy'); },
  chargeSoar() { fillMeter(run.meters, 'soar'); },
  chargeCackle() { fillMeter(run.meters, 'cackle'); },
  chargeSpin() { fillMeter(run.meters, 'spin'); },
  chargeHusk() { fillMeter(run.meters, 'spin'); },
  chargeGlide() { fillMeter(run.meters, 'glide'); },
  chargeFan() { fillMeter(run.meters, 'fan'); },
  chargeVolley() { fillMeter(run.meters, 'volley'); },
  chargeFeast() { fillMeter(run.meters, 'feast'); },
  chargeRally() { fillMeter(run.meters, 'rally'); },
  chargeGust() { fillMeter(run.meters, 'gust'); },
  chargeWind() { fillMeter(run.meters, 'gust'); },
  chargeHalo() { fillMeter(run.meters, 'halo'); },
  chargeAll() {
    for (const name of POWER_NAMES) fillMeter(run.meters, name);
  },
  setShield(value) { run.bird.shield = value ? 1 : 0; },
  setGolden(span) { run.golden = span; },
  setDistance(metres) {
    run.distance = metres;
    run.progress = Math.min(1, metres / 900);
  },
  setChain(count) {
    run.chain.count = count;
    run.chain.peak = Math.max(run.chain.peak, count);
    run.chain.mult = 1 + Math.min(6, Math.floor(count / 3)) * 0.44;
  },
  setCascade(uses) {
    run.cascade.uses = uses;
    run.cascade.bursts = uses;
  },
  finish(result) { finishRun(run, result || 'escaped', sound); },
  powerNames: [...POWER_NAMES],
  markers: [
    'decoy', 'chain', 'cascade', 'frenzy', 'soar', 'rush', 'cackle',
    'husk', 'glide', 'fan', 'volley', 'feast', 'rally', 'wind',
    'autumn', 'halo', 'molasses'
  ]
};

requestAnimationFrame(frame);
