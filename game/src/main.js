import { BEST_KEY, PALETTE, TUNING } from './config.js';
import { createWorld, resetWorld, updateWorld, setBanner } from './world.js';
import { createRenderer } from './renderer.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shot-staging.js';

const canvas = document.getElementById('game');
const statusLine = document.getElementById('status');
const params = new URLSearchParams(window.location.search);
const baseSeed = Number(params.get('seed')) || 7;
const renderer = createRenderer(canvas);
const input = createInput(canvas, renderer.toLogical);
const audio = createAudio();
const world = createWorld(baseSeed);
const staged = stageShot(world);

let best = 0;
try { best = Number(window.localStorage.getItem(BEST_KEY)) || 0; } catch { best = 0; }
if (!staged) world.best = best;

let runIndex = 0;
let clock = 0;
let accumulator = 0;
let previousTime = performance.now();
let announcedScreen = '';

function announce(screen) {
  const messages = {
    title: 'Title screen. Press Enter or click to start the turkey escape.',
    play: 'Running. Dodge the farmer, knives, ovens and steam. Space hides, Shift dashes, F drops a decoy.',
    paused: 'Paused. Press P or click to continue.',
    end: world.outcome === 'escaped' ? 'Escaped. Press R to run again.' : 'Caught. Press R to run again.'
  };
  if (statusLine) statusLine.textContent = messages[screen] || '';
}

function startRun() {
  runIndex += 1;
  resetWorld(world, baseSeed + runIndex * 7919);
  world.best = best;
  accumulator = 0;
  audio.unlock();
  audio.play('start');
  audio.setMood(0, 0);
  audio.startMusic();
}

function saveBest() {
  const score = Math.floor(world.score);
  if (score <= best) return;
  best = score;
  world.best = best;
  try { window.localStorage.setItem(BEST_KEY, String(best)); } catch { best = best; }
}

function debugHazards() {
  return world.hazards.items.map((item) => ({
    type: item.type,
    x: Math.round(item.x),
    y: Math.round(item.y),
    active: item.active,
    hit: item.hit,
    spent: item.spent
  }));
}

window.__gameDebug = () => ({
  screen: world.screen,
  distance: Math.floor(world.distance),
  score: Math.floor(world.score),
  lives: world.lives,
  stage: world.stage.id,
  spotted: Number(world.spotted.toFixed(2)),
  farmer: {
    x: Math.floor(world.farmer.x),
    y: Math.floor(world.farmer.y),
    state: world.farmer.state,
    lunge: Number(world.farmer.lunge.toFixed(2))
  },
  turkey: {
    x: Math.floor(world.turkey.x),
    y: Math.floor(world.turkey.y),
    hidden: world.turkey.hidden,
    dash: Number(world.turkey.dashTimer.toFixed(2)),
    invulnerable: Number(world.turkey.invulnerable.toFixed(2))
  },
  chain: {
    count: world.chain.count,
    peak: world.chain.peak,
    multiplier: Number(world.chain.multiplier.toFixed(2)),
    timer: Number(world.chain.timer.toFixed(2))
  },
  decoys: world.decoys.length,
  shield: world.turkey.shield,
  golden: Number(world.power.golden.toFixed(2)),
  particles: world.particles.items.length,
  hazards: debugHazards(),
  cooldowns: {
    hide: Number(world.turkey.hideCooldown.toFixed(2)),
    dash: Number(world.turkey.dashCooldown.toFixed(2)),
    decoy: Number(world.power.decoyCooldown.toFixed(2))
  },
  tutorial: { ...world.tutorial.used }
});

function handleEvents(events) {
  if (events.hide) audio.play('hide');
  if (events.dash) audio.play('dash');
  if (events.decoy) audio.play('decoy');
  if (events.decoySeen) audio.play('decoySeen');
  if (events.chainUp) audio.play('chainUp');
  if (events.chainBreak) audio.play('chainBreak');
  if (events.shield) audio.play('shield');
  if (events.shieldBreak) audio.play('shieldBreak');
  if (events.golden) audio.play('golden');
  if (events.collect) audio.play('collect');
  if (events.near) audio.play('near');
  if (events.heartbeat) audio.play('heartbeat');
  if (events.spot || events.corner) audio.play('spot');
  if (events.hit) audio.play('hit');
  if (events.knifePass) audio.play('knife');
  if (events.panPass) audio.play('pan');
  if (events.rollerPass) audio.play('roller');
  if (events.ovenPass) audio.play('oven');
  if (events.steamAlert) audio.play('steam');
  if (events.stage) audio.play('stage');
  if (events.escaped) {
    saveBest();
    audio.stopMusic();
    audio.play('escape');
  }
  if (events.caught) {
    saveBest();
    audio.stopMusic();
    audio.play('caught');
  }
}

function handleMenus() {
  if (input.consume('mute')) {
    const enabled = audio.toggle();
    setBanner(world, enabled ? 'SOUND ON' : 'SOUND OFF', '', enabled ? PALETTE.sage : PALETTE.gold, 1.2);
    if (enabled) audio.startMusic();
  }
  if (world.screen === 'play') {
    if (input.consumeClick()) {
      const action = renderer.mobileButtonAt(input.pointer);
      if (action === 'pause') {
        world.screen = 'paused';
        audio.play('button');
        return;
      }
      if (action) {
        input.tap(action);
        input.pointer.down = false;
      }
    }
    if (input.consume('pause')) {
      world.screen = 'paused';
      audio.play('button');
    }
    return;
  }
  const confirm = input.consume('confirm') || input.consumeClick();
  if (world.screen === 'title') {
    if (confirm) startRun();
  } else if (world.screen === 'end') {
    if (confirm || input.consume('restart')) startRun();
  } else if (world.screen === 'paused') {
    if (confirm) {
      world.screen = 'play';
      audio.play('button');
    } else if (input.consume('restart')) {
      startRun();
    }
  }
}

function frame(now) {
  const delta = Math.min(0.1, (now - previousTime) / 1000);
  previousTime = now;

  if (!staged) {
    clock += delta;
    handleMenus();
    if (world.screen === 'play') {
      audio.setMood(world.stageIndex, world.spotted);
      if (world.hitStop > 0) {
        world.hitStop = Math.max(0, world.hitStop - delta);
      } else {
        accumulator += delta;
        let steps = 0;
        while (accumulator >= TUNING.step && steps < 5 && world.screen === 'play') {
          const events = updateWorld(world, input, TUNING.step);
          handleEvents(events);
          accumulator -= TUNING.step;
          steps += 1;
        }
      }
    } else {
      accumulator = 0;
    }
  }

  renderer.draw(world, staged ? 3.6 : clock, input, audio.isEnabled());
  if (!window.__shotReady) window.__shotReady = true;
  if (world.screen !== announcedScreen) {
    announcedScreen = world.screen;
    announce(world.screen);
  }
  input.endFrame();
  window.requestAnimationFrame(frame);
}

window.requestAnimationFrame(frame);
