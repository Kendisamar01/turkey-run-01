import { SCENES, SPECS } from './config.js';
import { stagedProps } from './staged-props.js';
import { setBanner } from './world.js';

function clearStage(run) {
  run.staged = true;
  run.intro = 0;
  run.tutorial.gone = true;
  run.tutorial.time = 99;
  run.popups.length = 0;
  run.banner = null;
  run.freeze = 0;
  run.flash = 0;
  run.shake = 0;
  run.kitchenWarned = false;
  run.props.items.length = 0;
  run.particles.items.length = 0;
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

function poseBird(run, spec) {
  Object.assign(run.bird, spec);
}

function poseFarmer(run, spec) {
  Object.assign(run.farmer, spec);
}

function poseStreak(run, spec) {
  Object.assign(run.streak, spec);
}

function farmyardShot(run) {
  clearStage(run);
  run.screen = 'play';
  setProgress(run, 182, 0);
  run.score = 6840;
  run.best = 42880;
  run.corns = 7;
  run.dodges = 3;
  run.spotted = 0.68;
  poseBird(run, {
    x: 416, y: 470, groundY: 566, vx: 90, vy: 0,
    wing: 1.7, stride: 2.1, bob: 1.4, scorePop: 0.7
  });
  run.soar.active = 1.9;
  run.soar.uses = 1;
  run.soar.lift = 96;
  run.power.golden = 4.8;
  run.scorePop = 0.7;
  poseStreak(run, { count: 7, peak: 7, left: 3.4, mult: 1.8, pulse: 0.7, note: 'CIDER STREAK' });
  poseFarmer(run, { x: 168, y: 552, state: 'chase', alert: 0.8, sight: 0.9, stride: 3.2, net: 0.2 });
  run.decoys.push({ x: 544, y: 560, life: 2.1, phase: 1.3 });
  run.props.items = stagedProps([
    ['cover', 566, 650],
    ['corn', 742, 450],
    ['flask', 822, 470],
    ['pepper', 876, 560],
    ['goldencorn', 934, 520],
    ['rake', 946, 650],
    ['shield', 1064, 520],
    ['corn', 1164, 550],
    ['cover', 1320, 650]
  ]);
  run.particles.grainBurst(934, 520, 16);
  run.particles.streakCloud(392, 514, 10);
  run.particles.ciderBubbles(416, 480, 12);
  run.particles.pepperBlast(876, 560, 11);
  run.particles.dustCloud(416, 596, 10);
  setBanner(run, 'CIDER SOAR!', 'Above the rake · bonus points', '#ef8f9e', 99);
}

function kitchenShot(run) {
  clearStage(run);
  run.screen = 'play';
  setProgress(run, 756, 2);
  run.score = 21840;
  run.best = 42880;
  run.corns = 10;
  run.dodges = 5;
  run.smashes = 2;
  run.spotted = 1;
  run.power.golden = 3.6;
  run.power.lureCooldown = 2.4;
  poseBird(run, {
    x: 432, y: 502, groundY: 592, vx: 140, vy: 0,
    guard: 1, guardFlash: 0.5, burstLeft: 0.2, dodge: 0.3,
    wing: 2.4, stride: 3.4, bob: 2.1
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
  poseStreak(run, { count: 10, peak: 12, left: 4.1, mult: 2.2, pulse: 0.8, note: 'FAN VOLLEY' });
  poseFarmer(run, { x: 212, y: 548, state: 'chase', alert: 1, sight: 1, net: 0.5, lunge: 0.5, stride: 4.1 });
  run.props.items = stagedProps([
    ['cover', 592, 650],
    ['knife', 706, 390, { rot: 1.1 }],
    ['pepper', 752, 520],
    ['flask', 790, 470],
    ['oven', 836, 590],
    ['pan', 908, 500, { rot: -0.24 }],
    ['steam', 1014, 660, { cycle: 1.04, live: true, warning: false }],
    ['pie', 1094, 650],
    ['roller', 1184, 650, { rot: 0.2 }],
    ['knife', 1234, 470, { rot: 0.2 }],
    ['shield', 1284, 540],
    ['oven', 1364, 650]
  ]);
  run.particles.dustCloud(1014, 480, 16);
  run.particles.streakCloud(408, 546, 10);
  run.particles.ciderBubbles(432, 512, 12);
  run.particles.grainBurst(432, 570, 14);
  run.particles.pepperBlast(496, 590, 12);
  run.particles.cackleBurst(432, 520, 14);
  setBanner(run, 'FEATHER FAN!', '2.2x volley · smash incoming knives', '#e89b62', 99);
}

function endShot(run, survived) {
  clearStage(run);
  run.screen = 'end';
  run.result = survived ? 'escaped' : 'caught';
  setProgress(run, survived ? SPECS.finish : 742, survived ? 2 : 1);
  run.score = survived ? 64280 : 21840;
  run.best = 64280;
  run.corns = 14;
  run.dodges = 9;
  run.smashes = 4;
  run.lives = 2;
  run.elapsed = 69;
  poseStreak(run, { count: 12, peak: 12, left: 4.6, mult: 2.6, pulse: 0.5, note: survived ? 'FREEDOM' : '' });
  run.frenzy.uses = 2;
  run.soar.uses = 2;
  run.rush.uses = 2;
  run.cackle.uses = 2;
  poseBird(run, { x: 640, y: survived ? 436 : 510, groundY: 560, wing: 2.8, bob: 3.1 });
  run.soar.active = survived ? 1.2 : 0;
  run.soar.lift = survived ? 124 : 0;
  if (survived) {
    run.particles.grainBurst(640, 300, 30);
    run.particles.dustCloud(640, 340, 12);
  } else {
    run.particles.featherBurst(640, 500, 22);
  }
}

function titleShot(run) {
  clearStage(run);
  run.screen = 'title';
  run.distance = 0;
  run.score = 0;
  run.best = 42880;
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
