import { HUES, RECORD_KEY, SPECS } from './config.js';
import { makeRun, restartRun, setRunBanner, updateWorld } from './world.js';
import { createView } from './renderer.js';
import { createControls } from './input.js';
import { createSoundscape } from './audio.js';
import { stageShot } from './shot-staging.js';

const surface = document.getElementById('stage');
const announcement = document.getElementById('announcement');
const query = new URLSearchParams(window.location.search);
const openingSeed = Number(query.get('seed')) || 7;
const view = createView(surface);
const controls = createControls(surface, view.toScene);
const sound = createSoundscape();
const run = makeRun(openingSeed);
const staged = stageShot(run);

let record = 0;
try { record = Number(window.localStorage.getItem(RECORD_KEY)) || 0; } catch { record = 0; }
if (!staged) run.best = record;

let round = 0;
let clock = 0;
let residual = 0;
let lastTime = performance.now();
let saidScreen = '';
let heldTouch = new Set();

function say(screen) {
  const lines = {
    title: 'Title screen. Press Enter or click to start the turkey escape.',
    play: 'Running. Move, hide, dash, drop decoys, ignite frenzy with G and soar with X.',
    paused: 'Paused. Press P or click to continue.',
    end: run.result === 'escaped' ? 'Escaped. Press R to run again.' : 'Caught. Press R to run again.'
  };
  if (announcement) announcement.textContent = lines[screen] || '';
}

function beginRun() {
  round += 1;
  restartRun(run, openingSeed + round * 7919);
  run.best = record;
  residual = 0;
  sound.wake();
  sound.cue('start');
  sound.setMood(0, 0);
  sound.begin();
}

function storeRecord() {
  const total = Math.floor(run.score);
  if (total <= record) return;
  record = total;
  run.best = record;
  try { window.localStorage.setItem(RECORD_KEY, String(record)); } catch { return; }
}

function propSnapshot() {
  return run.props.items.map((item) => ({
    type: item.type, x: Math.round(item.x), y: Math.round(item.y),
    active: item.live, hit: item.struck, spent: item.spent
  }));
}

window.__gameTest = {
  chargeFrenzy() {
    run.frenzy.charge = SPECS.frenzyCost;
    run.frenzy.ready = true;
  },
  chargeSoar() {
    run.soar.charge = SPECS.soarCost;
    run.soar.ready = true;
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
    x: Math.floor(run.farmer.x),
    y: Math.floor(run.farmer.y),
    state: run.farmer.state,
    lunge: Number(run.farmer.lunge.toFixed(2))
  },
  turkey: {
    x: Math.floor(run.bird.x),
    y: Math.floor(run.bird.y),
    groundY: Math.floor(run.bird.groundY),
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
    lift: Math.floor(run.soar.lift),
    uses: run.soar.uses,
    ready: run.soar.ready
  },
  particles: run.sparks.items.length,
  hazards: propSnapshot(),
  cooldowns: {
    hide: Number(run.bird.veilCooldown.toFixed(2)),
    dash: Number(run.bird.burstCooldown.toFixed(2)),
    decoy: Number(run.power.lureCooldown.toFixed(2))
  },
  tutorial: { ...run.tutorial.used }
});

function playCues(events) {
  if (events.veil) sound.cue('veil');
  if (events.burst) sound.cue('burst');
  if (events.lure) sound.cue('lure');
  if (events.lureSeen) sound.cue('lureSeen');
  if (events.chainUp) sound.cue('chainUp');
  if (events.chainBreak) sound.cue('chainBreak');
  if (events.guard) sound.cue('guard');
  if (events.guardBreak) sound.cue('guardBreak');
  if (events.golden) sound.cue('golden');
  if (events.collect) sound.cue('collect');
  if (events.flask) sound.cue('flask');
  if (events.soar) sound.cue('soar');
  if (events.soarReady) sound.cue('soarReady');
  if (events.near) sound.cue('near');
  if (events.meterFull) sound.cue('meter');
  if (events.frenzy) sound.cue('frenzy');
  if (events.heartbeat) sound.cue('heartbeat');
  if (events.spot) sound.cue('spot');
  if (events.corner) sound.cue('corner');
  if (events.hit) sound.cue('hit');
  if (events.knifePass) sound.cue('knife');
  if (events.panPass) sound.cue('pan');
  if (events.rollerPass) sound.cue('roller');
  if (events.ovenPass) sound.cue('oven');
  if (events.steamAlert) sound.cue('steam');
  if (events.stage) sound.cue('stage');
  if (events.escaped) {
    storeRecord();
    sound.stop();
    sound.cue('escape');
  }
  if (events.caught) {
    storeRecord();
    sound.stop();
    sound.cue('caught');
  }
}

function menus() {
  if (controls.take('mute')) {
    const enabled = sound.toggle();
    setRunBanner(run, enabled ? 'SOUND ON' : 'SOUND OFF', '', enabled ? HUES.sage : HUES.danger, 1.2);
    if (enabled) sound.begin();
  }

  if (run.screen === 'play') {
    if (controls.takeClick()) {
      const action = view.touchActionAt(controls.pointer);
      if (action === 'pause') {
        run.screen = 'paused';
        sound.cue('button');
        return;
      }
      if (action) {
        controls.press(action);
        controls.pointer.down = false;
      }
    }
    if (controls.take('pause')) {
      run.screen = 'paused';
      sound.cue('button');
    }
    return;
  }

  const confirm = controls.take('confirm') || controls.takeClick();
  if (run.screen === 'title') {
    if (confirm) beginRun();
  } else if (run.screen === 'end') {
    if (confirm || controls.take('again')) beginRun();
  } else if (run.screen === 'paused') {
    if (confirm) {
      run.screen = 'play';
      sound.cue('button');
    } else if (controls.take('again')) {
      beginRun();
    }
  }
}

function frame(now) {
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  if (!staged) {
    clock += dt;
    const touched = controls.pointer.down ? view.touchActionAt(controls.pointer) : null;
    const nextTouch = new Set();
    if (touched && ['left', 'right', 'up', 'down', 'veil'].includes(touched)) nextTouch.add(touched);
    for (const action of heldTouch) if (!nextTouch.has(action)) controls.hold(action, false);
    for (const action of nextTouch) controls.hold(action, true);
    heldTouch = nextTouch;
    menus();
    if (run.screen === 'play') {
      sound.setMood(run.sceneIndex, run.spotted);
      if (run.freeze > 0) {
        run.freeze = Math.max(0, run.freeze - dt);
      } else {
        residual += dt;
        let steps = 0;
        while (residual >= SPECS.step && steps < 5 && run.screen === 'play') {
          const events = updateWorld(run, controls, SPECS.step);
          playCues(events);
          residual -= SPECS.step;
          steps += 1;
        }
      }
    } else {
      residual = 0;
    }
  }

  view.draw(run, staged ? 3.6 : clock, controls.pointer, sound.isOn());
  if (!window.__shotReady) window.__shotReady = true;
  if (run.screen !== saidScreen) {
    saidScreen = run.screen;
    say(run.screen);
  }
  controls.finish();
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
