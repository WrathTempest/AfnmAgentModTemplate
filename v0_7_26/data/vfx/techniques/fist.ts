import { fistAudio } from '../../audio/combat/fist';
import { fistIdentity } from '../identities/fist';
import type { TechniqueVfx } from '../../../types/vfx';
import { advancingPalmVfx } from '../actions/advancing-palm';
import { meridianSealingPalmVfx } from '../actions/meridian-sealing-palm';
import { tigerAtTheGateVfx } from '../actions/tiger-at-the-gate';
import { heavenlyShoulderVfx } from '../actions/heavenly-shoulder';
import { mountainBreakingFistVfx } from '../actions/mountain-breaking-fist';
import { goldenBattleScriptureVfx } from '../actions/golden-battle-scripture';

export const fistVfx: TechniqueVfx = {
  audio: fistAudio,
  mappings: [{ type: 'fist' }],
  name: 'fist',
  identity: fistIdentity,
  attack: [
    { ...advancingPalmVfx, strength: 0 },
    { ...meridianSealingPalmVfx, strength: 0.25 },
    { ...tigerAtTheGateVfx, strength: 0.5 },
    { ...heavenlyShoulderVfx, strength: 0.75 },
    { ...mountainBreakingFistVfx, strength: 1 },
  ],
  support: [goldenBattleScriptureVfx],
};
