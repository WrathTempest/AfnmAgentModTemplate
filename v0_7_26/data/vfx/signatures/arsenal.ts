import { signatureArsenal } from '../sprites/signature-arsenal';
import { signatureProfile } from './profile';
import { weaponVfx } from '../techniques/weapon';
import { thousandBladeAssemblyVfx } from '../actions/thousand-blade-assembly';

export const arsenalVfx = signatureProfile(
  'arsenal',
  weaponVfx,
  {
    ...thousandBladeAssemblyVfx,
    name: 'arsenal',
    charge: 0.3,
    travel: 0.46,
    duration: 1.22,
    count: 1,
    size: 35,
    impactSize: 72,
    origins: { buffType: 'Dancing Weapon', launch: true },

    impact: signatureArsenal,
    punch: { launchPower: 3, recoil: 0.9 },
  },
  'signature',
);
