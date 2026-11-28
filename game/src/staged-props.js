import { makeProp } from './hazards.js';

export function stagedProp(type, x, y, extra) {
  const prop = makeProp(type, x, y, extra || {});
  prop.age = 1.4;
  return prop;
}

export function stagedProps(specs) {
  return specs.map((entry) => stagedProp(entry[0], entry[1], entry[2], entry[3]));
}
