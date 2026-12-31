import { signatureReservoir } from '../sprites/signature-reservoir';
import { signatureProfile } from './profile';
import { bloodVfx } from '../techniques/blood';
import { redHarvestVfx } from '../actions/red-harvest';

export const reservoirVfx = signatureProfile(
  'reservoir',
  bloodVfx,
  {
    ...redHarvestVfx,
    name: 'reservoir',
    purpose: 'damage',
    charge: 0.33,
    travel: 0.23,
    duration: 1.02,
    count: 1,
    size: 48,
    impactSize: 82,
    sequence: { kind: 'implosion', colour: '#d64a68' },

    impact: signatureReservoir,
    punch: { launchPower: 3.8, recoil: 1 },
  },
  'signature',
);
