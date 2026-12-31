import { signatureLifeblood } from '../sprites/signature-lifeblood';
import { signatureProfile } from './profile';
import { bloodVfx } from '../techniques/blood';
import { redHarvestVfx } from '../actions/red-harvest';

export const lifebloodNovaVfx = signatureProfile('lifeblood-nova', bloodVfx, {
  ...redHarvestVfx,
  name: 'lifeblood-nova',
  purpose: 'damage',
  charge: 0.26,
  travel: 0.25,
  duration: 0.97,
  count: 1,
  size: 46,
  impactSize: 78,
  origins: { resource: 'Blood Echo' },
  sequence: { kind: 'implosion', colour: '#e45b79' },

  impact: signatureLifeblood,
  punch: { launchPower: 3.5, recoil: 0.85 },
});
