import { signatureViciousBloom } from '../sprites/signature-vicious-bloom';
import { signatureProfile } from './profile';
import { blossomVfx } from '../techniques/blossom';
import { fatalConvergeVfx } from '../actions/fatal-converge';

export const viciousBloomVfx = signatureProfile('vicious-bloom', blossomVfx, {
  ...fatalConvergeVfx,
  name: 'vicious-bloom',
  charge: 0.29,
  travel: 0.43,
  duration: 1.18,
  count: 1,
  size: 38,
  impactSize: 80,
  origins: { buffType: 'Blossom', branch: true, copies: 3 },

  impact: signatureViciousBloom,
  punch: { launchPower: 2, recoil: 0.85 },
});
