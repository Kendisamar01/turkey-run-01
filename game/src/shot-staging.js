import { ACTS, PALETTE } from './config.js';
import { fillPower, stagePower } from './powers.js';
import { announceBanner, finishRun, resetFarmer, seedProps } from './world.js';

function prepare(run, seed) {
  run.seed = seed;
  run.mode = 'play';
  run.staged = true;
  run.elapsed = 3.6;
  run.intro = 0;
  run.coach.gone = true;
  run.banner = null;
  resetFarmer(run);
}

function stageFarmyard(run) {
  prepare(run, 7);
  run.distance = 244;
  run.progress = 244 / 900;
  run.score = 184760;
  run.act = ACTS[1];
  run.actIndex = 1;
  run.bird.x = 566;
  run.bird.y = 468;
  run.bird.baseY = 486;
  run.bird.wing = 2.2;
  run.farmer.x = 292;
  run.farmer.y = 528;
  run.farmer.mood = 'chase';
  run.chain.count = 7;
  run.chain.peak = 9;
  run.chain.mult = 1.84;
  run.chain.left = 4.2;
  run.golden = 4.8;
  seedProps(run, [
    ['corn', 620, 416], ['corn', 760, 514], ['golden', 864, 392],
    ['hay', 500, 610], ['barrel', 934, 612],
    ['knife', 704, 516], ['pan', 826, 448], ['rake', 988, 546],
    ['shield', 1052, 430], ['cider', 1120, 504]
  ]);
  stagePower(run.powers, 'halo', 4.4, 1, 0);
  stagePower(run.powers, 'frenzy', 2.6, 1, 0);
  stagePower(run.powers, 'rally', 1.8, 1, 20);
  fillPower(run.powers, 'gust');
  fillPower(run.powers, 'fan');
  announceBanner(run, 'GOBBLE RALLY!', 'Convoy passage · chain your near misses', PALETTE.convoyPale, 3.2);
}

function stageKitchen(run) {
  prepare(run, 7);
  run.distance = 692;
  run.progress = 692 / 900;
  run.score = 486320;
  run.act = ACTS[2];
  run.actIndex = 2;
  run.bird.x = 586;
  run.bird.y = 452;
  run.bird.baseY = 478;
  run.bird.shield = 1;
  run.bird.wing = 3.1;
  run.farmer.x = 318;
  run.farmer.y = 520;
  run.farmer.mood = 'confused';
  run.farmer.confuse = 3.2;
  run.golden = 6.2;
  run.chili.active = 2.1;
  run.chili.span = 2.5;
  run.chili.uses = 1;
  run.smashes = 11;
  run.corns = 29;
  run.chain.count = 14;
  run.chain.peak = 16;
  run.chain.mult = 3.94;
  run.chain.left = 5.4;
  run.chain.note = 'MOLASSES TIME';
  seedProps(run, [
    ['knife', 646, 418], ['pan', 742, 546], ['oven', 870, 592],
    ['steam', 1010, 650], ['roller', 1130, 636], ['pie', 784, 386],
    ['cider', 690, 604], ['chili', 928, 456], ['golden', 812, 474],
    ['corn', 1040, 402], ['shield', 1170, 490], ['hay', 540, 610]
  ]);
  stagePower(run.powers, 'frenzy', 3.1, 1, 0);
  stagePower(run.powers, 'soar', 2.4, 1, 0);
  stagePower(run.powers, 'cackle', 2.8, 1, 0);
  stagePower(run.powers, 'spin', 2.6, 1, 0);
  stagePower(run.powers, 'glide', 3.4, 1, 0);
  stagePower(run.powers, 'fan', 2.9, 1, 0);
  stagePower(run.powers, 'volley', 3.1, 1, 0);
  stagePower(run.powers, 'feast', 3.5, 1, 0);
  stagePower(run.powers, 'rally', 4.2, 1, 0);
  stagePower(run.powers, 'gust', 2.7, 1, 0);
  stagePower(run.powers, 'halo', 5.4, 1, 0);
  announceBanner(run, 'MOLASSES TIME!', 'The world slows · 3.4x points', PALETTE.syrupPale, 3.4);
}

function stageEnd(run) {
  prepare(run, 7);
  run.mode = 'play';
  run.distance = 900;
  run.progress = 1;
  run.score = 1218460;
  run.best = Math.max(run.best, run.score);
  run.act = ACTS[2];
  run.actIndex = 2;
  run.lives = 3;
  run.corns = 48;
  run.smashes = 24;
  run.sneaks = 9;
  run.chain.peak = 18;
  for (const name of Object.keys(run.powers)) run.powers[name].uses = 3;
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
    run.best = Math.max(run.best, 1218460);
    return true;
  }
  if (shot === 'kitchen') stageKitchen(run);
  else if (shot === 'end') stageEnd(run);
  else stageFarmyard(run);
  return true;
}
