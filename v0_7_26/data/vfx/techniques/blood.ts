import { bloodAudio } from '../../audio/combat/blood';
import { bloodIdentity } from '../identities/blood';
import type { TechniqueVfx } from '../../../types/vfx';
import { sanguineNeedleVfx } from '../actions/sanguine-needle';
import { bloodTemperingVfx } from '../actions/blood-tempering';
import { borrowedBreathVfx } from '../actions/borrowed-breath';
import { scarletPursuitVfx } from '../actions/scarlet-pursuit';
import { redHarvestVfx } from '../actions/red-harvest';
import { bloodforgeTemperingVfx } from '../actions/bloodforge-tempering';

export const bloodVfx: TechniqueVfx = {
  audio: bloodAudio,
  mappings: [{ type: 'blood' }],
  name: 'blood',
  identity: bloodIdentity,
  attack: [
    { ...sanguineNeedleVfx, strength: 0 },
    { ...bloodTemperingVfx, strength: 0.25 },
    { ...borrowedBreathVfx, strength: 0.5 },
    { ...scarletPursuitVfx, strength: 0.75 },
    { ...redHarvestVfx, strength: 1 },
  ],
  support: [bloodforgeTemperingVfx],
};
