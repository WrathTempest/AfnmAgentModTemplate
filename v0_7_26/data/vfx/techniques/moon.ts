import { moonAudio } from '../../audio/combat/moon';
import { moonIdentity } from '../identities/moon';
import type { TechniqueVfx } from '../../../types/vfx';
import { blackHeavenCutVfx } from '../actions/black-heaven-cut';
import { balancedFirmamentVfx } from '../actions/balanced-firmament';

export const moonVfx: TechniqueVfx = {
  audio: moonAudio,
  mappings: [
    {
      type: 'celestial',
      resources: ['Moonlight', 'Eternal Moonlight', 'Moonchill', 'Lunar Attunement', 'Nightfall'],
    },
    { type: 'celestial', effect: 'barrier' },
  ],
  name: 'moon',
  identity: moonIdentity,
  attack: [blackHeavenCutVfx],
  support: [balancedFirmamentVfx],
};
