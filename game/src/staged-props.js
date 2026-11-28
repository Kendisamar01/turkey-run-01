import { SPECS } from './config.js';

export function spawnStagedProp(run, type, x, y, extra) {
  const item = {
    type, x, y, age: 0, rotation: 0, phase: x % 7,
    width: 60, height: 60, speed: 0, spin: 0,
    warned: false, spent: false, struck: false, live: false
  };
  if (type === 'knife') {
    item.width = 76;
    item.height = 36;
  } else if (type === 'oven') {
    item.width = 138;
    item.height = 116;
  } else if (type === 'cover') {
    item.width = 118;
    item.height = 96;
  } else if (type === 'steam') {
    item.width = 66;
    item.height = SPECS.steamReach;
    item.live = true;
  } else if (type === 'pan') {
    item.width = 96;
    item.height = 58;
  } else if (type === 'roller') {
    item.width = 110;
    item.height = 46;
  }
  run.props.items.push(Object.assign(item, extra || {}));
  return item;
}
