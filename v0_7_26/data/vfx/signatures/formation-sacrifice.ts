import { signatureSacrifice } from '../sprites/signature-sacrifice';
import { signatureProfile } from './profile';
import { formationVfx } from '../techniques/formation';
import { formationConvergeVfx } from '../actions/formation-converge';

export const formationSacrificeVfx = signatureProfile(
  'formation-sacrifice',
  formationVfx,
  {
    ...formationConvergeVfx,
    name: 'formation-sacrifice',
    charge: 0.35,
    travel: 0.42,
    duration: 1.23,
    count: 1,
    size: 34,
    impactSize: 82,
    origins: { buffType: 'Formation', launch: true },

    impact: signatureSacrifice,
    punch: { launchPower: 2.2, recoil: 1 },
  },
  'signature',
);
