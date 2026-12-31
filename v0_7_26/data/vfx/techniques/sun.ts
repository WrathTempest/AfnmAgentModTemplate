import { sunAudio } from '../../audio/combat/sun';
import { sunIdentity } from '../identities/sun';
import type { TechniqueVfx } from '../../../types/vfx';
import { whiteHeavenRayVfx } from '../actions/white-heaven-ray';
import { balancedFirmamentVfx } from '../actions/balanced-firmament';

export const sunVfx: TechniqueVfx = {
  audio: sunAudio,
  mappings: [
    {
      type: 'celestial',
      resources: ['Sunlight', 'Eternal Sunlight', 'Sunfury', 'Solar Attunement', 'Meteor'],
    },
    { type: 'celestial', effect: 'damage' },
  ],
  name: 'sun',
  identity: sunIdentity,
  attack: [whiteHeavenRayVfx],
  support: [balancedFirmamentVfx],
};
