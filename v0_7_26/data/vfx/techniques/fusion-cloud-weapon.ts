import { thunderAudio } from '../../audio/combat/thunder';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCloudWeaponOrbitDiveVfx } from '../actions/fusion-cloud-weapon-orbit-dive';
import { fusionCloudWeaponRainVfx } from '../actions/fusion-cloud-weapon-rain';
import { fusionCloudWeaponGroundChainVfx } from '../actions/fusion-cloud-weapon-ground-chain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCloudWeaponSupportSprite } from '../sprites/fusion-cloud-weapon-support';

export const fusionCloudWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(thunderAudio, weaponAudio),
  mappings: [
    { type: ['cloud', 'weapon'] },
    { type: ['cloud', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-cloud-weapon',
  attack: [
    fusionCloudWeaponOrbitDiveVfx,
    fusionCloudWeaponRainVfx,
    fusionCloudWeaponGroundChainVfx,
  ],
  support: [
    {
      name: 'cloud-weapon restoration',
      delivery: 'support',
      impact: fusionCloudWeaponSupportSprite,
      charge: 0,
      travel: 0,
      hold: 0,
      duration: 1.35,
      width: 0,
      count: 1,
      size: { base: 42, perStrength: 18 },
    },
  ],
  identity: {
    name: 'fusion-cloud-weapon',
    layers: [
      {
        sprite: fusionCloudWeaponSupportSprite,
        layer: 'back',
        x: 0,
        y: -42,
        width: 82,
        height: 94,
        alpha: 0.68,
        sway: 0.025,
        drift: 2,
        frame: 3,
      },
    ],
  },
};
