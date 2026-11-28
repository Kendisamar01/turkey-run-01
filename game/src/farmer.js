import { INK, TUNE, clamp } from './config.js';
import { approach } from './easing.js';
import { running } from './powers.js';

export function updateFarmer(state, delta, audio) {
  const farmer = state.farmer;
  const bird = state.bird;
  const slow = running(state.meters, 'halo') ? 0.38 : 1;
  const flow = delta * slow;

  farmer.stun = Math.max(0, farmer.stun - delta);
  farmer.confuse = Math.max(0, farmer.confuse - delta);
  farmer.wait = Math.max(0, farmer.wait - flow);
  farmer.lunge = Math.max(0, farmer.lunge - flow * 1.6);
  farmer.net = Math.max(0, farmer.net - flow * 1.8);

  let target = bird.x - 252;
  let speed = TUNE.stroll;

  if (farmer.stun > 0) {
    farmer.mood = 'stunned';
    target = farmer.x;
    speed = 0;
  } else if (farmer.confuse > 0) {
    farmer.mood = 'confused';
    target = bird.x + Math.sin(state.clock * 4.2) * 180;
    speed = TUNE.stroll * 0.55;
  } else if (state.decoys.length > 0) {
    const decoy = state.decoys[state.decoys.length - 1];
    farmer.mood = 'search';
    target = decoy.x - 26;
    speed = TUNE.hurry * 0.86;
    if (Math.abs(farmer.x - decoy.x) < 46) decoy.used = true;
  } else if (state.alert > 0.18 || Math.abs(farmer.x - bird.x) < 420) {
    farmer.mood = 'chase';
    target = bird.x - 62;
    speed = TUNE.hurry + state.progress * TUNE.hurryGain;
  } else {
    farmer.mood = 'patrol';
    target = bird.x - 258;
  }

  const step = clamp(target - farmer.x, -speed * flow, speed * flow);
  farmer.x += step;
  farmer.y = approach(farmer.y, bird.baseY + 22, 5, flow);
  farmer.goalY = bird.baseY;
  farmer.lean = approach(farmer.lean, clamp(step / (flow * 260 || 1), -1, 1), 6, flow);

  const gap = bird.x - farmer.x;
  const sees = !bird.hidden && gap > -40 && gap < TUNE.sight && Math.abs(farmer.y - bird.baseY) < 160;
  if (sees) state.alert = Math.min(2.2, state.alert + flow * (gap < 260 ? 1.5 : 0.7));

  if (bird.hidden && gap > -100 && gap < 230) {
    state.sneakClock += flow;
    if (state.sneakClock >= 0.85) {
      state.sneakClock -= 0.85;
      state.sneaks += 1;
      return 'sneak';
    }
  } else if (gap >= -100 && gap < 230 && !bird.hidden) {
    state.sneakClock = 0;
  }

  if (farmer.wait <= 0 && farmer.mood === 'chase' && gap > 40 && gap < 170) {
    farmer.wait = TUNE.pounceWait;
    farmer.lunge = 0.55;
    farmer.net = 1;
    state.shake = Math.max(state.shake, 0.5);
    audio?.cue('dash');
  }
  if (farmer.lunge > 0.3) farmer.x += TUNE.pounce * flow * 0.5;
  return null;
}

export function farmerSafe(state) {
  return running(state.meters, 'rally') || running(state.meters, 'halo') || state.bird.hidden;
}

export const FARMER_TINT = INK.rust;
