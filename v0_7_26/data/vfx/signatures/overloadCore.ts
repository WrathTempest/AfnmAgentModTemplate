import { signatureProfile } from './profile';
import { weaponVfx } from '../techniques/weapon';
import { goldburstSprite } from '../sprites/goldburst';

export const overloadCoreVfx = signatureProfile(
  'overload-core',
  weaponVfx,
  {
    name: 'Overload Core',
    delivery: 'impact',
    impact: goldburstSprite,
    charge: 0.35,
    travel: 0.65,
    hold: 0.5,
    duration: 1.5,
    count: 1,
    width: 90,
    size: 120,
    impactSize: 120,
    punch: { launchPower: 2, recoil: 1, impactDuration: 0.5, impactLimit: 180 },
  },
  'signature',
);
