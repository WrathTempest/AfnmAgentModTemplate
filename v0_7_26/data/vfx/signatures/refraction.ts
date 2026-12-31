import { signatureRefraction } from '../sprites/signature-refraction';
import { signatureProfile } from './profile';
import { illusionVfx } from '../techniques/illusion';
import { glassNeedleVfx } from '../actions/glass-needle';

export const refractionVfx = signatureProfile('refraction', illusionVfx, {
  ...glassNeedleVfx,
  name: 'refraction',
  charge: 0.35,
  travel: 0.26,
  duration: 1.1,
  count: 1,
  size: 35,
  impactSize: 74,
  sequence: { kind: 'lens', colour: '#b9e5f2' },

  impact: signatureRefraction,
  punch: { launchPower: 4.4, recoil: 0.8 },
});
