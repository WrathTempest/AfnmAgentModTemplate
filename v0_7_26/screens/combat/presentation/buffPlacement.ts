import type { Buff, FloatingCombatImage } from '../../../types/buff';
import type { ArenaActor } from './scene';

// Fixed slots measured against the diagonal rod silhouettes. The first few slots
// occupy different parts of the disc so a partial formation stays spread out.
const rodPerches = [
  { x: -0.63, depth: 0.66 },
  { x: 0.96, depth: 1.08 },
  { x: -0.12, depth: 1.08 },
  { x: 0.59, depth: 0.42 },
  { x: 0.79, depth: 0.95 },
  { x: -0.94, depth: 1.08 },
  { x: -0.2, depth: 0.78 },
  { x: -0.58, depth: 0.29 },
  { x: 0.6, depth: 0.83 },
];

export function rodPerch(slot: number, radius: number, scale: number, facing: number) {
  const perch = rodPerches[slot % rodPerches.length];
  const x = perch.x * Math.min(radius, 235 * scale) * facing;
  const y = radius - perch.depth * Math.min(radius, 123 * scale);
  return { x, y: Math.min(y, 0.93 * Math.sqrt(radius * radius - x * x)) };
}

/** Floating art is ceiling-anchored. Growing stacks expand into the sky, never down onto the field. */
export function floatingBuffPlacement(
  actor: Pick<ArenaActor, 'side' | 'kind' | 'slot'>,
  buff: Buff,
  image: FloatingCombatImage,
  index: number,
  vfxScale: number,
  skyBottom = 175,
  flightTime = 0,
) {
  if (image.flight === 'hover') {
    const size = 130;
    return {
      x: (actor.side === 'player' ? 470 : 1130) + index * 42,
      y: skyBottom - 45,
      width: size,
      height: size,
      angle: 0,
      clouds: false,
    };
  }
  if (image.flight === 'patrol') {
    const phase = (flightTime * Math.PI * 2) / 18;
    const progress = (1 - Math.cos(phase)) / 2;
    return {
      x: actor.side === 'player' ? 850 + progress * 480 : 950 - progress * 480,
      y: skyBottom + 15 - Math.sin(phase * 2) * 10,
      width: 300,
      height: 150,
      angle: Math.sin(phase) * (actor.side === 'player' ? 0.035 : -0.035),
      clouds: false,
    };
  }
  const clouds = buff.type === 'cloud' || (Array.isArray(buff.type) && buff.type.includes('cloud'));
  const scale = Math.max(1, Math.min(4, 1 + buff.stacks * (image.stacksScale ?? 0)));
  const width = (clouds ? 350 : 260) * scale;
  const height = (clouds ? 150 : 260) * scale;
  const bottom = skyBottom - index * 8 + Math.min(0, (image.offset?.y ?? 0) * 0.2);
  return {
    x:
      (actor.side === 'player' ? 470 : 1130) +
      (clouds ? ((index % 3) - 1) * 140 : 0) +
      (actor.kind === 'party'
        ? Math.min(3, actor.slot) * 45 * (actor.side === 'player' ? 1 : -1)
        : 0) +
      (image.offset?.x ?? 0) * 0.3,
    y: bottom - (height * vfxScale) / 2,
    width,
    height,
    angle: 0,
    clouds,
  };
}
