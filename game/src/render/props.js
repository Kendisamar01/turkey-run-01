import { drawProp } from '../hazards.js';
import { ellipse } from './draw-utils.js';

export function drawProps(ctx, run, clock) {
  const props = run.props || [];
  for (const prop of props) {
    if (prop.smashed && prop.age > 1.2) continue;
    if (prop.kind === 'corn' || prop.kind === 'golden' || prop.kind === 'shield' ||
      prop.kind === 'flask' || prop.kind === 'pepper' || prop.kind === 'hay' ||
      prop.kind === 'barrel' || prop.kind === 'oven' || prop.kind === 'roller') {
      ellipse(ctx, prop.x, prop.y + prop.h * 0.48, prop.w * 0.42, prop.h * 0.12, 'rgba(20,12,18,.22)');
    }
  }
  const ordered = props.slice().sort((a, b) => {
    const weight = (prop) => prop.kind === 'hay' || prop.kind === 'barrel' || prop.kind === 'oven' ? 0 : 1;
    return weight(a) - weight(b);
  });
  for (const prop of ordered) drawProp(ctx, prop, { ...run, clock });
}
