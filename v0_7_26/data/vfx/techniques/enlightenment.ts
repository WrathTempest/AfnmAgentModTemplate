import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { enlightenmentIdentity } from '../identities/enlightenment';
import type { TechniqueVfx } from '../../../types/vfx';
import { inscribedChallengeVfx } from '../actions/inscribed-challenge';
import { restoringInscriptionVfx } from '../actions/restoring-inscription';
import { inscribedRefutationVfx } from '../actions/inscribed-refutation';
import { jadeConduitVfx } from '../actions/jade-conduit';

export const enlightenmentVfx: TechniqueVfx = {
  audio: enlightenmentAudio,
  mappings: [
    { type: 'none', noneType: 'Scholar' },
    { type: 'none', noneType: 'Enlightenment' },
  ],
  name: 'enlightenment',
  identity: enlightenmentIdentity,
  attack: [
    { ...inscribedChallengeVfx, strength: 0 },
    { ...restoringInscriptionVfx, strength: 0.5 },
    { ...inscribedRefutationVfx, strength: 1 },
  ],
  support: [jadeConduitVfx],
};
