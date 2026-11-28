import { HUES, SCENES, SPECS, sceneAt, streakFactor } from './config.js';
import { restartRun, setRunBanner } from './world.js';
import { spawnStagedProp } from './staged-props.js';
import {
  ciderBubbles, dustCloud, featherBurst, frenzyBurst, grainBurst, streakBurst
} from './particles.js';

function sceneSetup(run, metres) {
  run.distance = metres;
  run.progress = Math.min(1, metres / SPECS.goal);
  run.speed = SPECS.cruise + run.progress * SPECS.climb;
  run.drift = SPECS.drift + run.progress * SPECS.driftGain;
  run.scene = sceneAt(metres);
  run.sceneIndex = SCENES.indexOf(run.scene);
  run.screen = 'play';
  run.intro = 0;
  run.freeze = 0;
}

function farmerPose(farmer, x, y, state, lunging) {
  farmer.x = x;
  farmer.y = y;
  farmer.state = state;
  farmer.sight = 0.95;
  farmer.alert = 0.8;
  farmer.lunge = lunging || 0;
  farmer.net = lunging ? 0.5 : 0;
  farmer.recall = SPECS.farmerRecall;
  farmer.stride = 4;
}

function streakPose(run, tally, title) {
  run.streak.count = tally;
  run.streak.peak = Math.max(run.streak.peak, tally);
  run.streak.left = SPECS.streakWindow * 0.78;
  run.streak.mult = streakFactor(tally);
  run.streak.pulse = 0.8;
  run.streak.note = title;
}

function soarPose(run, lift, duration) {
  run.soar.active = duration;
  run.soar.charge = 0;
  run.soar.ready = false;
  run.soar.lift = lift;
  run.soar.uses = 1;
  run.soar.sparkle = 1;
  run.bird.groundY = run.bird.y;
  run.bird.y -= lift;
}

function farmyardShot(run) {
  sceneSetup(run, 178);
  run.score = 5260;
  run.corns = 6;
  run.dodges = 2;
  run.spotted = 0.72;
  run.bird.x = 410;
  run.bird.y = 566;
  run.bird.stride = 7;
  run.bird.lean = 0.2;
  soarPose(run, 94, 1.8);
  run.power.golden = 4.8;
  run.scorePop = 0.7;
  streakPose(run, 6, 'CIDER STREAK');
  farmerPose(run.farmer, 168, 552, 'chase', 0);
  run.decoys.push({ x: 540, y: 560, life: 2.1, phase: 1.2 });
  spawnStagedProp(run, 'cover', 566, 650);
  spawnStagedProp(run, 'corn', 742, 450);
  spawnStagedProp(run, 'flask', 822, 470);
  spawnStagedProp(run, 'goldencorn', 928, 520);
  spawnStagedProp(run, 'rake', 940, 650);
  spawnStagedProp(run, 'shield', 1060, 520);
  spawnStagedProp(run, 'corn', 1160, 550);
  spawnStagedProp(run, 'cover', 1320, 650);
  grainBurst(run.sparks, run.random, 928, 520);
  streakBurst(run.sparks, run.random, 386, 514, 6);
  ciderBubbles(run.sparks, run.random, 410, 480);
  dustCloud(run.sparks, run.random, 410, 596, ['#fff2d4', '#d8a24a', '#7d9365']);
  setRunBanner(run, 'CIDER SOAR!', 'Above the rake · bonus points', HUES.ciderLight, 99);
}

function kitchenShot(run) {
  sceneSetup(run, 752);
  run.score = 19480;
  run.corns = 9;
  run.dodges = 4;
  run.spotted = 1;
  run.bird.x = 430;
  run.bird.y = 590;
  run.bird.stride = 9;
  run.bird.lean = 0.3;
  run.bird.burstLeft = 0.2;
  run.bird.dodge = 0.3;
  run.bird.guard = 1;
  run.bird.guardFlash = 0.5;
  soarPose(run, 86, 2.4);
  run.power.golden = 3.4;
  run.power.lureCooldown = 2.4;
  run.frenzy.active = 2.8;
  run.frenzy.uses = 1;
  streakPose(run, 9, 'CLOSE CALL');
  farmerPose(run.farmer, 212, 548, 'chase', 0.5);
  spawnStagedProp(run, 'cover', 592, 650);
  spawnStagedProp(run, 'knife', 706, 390, { rotation: 1.1 });
  spawnStagedProp(run, 'flask', 762, 470);
  spawnStagedProp(run, 'oven', 826, 590);
  spawnStagedProp(run, 'pan', 902, 500, { rotation: -0.24 });
  spawnStagedProp(run, 'steam', 1010, 660, { live: true, age: 1.04, phase: 0.4 });
  spawnStagedProp(run, 'pie', 1090, 650);
  spawnStagedProp(run, 'roller', 1180, 650, { rotation: 0.2 });
  spawnStagedProp(run, 'knife', 1230, 470, { rotation: 0.2 });
  spawnStagedProp(run, 'shield', 1280, 540);
  spawnStagedProp(run, 'oven', 1360, 650);
  dustCloud(run.sparks, run.random, 1010, 480, ['#d9ece8', '#fff2d4', '#c7d3d3']);
  streakBurst(run.sparks, run.random, 406, 544, 9);
  ciderBubbles(run.sparks, run.random, 430, 510);
  frenzyBurst(run.sparks, run.random, 430, 570);
  setRunBanner(run, 'SPOTTED!', 'Steam erupts. Knives fly. Do not become dinner.', HUES.danger, 99);
}

function endingShot(run, escaped) {
  sceneSetup(run, SPECS.goal);
  run.score = escaped ? 24860 : 10130;
  run.corns = escaped ? 13 : 6;
  run.dodges = escaped ? 8 : 2;
  run.lives = escaped ? 2 : 0;
  run.elapsed = escaped ? 68 : 52;
  run.best = 24860;
  streakPose(run, escaped ? 11 : 4, escaped ? 'FREEDOM' : 'STREAK LOST');
  run.result = escaped ? 'escaped' : 'caught';
  run.screen = 'end';
  run.spotted = 0;
  run.banner.left = 0;
  run.props.items.length = 0;
  run.frenzy.uses = escaped ? 2 : 0;
  run.soar.uses = escaped ? 2 : 0;
  run.bird.groundY = 560;
  run.bird.y = escaped ? 438 : 560;
  if (escaped) {
    run.soar.lift = 122;
    run.soar.active = 1.2;
    grainBurst(run.sparks, run.random, 640, 300);
    dustCloud(run.sparks, run.random, 640, 340, ['#f3bd57', '#e97835', '#7d9365', '#fff2d4']);
  } else {
    featherBurst(run.sparks, run.random, 620, 560);
  }
}

export function stageShot(run) {
  const params = new URLSearchParams(window.location.search);
  const chosen = params.get('shot');
  if (!chosen) return false;
  const seed = Number(params.get('seed')) || 7;
  restartRun(run, seed);
  run.best = 24860;
  run.staged = true;
  run.intro = 0;
  run.tutorial.gone = true;

  if (chosen === 'title') {
    run.screen = 'title';
    run.distance = 0;
  } else if (chosen === 'farmyard' || chosen === 'cover') {
    farmyardShot(run);
  } else if (chosen === 'kitchen') {
    kitchenShot(run);
  } else if (chosen === 'end') {
    endingShot(run, true);
  } else if (chosen === 'caught') {
    endingShot(run, false);
  } else {
    run.staged = false;
    return false;
  }
  return true;
}
