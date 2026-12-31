import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial } from './choreographyArt';

const flightEnd = 16;
const collapseEnd = 54;
const dustStart = 40;

export function annihilationArrival(c: ActionChoreography): number {
  return c.charge + c.travel * 0.2;
}

export function drawAnnihilation(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  layer: 'ground' | 'orb',
) {
  if (age < 0 || age >= c.duration || cast.contact === false) return;
  const contact = c.charge + c.travel;
  const arrival = annihilationArrival(c);
  const closure = (age - arrival) / (contact - arrival);
  const aftermath = (age - contact) / c.hold;
  const width = cast.targetSize ? cast.targetSize * (320 / (77 * 0.84)) : c.size;
  const direction = cast.tx < cast.x ? -1 : 1;
  const targetX = cast.tx - direction * width * 0.036;
  const ground = layer === 'ground';
  const sprite = ground ? c.sequence?.secondary : c.impact;
  if (!sprite || (ground && age < arrival)) return;
  let frame: number;
  if (ground) {
    frame =
      age < contact ? closure * dustStart : dustStart + aftermath * (sprite.frames - 1 - dustStart);
  } else if (age < arrival) {
    frame = (flightEnd * age) / arrival;
  } else if (age < contact) {
    frame = flightEnd + closure * (collapseEnd - flightEnd);
  } else {
    frame = collapseEnd + (age - contact) * 52;
    if (frame >= sprite.frames) return;
  }
  const travel = Math.min(1, Math.max(0, (age - c.charge) / (arrival - c.charge)));
  const reach = travel ** 2.4;
  const startX = cast.x + direction * (cast.sourceSize ?? 0) * 0.24;
  const x = ground ? targetX : startX + (targetX - startX) * reach;
  const y = ground ? cast.ty : cast.y + (cast.ty - cast.y) * reach;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction, 1);
  drawChoreographyMaterial(
    ctx,
    sprite,
    Math.floor(frame),
    0,
    0,
    width,
    undefined,
    0,
    1,
    false,
    false,
  );
  ctx.restore();
}
