import { sunAudio } from '../../audio/combat/sun';
import { celestialIdentity } from '../identities/celestial';
import type { TechniqueVfx } from '../../../types/vfx';
import { whiteHeavenRayVfx } from '../actions/white-heaven-ray';
import { blackHeavenCutVfx } from '../actions/black-heaven-cut';
import { balancedFirmamentVfx } from '../actions/balanced-firmament';

export const celestialVfx: TechniqueVfx = {
  audio: sunAudio,
  mappings: [{ type: 'celestial' }],
  name: 'celestial',
  identity: celestialIdentity,
  attack: [whiteHeavenRayVfx, blackHeavenCutVfx],
  support: [balancedFirmamentVfx],
};
