import { HUES, SPECS, VIEW, clamp } from './config.js';
import { easeOut } from './tween.js';

const BASES = {
  corn: { w: 42, h: 46, cycle: 1.2 },
  golden: { w: 46, h: 50, cycle: 0.9 },
  shield: { w: 48, h: 52, cycle: 1.1 },
  flask: { w: 42, h: 50, cycle: 1.3 },
  pepper: { w: 40, h: 48, cycle: 1 },
  hay: { w: 128, h: 96, cycle: 2.4 },
  barrel: { w: 96, h: 110, cycle: 2.8 },
  knife: { w: 108, h: 96, cycle: 1.9 },
  pan: { w: 104, h: 92, cycle: 2.1 },
  oven: { w: 136, h: 138, cycle: 5.4 },
  steam: { w: 96, h: 136, cycle: 3.4 },
  roller: { w: 116, h: 78, cycle: 1.5 }
};

const PICKUPS = new Set(['corn', 'golden', 'shield', 'flask', 'pepper']);
const HAZARDS = new Set(['knife', 'pan', 'oven', 'steam', 'roller']);
const COVER = new Set(['hay', 'barrel']);

export function makeProp(type, x, y, extra, random) {
  const roll = typeof random === 'function' ? random : random?.next || Math.random;
  const base = BASES[type] || BASES.corn;
  return {
    kind: type,
    x,
    y,
    w: extra?.w || base.w,
    h: extra?.h || base.h,
    age: extra?.age === undefined ? roll() * 1.4 : extra.age,
    cycle: extra?.cycle || base.cycle * (0.84 + roll() * 0.32),
    phase: extra?.phase === undefined ? roll() : extra.phase,
    vx: extra?.vx || 0,
    lit: false,
    smashed: false,
    used: false,
    nearSeen: false,
    flash: 0,
    spin: (roll() - 0.5) * 0.7,
    glow: roll() * Math.PI * 2
  };
}

export function makeProps() {
  return [];
}

export function resetProps(props, random) {
  props.length = 0;
  props.push(makeProp('hay', 520, 548, { cycle: 2.4 }, random));
  props.push(makeProp('barrel', 790, 586, { cycle: 2.8 }, random));
  props.push(makeProp('corn', 360, 514, {}, random));
  props.push(makeProp('corn', 650, 470, {}, random));
  props.push(makeProp('shield', 920, 440, {}, random));

  const at = (type, from, low, high) => from + random.between(low, high);
  return {
    nextSpawn: at('any', SPECS.spawnLow, 0, SPECS.spawnHigh - SPECS.spawnLow),
    nextWave: SPECS.waveFrom,
    nextOven: at('oven', SPECS.ovenFrom, 0, SPECS.ovenHigh - SPECS.ovenLow),
    nextSteam: at('steam', SPECS.steamFrom, 0, SPECS.steamHigh - SPECS.steamLow),
    nextRoller: at('roller', SPECS.rollerFrom, 0, SPECS.rollerHigh - SPECS.rollerLow),
    nextFlask: at('flask', SPECS.flaskFrom, 0, SPECS.flaskHigh - SPECS.flaskLow),
    nextPepper: at('pepper', SPECS.pepperFrom, 0, SPECS.pepperHigh - SPECS.pepperLow)
  };
}

export function updateProp(prop, dt, run) {
  prop.age += dt;
  prop.flash = Math.max(0, prop.flash - dt * 3);
  if (prop.smashed) return;
  prop.x -= run.speed * dt;
  if (COVER.has(prop.kind)) prop.y += Math.sin(prop.age * 1.4) * dt * 5;
  if (prop.kind === 'oven' || prop.kind === 'steam') {
    prop.phase += dt / prop.cycle;
    if (prop.phase >= 1) prop.phase -= Math.floor(prop.phase);
    prop.lit = prop.phase > 0.56;
    if (prop.lit && Math.random() < dt * 12) {
      run.particles.burst(1, prop.x, prop.y + prop.h * 0.1, 'smoke', ['#d7e4e6', '#ff9b52']);
    }
  } else if (prop.kind === 'roller') {
    prop.x += prop.vx * dt;
  } else {
    prop.glow += dt * 2.4;
  }
}

