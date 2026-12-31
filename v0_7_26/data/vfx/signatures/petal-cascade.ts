import { signaturePetalCascade } from '../sprites/signature-petal-cascade';
import { signatureProfile } from './profile';
import { fragrantVfx } from '../techniques/fragrant';
import { fragrantSprayVfx } from '../actions/fragrant-spray';

export const petalCascadeVfx = signatureProfile('petal-cascade', fragrantVfx, {
  ...fragrantSprayVfx,
  name: 'petal-cascade',
  charge: 0.26,
  travel: 0.28,
  hold: 0.5,
  duration: 1.27,
  count: 16,
  width: 24,
  size: 38,
  impactSize: 72,
  origins: { resource: 'Fragrant Blossom', copies: 3 },

  impact: signaturePetalCascade,
  punch: { launchPower: 1.8, recoil: 0.55 },
});
