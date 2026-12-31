import { signatureReality } from '../sprites/signature-reality';
import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { heavenlyShoulderVfx } from '../actions/heavenly-shoulder';
import { realitySeam } from '../sprites/reality-seam';

export const realitySplitterVfx = signatureProfile(
  'reality-splitter',
  fistVfx,
  {
    ...heavenlyShoulderVfx,
    name: 'Reality incision',
    charge: 0.32,
    travel: 0.18,
    hold: 0.35,
    duration: 1.25,
    count: 1,
    size: 38,
    impactSize: 85,
    sequence: { kind: 'rift', sprite: realitySeam },

    impact: signatureReality,
    punch: { launchPower: 4.4, recoil: 1.3, impactDuration: 0.7, impactLimit: 180 },
  },
  'signature',
);