function spawnPack(run, events) {
  const random = run.random;
  const pattern = random.next();
  const laneY = () => random.between(SPECS.birdYMin + 30, SPECS.birdYMax - 20);
  const origin = VIEW.width + 90;
  if (pattern < 0.42) {
    for (let index = 0; index < 3; index += 1) {
      run.props.push(makeProp(index === 1 && random.chance(0.2) ? 'golden' : 'corn', origin + index * 92, laneY(), {}, random));
    }
  } else if (pattern < 0.62) {
    const kind = random.chance(0.5) ? 'knife' : 'pan';
    run.props.push(makeProp(kind, origin, laneY(), { cycle: random.between(1.6, 2.4) }, random));
    run.props.push(makeProp('corn', origin + 130, laneY(), {}, random));
  } else if (pattern < 0.78) {
    run.props.push(makeProp(random.chance(0.5) ? 'hay' : 'barrel', origin, random.between(520, 620), {}, random));
    run.props.push(makeProp('corn', origin + 180, laneY(), {}, random));
  } else if (pattern < 0.92) {
    run.props.push(makeProp(shieldOrCorn(run), origin, laneY(), {}, random));
  } else {
    run.props.push(makeProp('golden', origin, laneY(), {}, random));
  }
  events.push('wave');
}

function shieldOrCorn(run) {
  return run.random.chance(0.24) ? 'shield' : 'corn';
}

function smashable(run) {
  return run.bird.burst > 0 || run.spin.active > 0 || run.fan.active > 0 ||
    run.volley.active > 0 || run.feast.active > 0 || run.cackle.active > 0;
}

function collides(prop, bird) {
  const dx = Math.abs(prop.x - bird.x);
  const dy = Math.abs(prop.y - bird.y);
  return dx < prop.w * 0.55 + 22 && dy < prop.h * 0.55 + 20;
}

