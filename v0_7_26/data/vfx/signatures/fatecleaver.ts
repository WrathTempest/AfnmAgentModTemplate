import { signatureFatecleaver } from '../sprites/signature-fatecleaver';
import { signatureProfile } from './profile';
import { weaponVfx } from '../techniques/weapon';
import { thousandBladeAssemblyVfx } from '../actions/thousand-blade-assembly';

export const fatecleaverVfx = signatureProfile('fatecleaver', weaponVfx, {
  ...thousandBladeAssemblyVfx,
  name: 'fatecleaver',
  delivery: 'arc-volley',
  charge: 0.3,
  travel: 0.38,
  duration: 1.14,
  count: 1,
  size: 42,
  impactSize: 78,
  origins: { resource: 'Dancing Fatecleaver', launch: true },

  impact: signatureFatecleaver,
  punch: { launchPower: 2.4, recoil: 1 },
});
