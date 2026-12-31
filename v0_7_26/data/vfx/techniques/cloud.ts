import { thunderAudio } from '../../audio/combat/thunder';
import { cloudIdentity } from '../identities/cloud';
import type { TechniqueVfx } from '../../../types/vfx';
import { gatheringFrostVfx } from '../actions/gathering-frost';
import { windborneChargeVfx } from '../actions/windborne-charge';
import { meridianLightningVfx } from '../actions/meridian-lightning';
import { lightningPursuitVfx } from '../actions/lightning-pursuit';
import { stormBreakVfx } from '../actions/storm-break';
import { slipstreamVfx } from '../actions/slipstream';

export const cloudVfx: TechniqueVfx = {
  audio: thunderAudio,
  mappings: [{ type: 'cloud' }],
  name: 'cloud',
  identity: cloudIdentity,
  attack: [
    { ...gatheringFrostVfx, strength: 0 },
    { ...windborneChargeVfx, strength: 0.25 },
    { ...meridianLightningVfx, strength: 0.5 },
    { ...lightningPursuitVfx, strength: 0.75 },
    { ...stormBreakVfx, strength: 1 },
  ],
  support: [slipstreamVfx],
};
