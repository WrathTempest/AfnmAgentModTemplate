import type { TechniqueVfx } from '../../../types/vfx';
import { fistAudio } from '../../audio/combat/fist';
import { goldenPalmVfx } from '../actions/golden-palm';
import { goldenGuardVfx } from '../actions/golden-guard';
import { battleFistIdentity } from '../identities/battle-fist';

export const battleFistVfx: TechniqueVfx = {
  name: 'battle-fist',
  audio: fistAudio,
  identity: battleFistIdentity,
  attack: [goldenPalmVfx],
  support: [goldenGuardVfx],
};
