import { HUES, SCENES, SPECS } from './config.js';
import { stagedProps } from './staged-props.js';
import { setBanner } from './world.js';
import { stageGravyGlide } from './gravy-glide.js';
import { stageFeatherFan } from './feather-fan.js';
import { stageVolley } from './cranberry-volley.js';
import { stageHarvestFeast } from './harvest-feast.js';
import { stageHuskSpin } from './husk-spin.js';
import { stageRally } from './gobble-rally.js';

function clearStage(run) {
  run.staged = true;
  run.intro = 0;
  run.tutorial.gone = true;
  run.tutorial.time = 99;
  run.tutorial.used.volley = true;
  run.popups.length = 0;
  run.banner = null;
  run.freeze = 0;
  run.flash = 0;
  run.shake = 0;
  run.hitFlash = 0;
  run.result = '';
  run.lives = 4;
  run.kitchenWarned = false;
  run.props.length = 0;
  run.particles.particles.length = 0;
  run.particles.trails.length = 0;
  run.power.golden = 0;
  run.power.lureCooldown = 0;
  run.decoys.length = 0;
  run.rush.flash = 0;
  run.effects.burst = 0;
  run.effects.ring = 0;
  run.effects.wash = 0;
}

function setProgress(run, metres, sceneIndex) {
  run.distance = metres;
  run.progress = metres / SPECS.finish;
  run.speed = SPECS.startSpeed + run.progress * SPECS.speedGain;
  run.drift = SPECS.startDrift + run.progress * SPECS.driftGain;
  run.elapsed = run.progress * 74;
  run.scene = SCENES[sceneIndex];
  run.sceneIndex = sceneIndex;
  run.kitchenWarned = run.distance >= SPECS.kitchenWarn;
}

function stagePowers(run, shot) {
  stageGravyGlide(run.glide, run, shot);
  stageFeatherFan(run.fan, run, shot);
  stageVolley(run.volley, run, shot);
  stageHarvestFeast(run.feast, run, shot);
  stageHuskSpin(run.spin, run);
  stageRally(run.rally, run, shot);
}

function farmyardShot(run) {
  clearStage(run);
  run.screen = 'play';
  setProgress(run, 182, 0);
  run.score = 7260;
  run.best = 42880;
  run.corns = 7;
  run.dodges = 3;
  run.spotted = 0.68;
  Object.assign(run.bird, {
    x: 416, y: 470, groundY: 470, speedX: 90, speedY: 0,
    wing: 1.7, bob: 1.4, lean: 0.24, squash: 0.96
  });
  run.soar.active = 1.9;
  run.soar.uses = 1;
  run.soar.lift = 96;
  run.power.golden = 4.8;
  run.scorePop = 0.7;
  Object.assign(run.streak, { count: 7, peak: 7, left: 3.4, mult: 1.8, pulse: 0.7, note: 'CIDER STREAK' });
  Object.assign(run.farmer, { x: 168, y: 552, state: 'chase', spotted: true, pressure: 0.8, lean: 0.5, net: 0.2 });
  run.decoys.push({ x: 544, y: 560, life: 2.1, born: 0, sway: 1.3, used: false });
  run.props = stagedProps([
    ['hay', 566, 590],
    ['corn', 742, 450],
    ['flask', 822, 470],
    ['pepper', 876, 560],
    ['golden', 934, 520],
    ['knife', 946, 650],
    ['shield', 1064, 520],
    ['corn', 1164, 550],
    ['barrel', 1320, 590]
  ]);
  run.particles.burst(16, 934, 520, 'spark', [HUES.goldLight, HUES.gold]);
  run.particles.wash(392, 514, HUES.creamDim, 10);
  run.particles.wash(416, 480, HUES.rose, 12);
  run.particles.ring(520, 470, HUES.berry, 10);
  run.particles.wash(416, 596, HUES.wheat, 10);
  stagePowers(run, 'farmyard');
  setBanner(run, 'CIDER SOAR!', 'Above the knives · bonus points', HUES.rose, 99);
}

