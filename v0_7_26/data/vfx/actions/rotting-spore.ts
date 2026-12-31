import type { VfxAction } from '../../../types/vfx';
import { sporeBreath } from '../materials/spore-breath';
import { rotSprite } from '../sprites/rot';
import { blossomSporeAudio } from '../../audio/combat/blossom-spore';

export const rottingSporeVfx: VfxAction = {
  audio: blossomSporeAudio,
  name: 'Rotting Spore',
  delivery: 'spray',
  charge: 0.1,
  travel: 0.18,
  hold: 0.35,
  duration: 1.25,
  count: 21,
  width: 13.412238051080944,
  strength: 0.5,
  size: 54,
  material: sporeBreath,
  impact: rotSprite,
  formation: 0.08,
};
