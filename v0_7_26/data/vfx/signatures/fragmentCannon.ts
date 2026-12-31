import type { VfxAction, VfxSprite } from '../../../types/vfx';
import fragmentImage from '../../../assets/techniques/weapon/metalFragment.png';
import { steelSprite } from '../sprites/steel';
import { goldburstSprite } from '../sprites/goldburst';
import { weaponVfx } from '../techniques/weapon';
import { signatureProfile } from './profile';

const fragment: VfxSprite = {
  name: 'cannon-fragment',
  image: fragmentImage,
  kind: 'projectile',
  columns: 1,
  rows: 1,
  frames: 1,
  content: { x: 96, y: 63, width: 54, height: 133 },
  // The shard tip points up and right in the source artwork.
  orientation: Math.atan2(114, 45),
};

export const fragmentCannonAction: VfxAction = {
  name: 'Fragment Cannon',
  delivery: 'spray',
  charge: 0.15,
  travel: 1.05,
  hold: 0.2,
  duration: 1.4,
  count: 24,
  width: 14,
  size: 20,
  impactSize: 25,
  material: fragment,
  impact: steelSprite,
  sequence: { kind: 'fragment-cannon', sprite: goldburstSprite },
};

export const fragmentCannonVfx = signatureProfile(
  'fragment-cannon',
  weaponVfx,
  fragmentCannonAction,
);
