import type { Buff, FormationCombatImage } from '../../types/buff';
import { formationIconCount } from './formationIconCount';

interface OrbitBase {
  key: string;
  index: number;
  count: number;
  phase?: number;
}

/** Independent objects keep their place when another instance is created or fired. */
function instancePhase(id: string): number {
  let hash = 2166136261;
  for (let index = 0; index < id.length; index++)
    hash = Math.imul(hash ^ id.charCodeAt(index), 16777619);
  hash = Math.imul(hash ^ (hash >>> 16), 2246822507);
  hash ^= hash >>> 13;
  return ((hash >>> 0) / 2 ** 32) * Math.PI * 2;
}
export type OrbitSprite =
  | (OrbitBase & { kind: 'droplet' })
  | (OrbitBase & {
      kind: 'formation';
      image: string;
      scale: number;
      buffIndex?: number;
      sky?: boolean;
      orbit?: FormationCombatImage['orbit'];
    });

export function orbitSprites(droplets: number, buffs: readonly Buff[]): OrbitSprite[] {
  const sprites: OrbitSprite[] = [];
  for (let index = 0; index < droplets; index++)
    sprites.push({
      key: `droplet${index}`,
      kind: 'droplet',
      index,
      count: droplets,
    });
  const count = Math.min(
    buffs.reduce((total, buff) => total + formationIconCount(buff), 0),
    25,
  );
  let index = 0;
  for (const [buffIndex, buff] of buffs.entries()) {
    if (buff.combatImage?.position !== 'formation') continue;
    for (let stack = 0; stack < formationIconCount(buff) && index < 25; stack++, index++)
      sprites.push({
        key:
          buff.uniqueId && buff.combatImage.orbit
            ? `${buff.uniqueId}:${stack}`
            : `formationBuff${index}`,
        kind: 'formation',
        index,
        count,
        phase: buff.uniqueId && buff.combatImage.orbit ? instancePhase(buff.uniqueId) : undefined,
        image: buff.combatImage.image,
        scale:
          (buff.combatImage.scale ?? 1) +
          Math.max(0, buff.stacks - 1) * (buff.combatImage.stacksScale ?? 0) +
          (buff.combatImage.stateScale
            ? Math.max(
                0,
                Math.min(
                  buff.combatImage.stateScale.max,
                  (buff.internalState?.[buff.combatImage.stateScale.key] ?? 0) *
                    buff.combatImage.stateScale.value,
                ),
              )
            : 0),
        buffIndex,
        sky: buff.combatImage.sky,
        orbit: buff.combatImage.orbit,
      });
  }
  return sprites;
}

function ease(progress: number, x1: number, y1: number, x2: number, y2: number): number {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 24; i++) {
    const t = (low + high) / 2;
    const x = 3 * (1 - t) ** 2 * t * x1 + 3 * (1 - t) * t ** 2 * x2 + t ** 3;
    if (x < progress) low = t;
    else high = t;
  }
  const t = (low + high) / 2;
  return 3 * (1 - t) ** 2 * t * y1 + 3 * (1 - t) * t ** 2 * y2 + t ** 3;
}

// Preserve both integer z-index transitions between the original 49% and
// 50% keyframes. Depth 2 paints over depth 1, but stays behind the avatar.
function depthPhase(value: number) {
  let low = 0;
  let high = 1;
  for (let i = 0; i < 30; i++) {
    const middle = (low + high) / 2;
    if (ease(middle, 0.25, 0.1, 0.25, 1) < value) low = middle;
    else high = middle;
  }
  return 0.49 + 0.01 * ((low + high) / 2);
}
const MIDDLE_PHASE = depthPhase(0.25);
const FRONT_PHASE = depthPhase(0.75);
const cycle = (elapsed: number, duration: number) =>
  (((elapsed % duration) + duration) % duration) / duration;

/** Sample the original CSS travel, rotation, bob and depth on one clock. */
export function orbitPosition(
  sprite: OrbitSprite,
  elapsed: number,
): {
  x: number;
  y: number;
  depth: number;
  front: boolean;
  angle?: number;
} {
  if (sprite.kind === 'formation' && sprite.orbit) {
    const orbit = sprite.orbit;
    const angle =
      (elapsed / 1000) * orbit.speed +
      (sprite.phase ?? (sprite.index * Math.PI * 2) / sprite.count);
    const front = Math.sin(angle) >= 0;
    return {
      x: Math.cos(angle) * orbit.radius,
      y: Math.sin(angle) * orbit.radius * orbit.verticalScale,
      depth: front ? 3 : 1,
      front,
      angle:
        Math.atan2(Math.cos(angle) * orbit.verticalScale, -Math.sin(angle)) +
        (orbit.orientation ?? 0),
    };
  }
  const phase = cycle(elapsed + sprite.index * (5000 / sprite.count), 5000);
  const depth = phase < MIDDLE_PHASE ? 1 : phase < FRONT_PHASE ? 2 : 3;
  const travel = ease(phase < 0.5 ? phase * 2 : (1 - phase) * 2, 0.42, 0, 0.58, 1);
  const bobPhase = cycle(elapsed + sprite.index * 150, (5 + ((sprite.index % 3) - 1.5)) * 1000);
  const bob =
    bobPhase < 0.5
      ? 5 * ease(bobPhase * 2, 0, 0, 0.58, 1)
      : 5 * (1 - ease((bobPhase - 0.5) * 2, 0, 0, 0.58, 1));
  if (sprite.kind === 'formation')
    return {
      x: 250 - 500 * travel,
      y: 50 - 100 * travel + bob,
      depth,
      front: depth === 3,
    };
  const angle = Math.PI / 4 + phase * Math.PI * 2;
  return {
    x: -150 + 300 * travel - Math.sin(angle) * (50 + bob),
    y: Math.cos(angle) * (50 + bob),
    depth,
    front: depth === 3,
  };
}

export function orbitExtent(sprites: readonly OrbitSprite[]) {
  let x = 0;
  let y = 0;
  for (const sprite of sprites) {
    const halfSize = sprite.kind === 'droplet' ? 45 : Math.abs(sprite.scale) * 37.5;
    if (sprite.kind === 'formation' && sprite.orbit) {
      x = Math.max(x, Math.abs(sprite.orbit.radius) + halfSize);
      y = Math.max(y, Math.abs(sprite.orbit.radius * sprite.orbit.verticalScale) + halfSize);
      continue;
    }
    x = Math.max(x, sprite.kind === 'droplet' ? 205 + halfSize : 250 + halfSize);
    y = Math.max(y, 55 + halfSize);
  }
  return { width: Math.ceil(x + 1) * 2, height: Math.ceil(y + 1) * 2 };
}
