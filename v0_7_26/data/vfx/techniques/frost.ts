import { frostAudio } from '../../audio/combat/frost';
import { frostIdentity } from '../identities/frost';
import type { TechniqueVfx } from '../../../types/vfx';
import { gatheringFrostVfx } from '../actions/gathering-frost';
import { frozenMeridianVfx } from '../actions/frozen-meridian';
import { frostSprite } from '../sprites/frost';

export const frostVfx: TechniqueVfx = {
  audio: frostAudio,
  mappings: [{ type: 'cloud', resources: ['Blizzard'] }],
  name: 'frost',
  identity: frostIdentity,
  attack: [
    { ...gatheringFrostVfx, strength: 0 },
    { ...frozenMeridianVfx, strength: 1 },
  ],
  support: [
    {
      name: 'Crystalline frost ward',
      delivery: 'support',
      impact: frostSprite,
      charge: 0,
      travel: 0,
      hold: 0.2,
      duration: 0.3,
      width: 0,
      count: 1,
      size: 24,
    },
  ],
};
