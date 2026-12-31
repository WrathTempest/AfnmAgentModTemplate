import { galeAudio } from '../../audio/combat/gale';
import { galeIdentity } from '../identities/gale';
import type { TechniqueVfx } from '../../../types/vfx';
import { windborneChargeVfx } from '../actions/windborne-charge';
import { slipstreamVfx } from '../actions/slipstream';

export const galeVfx: TechniqueVfx = {
  audio: galeAudio,
  mappings: [{ type: 'cloud', resources: ['Gale'] }],
  name: 'gale',
  identity: galeIdentity,
  attack: [windborneChargeVfx],
  support: [slipstreamVfx],
};
