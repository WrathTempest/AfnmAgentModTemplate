import { battlePortraitSize } from '../../../battle/portraitSize';
import type { ArenaActor } from './scene';

export function combatActorSize(
  actor: Pick<ArenaActor, 'scale' | 'kind' | 'waiting' | 'side' | 'isPuppet'>,
  vfxScale: number,
): number {
  return (
    155 *
    actor.scale *
    (actor.kind === 'guardian'
      ? actor.isPuppet
        ? 1.1
        : 0.62 * vfxScale
      : actor.kind === 'artefact'
        ? 0.38
        : actor.waiting
          ? 0.8
          : 1)
  );
}

/** Oversized enemies tower over ordinary units while retaining a readable silhouette.
 * Effect anchors retain their normal battlefield scale so attacks hit the visible
 * lower body instead of disappearing above the screen with the giant's head.
 */
export function combatActorPortraitSize(
  actor: Pick<ArenaActor, 'scale' | 'kind' | 'waiting' | 'side' | 'isCreature' | 'isPuppet'>,
  vfxScale: number,
): number {
  const enemy = actor.side === 'enemy' && (actor.kind === 'root' || actor.kind === 'reserve');
  const presence = enemy ? 1 + Math.max(0, actor.scale - 1) * 0.5 : 1;
  return combatActorSize(actor, vfxScale) * presence * (actor.isCreature ? 1.2 : 1);
}

/** Combat art is contained in its original square before its authored scale is applied.
 * Battle units normalise idle silhouettes to a common height, which would enlarge
 * small creatures whose artwork only occupies a small part of that square.
 */
export function combatPortraitSize(
  ...args: [...Parameters<typeof battlePortraitSize>, kind?: ArenaActor['kind']]
) {
  const [portrait, idle, size, poseScale, idleScale, kind] = args;
  const bounds = idle.bounds ?? idle.image;
  // Companions share a silhouette footprint, rather than a height. Matching a
  // wide creature to a human's height would enlarge its entire body. Party
  // lifeforms retain the same authored contain sizing as other combat entities.
  const occupancy =
    kind === 'companion'
      ? bounds.height / Math.max(bounds.width, bounds.height)
      : bounds.height / Math.max(idle.image.width, idle.image.height);
  return battlePortraitSize(portrait, idle, size * occupancy, poseScale, idleScale);
}
