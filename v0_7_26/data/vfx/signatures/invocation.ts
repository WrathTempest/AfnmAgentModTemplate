import { signatureInvocation } from '../sprites/signature-invocation';
import { signatureProfile } from './profile';
import { enlightenmentVfx } from '../techniques/enlightenment';
import { formationConvergeVfx } from '../actions/formation-converge';
import { inscribedRefutationVfx } from '../actions/inscribed-refutation';
import type { TechniqueVfx } from '../../../types/vfx';

export const invocationVfx = {
  ...signatureProfile('invocation', enlightenmentVfx, {
    ...formationConvergeVfx,
    name: 'invocation',
    charge: 0.24,
    travel: 0.27,
    duration: 0.97,
    count: 1,
    size: 28,
    impactSize: 52,

    impact: signatureInvocation,
    punch: { launchPower: 3.4, recoil: 0.65 },
  }),
  attack: [
    {
      ...formationConvergeVfx,
      name: 'Invoked strike',
      purpose: 'damage',
      charge: 0.24,
      travel: 0.27,
      duration: 0.97,
      count: 1,
      size: 28,
      impactSize: 52,

      impact: signatureInvocation,
      punch: { launchPower: 3.4, recoil: 0.65 },
    },
    {
      ...inscribedRefutationVfx,
      name: 'Invoked hex',
      purpose: 'control',
      delivery: 'binding',
      charge: 0.24,
      travel: 0.27,
      hold: 0.2,
      duration: 0.97,
      count: 1,
      width: 3,
      size: 24,
      impactSize: 52,

      impact: signatureInvocation,
      punch: { launchPower: 3.4, recoil: 0.65 },
    },
  ],
} satisfies TechniqueVfx;