export function moveProps(props, bird, run, dt, events) {
  const schedule = run.schedule;
  const distance = run.distance;

  while (distance >= schedule.nextSpawn) {
    spawnPack(run, events);
    schedule.nextSpawn += Math.max(0.72, run.random.between(
      SPECS.spawnLow - SPECS.spawnLowGain * run.progress,
      SPECS.spawnHigh - SPECS.spawnHighGain * run.progress
    ));
  }
  while (distance >= schedule.nextWave) {
    events.push('wave');
    schedule.nextWave += run.random.between(SPECS.waveLow, SPECS.waveHigh);
  }
  if (distance >= SPECS.ovenFrom && distance >= schedule.nextOven) {
    props.push(makeProp('oven', VIEW.width + 120, run.random.between(470, 610), {}, run.random));
    schedule.nextOven = distance + run.random.between(SPECS.ovenLow, SPECS.ovenHigh);
  }
  if (distance >= SPECS.steamFrom && distance >= schedule.nextSteam) {
    props.push(makeProp('steam', VIEW.width + 120, run.random.between(430, 570), {}, run.random));
    schedule.nextSteam = distance + run.random.between(SPECS.steamLow, SPECS.steamHigh);
  }
  if (distance >= SPECS.rollerFrom && distance >= schedule.nextRoller) {
    props.push(makeProp('roller', VIEW.width + 120, run.random.between(430, 560), { vx: -60 }, run.random));
    schedule.nextRoller = distance + run.random.between(SPECS.rollerLow, SPECS.rollerHigh);
  }
  if (distance >= SPECS.flaskFrom && distance >= schedule.nextFlask) {
    props.push(makeProp('flask', VIEW.width + 90, run.random.between(SPECS.birdYMin + 30, SPECS.birdYMax - 20), {}, run.random));
    schedule.nextFlask = distance + run.random.between(SPECS.flaskLow, SPECS.flaskHigh);
  }
  if (distance >= SPECS.pepperFrom && distance >= schedule.nextPepper) {
    props.push(makeProp('pepper', VIEW.width + 90, run.random.between(SPECS.birdYMin + 30, SPECS.birdYMax - 20), {}, run.random));
    schedule.nextPepper = distance + run.random.between(SPECS.pepperLow, SPECS.pepperHigh);
  }

  const autoRadius = run.feast.active > 0 ? SPECS.feastReach : 0;
  const autoBand = run.feast.active > 0 ? SPECS.feastBand : 0;

  for (let index = props.length - 1; index >= 0; index -= 1) {
    const prop = props[index];
    updateProp(prop, dt, run);
    if (prop.smashed) {
      if (prop.age > 1.5 || prop.x < -180) props.splice(index, 1);
      continue;
    }
    if (prop.x < -200) {
      props.splice(index, 1);
      continue;
    }

    if (PICKUPS.has(prop.kind)) {
      const close = Math.abs(prop.x - bird.x) < SPECS.pickupRadius && Math.abs(prop.y - bird.y) < SPECS.pickupRadius;
      const swept = autoRadius > 0 && prop.x > bird.x - 40 && prop.x < bird.x + autoRadius &&
        Math.abs(prop.y - bird.y) < autoBand;
      if (close || swept) {
        prop.smashed = true;
        prop.flash = 1;
        const type = prop.kind === 'golden' ? 'goldencorn' : prop.kind;
        events.pickups.push({ type, x: prop.x, y: prop.y, swept: Boolean(swept && !close) });
        if (swept && !close) events.feastSweeps.push({ x: prop.x, y: prop.y });
      }
    } else if (HAZARDS.has(prop.kind)) {
      if (!prop.nearSeen && prop.x < bird.x + SPECS.nearRadius && prop.x > bird.x && Math.abs(prop.y - bird.y) < 150) {
        prop.nearSeen = true;
        events.near.push({ x: prop.x, y: prop.y, type: prop.kind });
      }
      const armed = prop.kind !== 'oven' && prop.kind !== 'steam' ? true : prop.lit;
      if (armed && collides(prop, bird)) {
        if (smashable(run) || bird.guard > 0 || bird.grace > 0) {
          prop.smashed = true;
          prop.flash = 1;
          events.smashes.push({ x: prop.x, y: prop.y, type: prop.kind });
        } else {
          events.hits.push({ x: prop.x, y: prop.y, type: prop.kind });
          prop.nearSeen = true;
        }
      }
    }
  }
}

export function propSnapshot(props) {
  return {
    total: props.length,
    live: props.filter((prop) => !prop.smashed).length,
    kinds: props.reduce((counts, prop) => {
      if (!prop.smashed) counts[prop.kind] = (counts[prop.kind] || 0) + 1;
      return counts;
    }, {})
  };
}

function rounded(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
}

