import { neutralAudio } from '../../audio/combat/neutral';
import type { TechniqueVfx } from '../../../types/vfx';
import { physicalStrikeVfx } from '../actions/physical-strike';
import { latticePounceVfx } from '../actions/lattice-pounce';
import { crushingImpactVfx } from '../actions/crushing-impact';
import { qiVfx } from './qi';

export const nativeVfx: TechniqueVfx = {
  audio: neutralAudio,
  mappings: [{ type: 'none' }],
  name: 'native',
  attack: [
    { ...physicalStrikeVfx, strength: 0 },
    { ...latticePounceVfx, strength: 0.5 },
    { ...crushingImpactVfx, strength: 1 },
  ],
  support: qiVfx.support,
};
