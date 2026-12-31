import { blossomAudio } from '../../audio/combat/blossom';
import { blossomIdentity } from '../identities/blossom';
import type { TechniqueVfx } from '../../../types/vfx';
import { nourishingPetalsVfx } from '../actions/nourishing-petals';
import { rottingSporeVfx } from '../actions/rotting-spore';
import { seedBearingThornVfx } from '../actions/seed-bearing-thorn';
import { mycelialCollapseVfx } from '../actions/mycelial-collapse';
import { fullBloomVfx } from '../actions/full-bloom';

export const blossomVfx: TechniqueVfx = {
  audio: blossomAudio,
  mappings: [{ type: 'blossom' }],
  name: 'blossom',
  identity: blossomIdentity,
  attack: [
    { ...nourishingPetalsVfx, strength: 0 },
    { ...rottingSporeVfx, strength: 0.3333333333333333 },
    { ...seedBearingThornVfx, strength: 0.6666666666666666 },
    { ...mycelialCollapseVfx, strength: 1 },
  ],
  support: [fullBloomVfx],
};
