import { signatureMountain } from '../sprites/signature-mountain';
import { signatureProfile } from './profile';
import { fistVfx } from '../techniques/fist';
import { advancingPalmVfx } from '../actions/advancing-palm';
import { goldenForce } from '../materials/golden-force';

export const crashingMountainVfx = signatureProfile('crashing-mountain', fistVfx, {
  ...advancingPalmVfx,
  name: 'crashing-mountain',
  delivery: 'sweep',
  material: goldenForce,
  charge: 0.32,
  travel: 0.2,
  hold: 0.2,
  duration: 0.98,
  count: 1,
  size: 62,
  impactSize: 84,
  sequence: { kind: 'compression' },

  impact: signatureMountain,
  punch: { launchPower: 3.8, recoil: 1.15 },
});
