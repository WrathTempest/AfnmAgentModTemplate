import type { TechniqueVfx } from '../../../types/vfx';
import { enlightenmentVfx } from '../../vfx/techniques/enlightenment';
import { inscribedChallengeVfx } from '../../vfx/actions/inscribed-challenge';
import { suddenUnderstandingVfx } from '../../vfx/actions/sudden-understanding';

/** Local overrides leave legacy combat's spell art untouched. */
export const inscriptionAttackVfx: TechniqueVfx = {
  ...enlightenmentVfx,
  audio: false,
  attack: [
    {
      ...inscribedChallengeVfx,
      charge: 0,
      count: 1,
      duration: 0.45,
      travel: 0.2,
      size: 24,
      impactSize: 24,
    },
  ],
  support: [],
};
export const inscriptionSupportVfx: TechniqueVfx = {
  ...enlightenmentVfx,
  audio: false,
  attack: [],
  support: [{ ...suddenUnderstandingVfx, count: 1, duration: 0.45, size: 30 }],
};
