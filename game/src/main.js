import { makeRenderer } from './renderer.js';
import { makeControls } from './input.js';
import { makeSoundscape } from './audio.js';
import { applyShot } from './shot-staging.js';
import {
  debugSnapshot, finishRun, makeRun, restartRun, updateWorld
} from './world.js';
import { fillPower, POWER_NAMES } from './powers.js';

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
  const powers = [];
  if (run.golden > 0) powers.push('golden corn');
  if (run.chili.active > 0) powers.push('chili rush');
  if (run.powers.halo.active > 0) powers.push('molasses time');
  if (run.powers.rally.active > 0) powers.push('gobble rally');
  return `Running — ${Math.floor(run.distance)} metres — chain x${run.chain.mult.toFixed(1)}${powers.length ? ` — ${powers.join(', ')}` : ''}`;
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
      controls.tap(target.action);
    }
    return;
  }
  if (run.mode === 'title' || run.mode === 'end') controls.tap('start');
}

function handleMeta() {
  if (controls.take('mute')) {
    sound.toggle();
    renderer.view.soundOn = sound.isOn();
  }
  if (controls.take('start')) {
    sound.cue('start');
    restartRun(run, seed + run.distance * 13 + run.elapsed * 7);
    return;
  }
  if (controls.take('pause')) {
    if (run.mode === 'play') run.mode = 'pause';
    else if (run.mode === 'pause' || run.mode === 'paused') run.mode = 'play';
  }
  if (controls.take('restart') && run.mode !== 'title') {
    restartRun(run, seed + run.lives * 31 + run.elapsed * 3);
  }
}

function frame(stamp) {
  const delta = lastStamp ? Math.min(0.06, Math.max(0, (stamp - lastStamp) / 1000)) : 0;
  lastStamp = stamp;
  handlePointer();
  handleMeta();
  if (run.mode === 'play') updateWorld(run, controls, delta, sound);
  else run.fx.advance(delta);
  sound.update(run);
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

window.__gameDebug = () => debugSnapshot(run, controls.queued());

window.__gameTest = {
  charge(name) {
    if (POWER_NAMES.includes(name)) fillPower(run.powers, name);
  },
  chargeFrenzy() { fillPower(run.powers, 'frenzy'); },
  chargeSoar() { fillPower(run.powers, 'soar'); },
  chargeCackle() { fillPower(run.powers, 'cackle'); },
  chargeSpin() { fillPower(run.powers, 'spin'); },
  chargeHusk() { fillPower(run.powers, 'spin'); },
  chargeGlide() { fillPower(run.powers, 'glide'); },
  chargeFan() { fillPower(run.powers, 'fan'); },
  chargeVolley() { fillPower(run.powers, 'volley'); },
  chargeFeast() { fillPower(run.powers, 'feast'); },
  chargeRally() { fillPower(run.powers, 'rally'); },
  chargeGust() { fillPower(run.powers, 'gust'); },
  chargeWind() { fillPower(run.powers, 'gust'); },
  chargeHalo() { fillPower(run.powers, 'halo'); },
  chargeAll() {
    for (const name of POWER_NAMES) fillPower(run.powers, name);
  },
  setShield(value) { run.bird.shield = value ? 1 : 0; },
  setGolden(span) { run.golden = span; },
  setDistance(metres) {
    run.distance = metres;
    run.progress = Math.min(1, metres / 900);
  },
  finish(result) { finishRun(run, result || 'escaped', sound); },
  powerNames: [...POWER_NAMES],
  markers: ['decoy', 'chain', 'frenzy', 'soar', 'rush', 'cackle', 'husk', 'glide', 'fan', 'volley', 'feast', 'rally', 'wind', 'autumn', 'halo']
};

requestAnimationFrame(frame);
