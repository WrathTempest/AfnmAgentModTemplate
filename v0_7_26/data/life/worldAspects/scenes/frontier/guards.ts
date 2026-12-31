import type { Position } from '../../../../../types/breakthrough';
import type { WorldSceneInputs } from '../../../../../types/worldScene';
import type { WorldSceneTrack, WorldSpriteTrack } from '../../../../../types/worldSceneAnimation';
import { jadeConduit } from '../../../../vfx/materials/jade-conduit';
import { equipment, pairedSword, weapon } from '../shared/equipment';
import { arc, ease, hold, mix } from '../shared/motion';
import { props, parcelWidth } from '../shared/props';
import type { formation } from './charge';

type Field = ReturnType<typeof formation>;
type Target = Position & { torso: number };

export function defenders({ location, participants }: WorldSceneInputs, field: Field) {
  const { captain, ...allies } = participants;
  const cast = [captain, ...Object.values(allies)];
  return ['captain', ...Object.keys(allies)].map((role, i) => {
    const person = cast[i];
    const mark = location.marks?.[role] ?? { x: 0, y: Math.ceil(i / 2) * 2.75 * (i % 2 ? 1 : -1) };
    const direction = Math.sign(field.approach.x - mark.x) || field.direction;
    return {
      role,
      mark,
      direction,
      blade: i < 2 && cast.length > 1 ? pairedSword(captain, cast[1], person) : weapon(person),
      seal: i > 0 && ['healer', 'scribe', 'warden'].includes(person.calling.id),
      hammer: i > 0 && person.calling.id === 'smith' ? equipment.hammer(person) : undefined,
      courier: person.tags.has('courier'),
      breached: person.tags.has('breached'),
      protected: person.tags.has('breached') && person.tags.has('ward'),
    };
  });
}

/** Accumulate simultaneous reactions independently in each lane. */
export function guardFrame(guard: ReturnType<typeof defenders>[number]) {
  return { ...guard, attack: 0, brace: 0, hit: 0, cast: 0, airborne: 0, sent: false };
}

type Guard = ReturnType<typeof guardFrame>;

/** Extend from the caster's seal. The illuminated tip determines occlusion. */
export function bindLight(
  tracks: WorldSceneTrack[],
  field: Field,
  t: number,
  from: Position,
  target: Target,
  age: number,
) {
  const opacity = hold(age, -0.6, 0.42, 0.21);
  if (opacity <= 0) return;
  const reach = ease(age, -0.6, -0.06);
  const dx = (target.x - from.x) * reach;
  const dy = (target.y - from.y + 2.5 - target.torso) * reach;
  const length = Math.hypot(dx, dy);
  tracks.push({
    kind: 'effect',
    sheet: jadeConduit,
    opacity,
    phase: ((t * 12) / jadeConduit.frames) % 1,
    x: from.x + dx / 2,
    y: from.y - 2.5 + dy / 2,
    rotation: Math.atan2(dy * field.mirror, dx * field.mirror),
    facing: field.mirror < 0 ? 'backward' : 'forward',
    width: 1.12 * length,
    height: Math.min(1.5, 0.87 * length),
    depth: mix(from.y, target.y, reach) + 0.08,
  });
}

/** The same sword leaves the hand, follows the tangent of its arc and returns
 * along a lower path. Suppress the held sprite for the whole flight. */
export function launch(
  tracks: WorldSceneTrack[],
  field: Field,
  t: number,
  guard: Guard,
  target: Target,
  at: number,
  high = false,
) {
  const f = ease(t, at - (high ? 1.16 : 0.64), at) - ease(t, at + 0.09, at + 0.77);
  if (f <= 0) return;
  guard.sent = true;
  const { mark, blade } = guard;
  const rise = mix(high ? 5.8 : 2.55, 0.54, ease(t, at, at + 0.18));
  const y = mix(mark.y, target.y, f);
  const air = mix(1.63, target.torso, f) + rise * arc(f);
  const tangent = target.y - mark.y - target.torso + 1.63 - 4 * rise * (1 - 2 * f);
  tracks.push({
    kind: 'sprite',
    image: blade.mount,
    x: mix(mark.x, target.x, f),
    y: y - air,
    depth: y + 0.17,
    width: 2.7 + f * (high ? 2.85 : 1.4),
    rotation: Math.atan2(tangent * field.mirror, (target.x - mark.x) * field.mirror),
    facing: field.mirror < 0 ? 'backward' : 'forward',
  });
}

export function drawGuard(tracks: WorldSceneTrack[], field: Field, guard: Guard, ready: number) {
  const { mark, role, direction, attack, brace, hit, cast, airborne, sent, seal, hammer, blade } =
    guard;
  const { x, y } = field.step(mark, 0.81 * attack + 0.12 * brace);
  const lift = airborne + 0.19 * cast;
  const facing = direction < 0 ? 'backward' : 'forward';
  const pose =
    hit > 0.08 ? 'hit' : attack > 0.19 ? 'offensive' : cast + brace > 0.07 ? 'support' : 'idle';
  tracks.push({ kind: 'actor', participant: role, pose, x, y, lift, facing });
  const hand: Pick<WorldSpriteTrack, 'kind' | 'facing' | 'depth'> = {
    kind: 'sprite',
    facing,
    depth: y,
  };
  if (guard.courier)
    tracks.push({
      ...hand,
      image: props.parcel,
      x: x - 0.59 * direction,
      y: y - lift - 1.3,
      width: parcelWidth,
      rotation: -0.13 * direction,
    });
  if (sent || ready <= 0) return;
  if (seal || cast > 0.06) {
    tracks.push({
      ...hand,
      image: props.seal,
      x: x + 1.08 * direction,
      y: y - lift - 1.61 - cast * 0.82,
      width: 1.27,
      rotation: direction * cast * 2.56,
      opacity: ready,
    });
  } else if (hammer) {
    tracks.push({
      ...hand,
      image: hammer,
      x: x + 1.13 * direction,
      y: y - lift - 2.04 - 0.4 * brace,
      width: 1.94,
      rotation: direction * 1.61 * attack,
      opacity: ready,
    });
  } else {
    tracks.push({
      ...hand,
      image: blade.sword,
      x: x + (0.82 + attack * 0.67) * direction,
      y: y - lift - 1.73 + attack * 0.4,
      width: 2.09,
      rotation: direction * (-3.37 + attack - 0.47 * brace + hit * 0.73),
      opacity: ready,
    });
  }
}
