import { entityAnchor } from '../attack-animations/entityAnchor';
import { projectileSeed } from './projectileMotion';

/** Duel casts occupy half the avatar box. Small emitters keep their own scale. */
export function duelVfxGeometry(source: DOMRect, target: DOMRect, seed?: number) {
  const origin = entityAnchor(source);
  const destination = entityAnchor(target);
  // Choose one stable torso point per cast. Travel and impact share this endpoint,
  // so repeated attacks vary without a beam or projectile drifting during playback.
  if (seed !== undefined) {
    destination.x += (projectileSeed(seed, 0) - 0.5) * target.width * 0.18;
    destination.y += (projectileSeed(seed, 1) - 0.5) * target.height * 0.14;
  }
  const scale = (Math.max(1, source.height) * 0.5) / 90;
  // Flight art reads at the duel's scale, even when a tiny summon releases it.
  // Local impacts retain the caster's smaller scale above.
  const projectileScale = (Math.max(1, source.height, target.height) * 0.65) / 90 / scale;
  // The feet sit near 90% of the square avatar box, below the torso anchor.
  const sourceSize = (source.top + source.height * 0.9 - origin.y) / scale;
  const targetSize = (target.top + target.height * 0.9 - destination.y) / scale;
  return { origin, destination, scale, projectileScale, sourceSize, targetSize };
}
