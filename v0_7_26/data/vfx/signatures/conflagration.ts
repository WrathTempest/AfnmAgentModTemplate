import { signatureConflagration } from '../sprites/signature-conflagration';
import { signatureProfile } from './profile';
import { lostTechniquesVfx } from '../techniques/lost-techniques';
import { lostTechniquesSprayVfx } from '../actions/lost-techniques-spray';

export const conflagrationVfx = signatureProfile('conflagration', lostTechniquesVfx, {
  ...lostTechniquesSprayVfx,
  name: 'conflagration',
  charge: 0.29,
  travel: 0.24,
  hold: 0.65,
  duration: 1.3,
  count: 1,
  width: 32,
  size: 42,
  impactSize: 78,

  impact: signatureConflagration,
  punch: { launchPower: 3, recoil: 0.85 },
});
