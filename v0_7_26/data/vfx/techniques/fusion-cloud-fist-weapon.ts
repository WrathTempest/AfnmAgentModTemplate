import { thunderAudio } from '../../audio/combat/thunder';
import { fistAudio } from '../../audio/combat/fist';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCloudFistWeaponOrbitDiveVfx } from '../actions/fusion-cloud-fist-weapon-orbit-dive';
import { fusionCloudFistWeaponGroundChainVfx } from '../actions/fusion-cloud-fist-weapon-ground-chain';
import { fusionCloudFistWeaponConvergeVfx } from '../actions/fusion-cloud-fist-weapon-converge';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCloudFistWeaponSupportSprite } from '../sprites/fusion-cloud-fist-weapon-support';

export const fusionCloudFistWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(thunderAudio, fistAudio, weaponAudio),
  mappings: [
    { type: ['cloud', 'fist', 'weapon'] },
    { type: ['cloud', 'fist', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-cloud-fist-weapon',
  attack: [
    fusionCloudFistWeaponOrbitDiveVfx,
    fusionCloudFistWeaponGroundChainVfx,
    fusionCloudFistWeaponConvergeVfx,
  ],
  support: [
    {
      name: 'cloud-fist-weapon restoration',
      delivery: 'support',
      impact: fusionCloudFistWeaponSupportSprite,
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
    name: 'fusion-cloud-fist-weapon',
    layers: [
      {
        sprite: fusionCloudFistWeaponSupportSprite,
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
