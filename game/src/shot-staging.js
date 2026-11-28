import { ACTS, INK, STAGE, actFor } from './config.js';
import { fillMeter, stageMeter } from './powers.js';
import { finishRun, seedProps, showBanner } from './world.js';

const ALL_POWERS = ['frenzy', 'soar', 'cackle', 'spin', 'glide', 'fan', 'volley', 'feast', 'rally', 'gust', 'halo'];

function prepare(run, seed, distance) {
  run.seed = seed;
  run.mode = 'play';
  run.outcome = '';
  run.staged = true;
  run.clock = 4.2;
  run.distance = distance;
  run.progress = distance / STAGE.goal;
  run.pace = 14.8;
  run.intro = 0;
  run.banner = null;
  run.freeze = 1.6;
  run.spawnTimer = 99;
  run.alert = 0;
  run.scorePulse = 0;
  run.flash = 0;
  run.bruise = 0;
  run.shake = 0;
  run.coach.done = true;
  run.coach.time = 0;
  run.act = actFor(distance);
  run.actIndex = ACTS.indexOf(run.act);
  run.bird.veil = 0;
  run.bird.hidden = false;
  run.bird.mercy = 0;
  run.bird.dodge = 0;
  run.bird.burst = 0;
  run.farmer.stun = 0;
  run.farmer.confuse = 0;
  run.farmer.lunge = 0;
  run.farmer.net = 0;
  run.farmer.wait = 8;
}

function stageFarmyard(run, seed) {
  prepare(run, seed, 246);
  run.score = 184760;
  run.bird.x = 568;
  run.bird.y = 476;
  run.bird.baseY = 494;
  run.bird.wing = 2.2;
  run.bird.bob = 2.1;
  run.bird.lean = 0.25;
  run.farmer.x = 306;
  run.farmer.y = 522;
  run.farmer.mood = 'chase';
  run.farmer.lean = 0.32;
  run.chain.count = 7;
  run.chain.peak = 9;
  run.chain.mult = 2.85;
  run.chain.left = 4.2;
  run.chain.note = 'CLOSE CALL';
  run.cascade.spark = 6;
  run.golden = 4.8;
  run.chili.active = 1.4;
  run.chili.uses = 1;
  seedProps(run, [
    ['corn', 622, 416], ['corn', 762, 514], ['golden', 866, 392],
    ['hay', 500, 610], ['barrel', 934, 612],
    ['knife', 704, 516], ['pan', 826, 448], ['rake', 988, 546],
    ['shield', 1052, 430], ['cider', 1120, 504]
  ]);
  stageMeter(run.meters, 'halo', 4.4, 1);
  stageMeter(run.meters, 'frenzy', 2.6, 1);
  stageMeter(run.meters, 'rally', 1.8, 1);
  fillMeter(run.meters, 'gust');
  fillMeter(run.meters, 'fan');
  showBanner(run, 'GOBBLE RALLY!', 'Chain pickups to ignite a Harvest Cascade', INK.syrupLight, 3.2);
}

function stageKitchen(run, seed) {
  prepare(run, seed, 692);
  run.score = 486320;
  run.bird.x = 586;
  run.bird.y = 452;
  run.bird.baseY = 478;
  run.bird.shield = 1;
  run.bird.shieldGlow = 0.5;
  run.bird.wing = 3.1;
  run.bird.bob = 1.4;
  run.farmer.x = 318;
  run.farmer.y = 520;
  run.farmer.mood = 'confused';
  run.farmer.confuse = 3.2;
  run.golden = 6.2;
  run.chili.active = 2.8;
  run.chili.span = 2.5;
  run.chili.uses = 1;
  run.smashes = 11;
  run.corns = 29;
  run.sneaks = 4;
  run.chain.count = 14;
  run.chain.peak = 16;
  run.chain.mult = 3.94;
  run.chain.left = 5.4;
  run.chain.note = 'MOLASSES TIME';
  run.cascade.spark = 8;
  run.cascade.active = 3.6;
  run.cascade.uses = 2;
  seedProps(run, [
    ['knife', 646, 418], ['pan', 742, 546], ['oven', 870, 592],
    ['steam', 1010, 650], ['roller', 1130, 636], ['pie', 784, 386],
    ['cider', 690, 604], ['chili', 928, 456], ['golden', 812, 474],
    ['corn', 1040, 402], ['shield', 1170, 490], ['hay', 540, 610]
  ]);
  ALL_POWERS.forEach((name, index) => stageMeter(run.meters, name, 3.2 + index * 0.22, 1 + (index % 3)));
  showBanner(run, 'MOLASSES TIME!', 'The world slows · 3.4x points · cascade ready', INK.syrupLight, 3.4);
}

function stageEnd(run, seed) {
  prepare(run, seed, STAGE.goal);
  run.score = 1218460;
  run.best = Math.max(run.best, 1218460);
  run.lives = 3;
  run.corns = 48;
  run.smashes = 24;
  run.sneaks = 9;
  run.chain.peak = 18;
  run.cascade.uses = 4;
  run.cascade.bursts = 4;
  for (const name of ALL_POWERS) run.meters[name].uses = 3;
  seedProps(run, [['golden', 642, 422], ['corn', 782, 504], ['hay', 520, 610]]);
  finishRun(run, 'escaped');
}

export function applyShot(run, params) {
  const shot = params.get('shot');
  if (!shot) return false;
  const seed = Number(params.get('seed')) || 7;
  if (shot === 'title') {
    run.mode = 'title';
    run.staged = true;
    run.best = Math.max(run.best, 1284000000);
    return true;
  }
  if (shot === 'kitchen') stageKitchen(run, seed);
  else if (shot === 'end') stageEnd(run, seed);
  else stageFarmyard(run, seed);
  return true;
}