function drawCorn(ctx, prop, time) {
  const bob = Math.sin(time * 3 + prop.glow) * 4;
  ctx.save();
  ctx.translate(prop.x, prop.y + bob);
  ctx.rotate(Math.sin(time * 1.6 + prop.glow) * 0.08);
  ctx.shadowBlur = prop.kind === 'golden' ? 18 : 8;
  ctx.shadowColor = prop.kind === 'golden' ? HUES.goldLight : HUES.gold;
  ctx.fillStyle = prop.kind === 'golden' ? HUES.goldLight : HUES.wheat;
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 22, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = prop.kind === 'golden' ? HUES.pumpkin : HUES.leafDeep;
  for (let row = -2; row <= 2; row += 1) {
    for (let col = -1; col <= 1; col += 1) {
      ctx.beginPath();
      ctx.ellipse(col * 6 + (row % 2 ? 2 : 0), row * 6, 2.4, 3.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.fillStyle = HUES.moss;
  ctx.beginPath();
  ctx.ellipse(-8, -20, 11, 4, -0.6, 0, Math.PI * 2);
  ctx.ellipse(8, -20, 11, 4, 0.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawShield(ctx, prop, time) {
  const bob = Math.sin(time * 2.3 + prop.glow) * 5;
  ctx.save();
  ctx.translate(prop.x, prop.y + bob);
  ctx.shadowBlur = 16;
  ctx.shadowColor = HUES.shield;
  ctx.fillStyle = HUES.shield;
  ctx.beginPath();
  ctx.moveTo(0, -25);
  ctx.lineTo(20, -13);
  ctx.lineTo(17, 14);
  ctx.lineTo(0, 27);
  ctx.lineTo(-17, 14);
  ctx.lineTo(-20, -13);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = HUES.metalDark;
  ctx.beginPath();
  ctx.arc(0, 0, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFlask(ctx, prop, time) {
  const bob = Math.sin(time * 3.4 + prop.glow) * 6;
  ctx.save();
  ctx.translate(prop.x, prop.y + bob);
  ctx.rotate(Math.sin(time * 2 + prop.glow) * 0.12);
  ctx.shadowBlur = 16;
  ctx.shadowColor = HUES.cider;
  ctx.fillStyle = HUES.creamDim;
  rounded(ctx, -11, -19, 22, 38, 6);
  ctx.fill();
  ctx.fillStyle = HUES.cider;
  rounded(ctx, -9, -3, 18, 20, 4);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = HUES.metalDark;
  ctx.fillRect(-7, -25, 14, 7);
  ctx.restore();
}

function drawPepper(ctx, prop, time) {
  const bob = Math.sin(time * 4 + prop.glow) * 7;
  ctx.save();
  ctx.translate(prop.x, prop.y + bob);
  ctx.rotate(Math.sin(time * 3 + prop.glow) * 0.2);
  ctx.shadowBlur = 18;
  ctx.shadowColor = HUES.pepper;
  ctx.fillStyle = HUES.pepper;
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.bezierCurveTo(18, -15, 16, 20, 0, 25);
  ctx.bezierCurveTo(-16, 20, -18, -15, -4, -22);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = HUES.moss;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-4, -22);
  ctx.lineTo(2, -32);
  ctx.stroke();
  ctx.restore();
}

function drawHay(ctx, prop) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = '#8c6135';
  rounded(ctx, -prop.w / 2, -prop.h / 2, prop.w, prop.h, 12);
  ctx.fill();
  ctx.strokeStyle = HUES.wheat;
  ctx.lineWidth = 3;
  for (let index = -3; index <= 3; index += 1) {
    ctx.beginPath();
    ctx.moveTo(-prop.w / 2 + 8, index * 12 - 8);
    ctx.lineTo(prop.w / 2 - 8, index * 12 + 6);
    ctx.stroke();
  }
  ctx.fillStyle = HUES.leafDeep;
  ctx.fillRect(-prop.w / 2 + 8, -prop.h / 2 - 8, prop.w - 16, 8);
  ctx.restore();
}

function drawBarrel(ctx, prop) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = '#785032';
  rounded(ctx, -prop.w / 2, -prop.h / 2, prop.w, prop.h, 14);
  ctx.fill();
  ctx.fillStyle = HUES.metalDark;
  ctx.fillRect(-prop.w / 2, -prop.h / 2 + 16, prop.w, 8);
  ctx.fillRect(-prop.w / 2, prop.h / 2 - 24, prop.w, 8);
  ctx.strokeStyle = '#a77545';
  ctx.lineWidth = 4;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.moveTo(index * 22, -prop.h / 2 + 12);
    ctx.lineTo(index * 22, prop.h / 2 - 12);
    ctx.stroke();
  }
  ctx.restore();
}

function drawKnife(ctx, prop, time) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.rotate(Math.sin(time * 1.4 + prop.glow) * 0.12);
  ctx.fillStyle = HUES.metalDark;
  rounded(ctx, -12, -prop.h / 2 - 12, 24, 38, 6);
  ctx.fill();
  const blade = ctx.createLinearGradient(0, -18, 0, 46);
  blade.addColorStop(0, '#ffffff');
  blade.addColorStop(1, HUES.metal);
  ctx.fillStyle = blade;
  ctx.beginPath();
  ctx.moveTo(-13, -12);
  ctx.lineTo(13, -12);
  ctx.lineTo(6, prop.h / 2);
  ctx.lineTo(-6, prop.h / 2);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawPan(ctx, prop, time) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.rotate(Math.sin(time * 1.8 + prop.glow) * 0.28);
  ctx.strokeStyle = HUES.metalDark;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(0, -prop.h / 2 - 26);
  ctx.lineTo(0, -prop.h / 2 + 6);
  ctx.stroke();
  ctx.fillStyle = '#2c3540';
  ctx.beginPath();
  ctx.ellipse(0, 12, prop.w * 0.42, prop.h * 0.32, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = HUES.metal;
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.restore();
}

function drawOven(ctx, prop, time) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = HUES.oven;
  rounded(ctx, -prop.w / 2, -prop.h / 2, prop.w, prop.h, 10);
  ctx.fill();
  ctx.strokeStyle = HUES.metalDark;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = HUES.metalDark;
  ctx.fillRect(-prop.w / 2 + 12, -prop.h / 2 + 12, prop.w - 24, 10);
  const glow = prop.lit ? 0.65 + Math.sin(time * 10) * 0.25 : 0.12;
  ctx.fillStyle = `rgba(255,155,82,${glow})`;
  rounded(ctx, -prop.w / 2 + 16, -prop.h / 2 + 36, prop.w - 32, prop.h - 64, 8);
  ctx.fill();
  ctx.strokeStyle = HUES.gold;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = HUES.gold;
  for (let index = -1; index <= 1; index += 1) {
    ctx.beginPath();
    ctx.arc(index * 34, 14, 6 + Math.sin(time * 9 + index) * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSteam(ctx, prop, time) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.fillStyle = HUES.metalDark;
  rounded(ctx, -prop.w / 2, prop.h / 2 - 26, prop.w, 26, 6);
  ctx.fill();
  if (prop.lit) {
    ctx.globalAlpha = 0.25 + easeOut(clamp((prop.phase - 0.56) / 0.44, 0, 1)) * 0.55;
    ctx.fillStyle = HUES.steam;
    for (let index = 0; index < 4; index += 1) {
      const rise = ((time * 1.8 + index * 0.27) % 1) * prop.h;
      ctx.beginPath();
      ctx.arc(-24 + index * 18, prop.h / 2 - 30 - rise, 14 + rise * 0.08, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawRoller(ctx, prop, time) {
  ctx.save();
  ctx.translate(prop.x, prop.y);
  ctx.rotate(time * prop.vx * 0.01);
  ctx.fillStyle = HUES.creamDim;
  ctx.beginPath();
  ctx.ellipse(0, 0, prop.w * 0.42, prop.h * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = HUES.leafDeep;
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = HUES.leafDeep;
  ctx.fillRect(-4, -prop.h * 0.42, 8, prop.h * 0.84);
  ctx.restore();
}

export function drawProp(ctx, prop, run) {
  if (prop.smashed && prop.age > 1.2) return;
  const time = run?.clock || prop.age;
  ctx.save();
  ctx.globalAlpha = prop.smashed ? Math.max(0, 1 - (prop.age - 0.8) / 0.5) : 1;
  if (prop.kind === 'corn' || prop.kind === 'golden') drawCorn(ctx, prop, time);
  else if (prop.kind === 'shield') drawShield(ctx, prop, time);
  else if (prop.kind === 'flask') drawFlask(ctx, prop, time);
  else if (prop.kind === 'pepper') drawPepper(ctx, prop, time);
  else if (prop.kind === 'hay') drawHay(ctx, prop);
  else if (prop.kind === 'barrel') drawBarrel(ctx, prop);
  else if (prop.kind === 'knife') drawKnife(ctx, prop, time);
  else if (prop.kind === 'pan') drawPan(ctx, prop, time);
  else if (prop.kind === 'oven') drawOven(ctx, prop, time);
  else if (prop.kind === 'steam') drawSteam(ctx, prop, time);
  else if (prop.kind === 'roller') drawRoller(ctx, prop, time);
  if (prop.flash > 0) {
    ctx.globalAlpha = prop.flash * 0.7;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(prop.x, prop.y, 26 + prop.flash * 20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
