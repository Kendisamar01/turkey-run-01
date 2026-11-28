import { makeProp } from './hazards.js';

export function stagedProp(kind, x, y, extra) {
  const prop = makeProp(kind, x, y, extra || {}, Math.random);
  prop.age = 1.4;
  prop.smashed = false;
  prop.nearSeen = true;
  prop.used = true;
  return prop;
}

export function stagedProps(specs) {
  return specs.map((entry) => stagedProp(entry[0], entry[1], entry[2], entry[3]));
}
