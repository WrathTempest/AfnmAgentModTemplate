import { signatureSupercell } from '../sprites/signature-supercell';
import { signatureProfile } from './profile';
import { cloudVfx } from '../techniques/cloud';
import { windborneChargeVfx } from '../actions/windborne-charge';
import { frostSprite } from '../sprites/frost';
import { lightningSprite } from '../sprites/lightning';

export const supercellVfx = signatureProfile('supercell', cloudVfx, {
  ...windborneChargeVfx,
  name: 'supercell',
  charge: 0.3,
  travel: 0.52,
  duration: 1.28,
  count: 5,
  size: 42,
  impactSize: 80,
  sequence: {
    kind: 'cyclone',
    colour: '#9ddff2',
    layers: [
      { sprite: frostSprite, resource: 'Blizzard' },
      { sprite: lightningSprite, resource: 'Thunder' },
    ],
  },

  impact: signatureSupercell,
  punch: { launchPower: 2.8, recoil: 0.85 },
});