function kitchenShot(run) {
  clearStage(run);
  run.screen = 'play';
  setProgress(run, 756, 2);
  run.score = 24840;
  run.best = 42880;
  run.corns = 10;
  run.dodges = 5;
  run.smashes = 2;
  run.spotted = 1;
  run.power.golden = 3.6;
  run.power.lureCooldown = 2.4;
  Object.assign(run.bird, {
    x: 432, y: 502, groundY: 502, speedX: 140, speedY: 0,
    guard: 1, guardFlash: 0.5, burst: 0.2, dodge: 0.3,
    wing: 2.4, bob: 2.1, lean: 0.35, squash: 0.98
  });
  run.frenzy.active = 2.9;
  run.frenzy.uses = 1;
  run.soar.active = 1.6;
  run.soar.uses = 1;
  run.soar.lift = 90;
  run.rush.active = 1.4;
  run.rush.uses = 1;
  run.rush.flash = 0.4;
  run.cackle.active = 1.5;
  run.cackle.uses = 1;
  Object.assign(run.streak, { count: 10, peak: 12, left: 4.1, mult: 2.2, pulse: 0.8, note: 'GOBBLE RALLY' });
  Object.assign(run.farmer, { x: 212, y: 548, state: 'chase', spotted: true, pressure: 1, net: 0.5, lunge: 0.5, lean: 0.7 });
  run.props = stagedProps([
    ['hay', 592, 610],
    ['knife', 706, 390, { cycle: 1.1 }],
    ['pepper', 752, 520],
    ['flask', 790, 470],
    ['oven', 836, 590, { cycle: 1.04 }],
    ['pan', 908, 500, { cycle: 1.8 }],
    ['steam', 1014, 660, { cycle: 1.04, phase: 0.8 }],
    ['barrel', 1094, 610],
    ['roller', 1184, 650, { vx: -60 }],
    ['knife', 1234, 470],
    ['shield', 1284, 540],
    ['oven', 1364, 650]
  ]);
  run.particles.wash(1014, 480, HUES.steam, 16);
  run.particles.wash(408, 546, HUES.creamDim, 10);
  run.particles.wash(432, 512, HUES.rose, 12);
  run.particles.burst(14, 432, 570, 'spark', [HUES.goldLight, HUES.gold]);
  run.particles.burst(12, 496, 590, 'spark', [HUES.pepper, HUES.gold]);
  run.particles.wash(432, 520, HUES.cream, 14);
  run.particles.burst(16, 620, 470, 'spark', [HUES.berryLight, HUES.berry]);
  run.particles.burst(12, 372, 446, 'spark', [HUES.rallyLight, HUES.rally]);
  stagePowers(run, 'kitchen');
  setBanner(run, 'GOBBLE RALLY!', '2.8x points · convoy clears the kitchen', HUES.rallyLight, 99);
}

function endShot(run, survived) {
  clearStage(run);
  run.screen = 'end';
  run.result = survived ? 'escaped' : 'caught';
  setProgress(run, survived ? SPECS.finish : 742, survived ? 2 : 1);
  run.score = survived ? 68280 : 24840;
  run.best = 68280;
  run.corns = 14;
  run.dodges = 9;
  run.smashes = 4;
  run.lives = 2;
  run.elapsed = 69;
  Object.assign(run.streak, { count: 12, peak: 12, left: 4.6, mult: 2.6, pulse: 0.5, note: survived ? 'FREEDOM' : '' });
  run.frenzy.uses = 2;
  run.soar.uses = 2;
  run.rush.uses = 2;
  run.cackle.uses = 2;
  Object.assign(run.bird, { x: 640, y: survived ? 436 : 510, groundY: 560, wing: 2.8, bob: 3.1, lean: 0 });
  run.soar.active = survived ? 1.2 : 0;
  run.soar.lift = survived ? 124 : 0;
  if (survived) {
    run.particles.burst(30, 640, 300, 'spark', [HUES.goldLight, HUES.cream]);
    run.particles.wash(640, 340, HUES.wheat, 12);
    run.particles.burst(16, 560, 360, 'spark', [HUES.berryLight, HUES.gold]);
    run.particles.burst(14, 706, 372, 'spark', [HUES.rallyLight, HUES.rally]);
  } else {
    run.particles.burst(22, 640, 500, 'leaf', [HUES.feather, HUES.featherLight]);
  }
  stagePowers(run, 'end');
}

function titleShot(run) {
  clearStage(run);
  run.screen = 'title';
  run.distance = 0;
  run.score = 0;
  run.best = 42880;
  stagePowers(run, 'title');
}

export function stageShot(run) {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return false;
  if (shot === 'farmyard' || shot === 'cover') farmyardShot(run);
  else if (shot === 'kitchen') kitchenShot(run);
  else if (shot === 'end' || shot === 'escaped') endShot(run, true);
  else if (shot === 'caught') endShot(run, false);
  else if (shot === 'title') titleShot(run);
  else return false;
  return true;
}
