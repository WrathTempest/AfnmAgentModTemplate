import { bloodAudio } from '../../audio/combat/blood';
import { thunderAudio } from '../../audio/combat/thunder';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodCloudWeaponArcVolleyVfx } from '../actions/fusion-blood-cloud-weapon-arc-volley';
import { fusionBloodCloudWeaponGroundChainVfx } from '../actions/fusion-blood-cloud-weapon-ground-chain';
import { fusionBloodCloudWeaponOrbitDiveVfx } from '../actions/fusion-blood-cloud-weapon-orbit-dive';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodCloudWeaponSupportSprite } from '../sprites/fusion-blood-cloud-weapon-support';

export const fusionBloodCloudWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, thunderAudio, weaponAudio),
  mappings: [
    { type: ['blood', 'cloud', 'weapon'] },
    { type: ['blood', 'cloud', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-cloud-weapon',
  attack: [
    fusionBloodCloudWeaponArcVolleyVfx,
    fusionBloodCloudWeaponGroundChainVfx,
    fusionBloodCloudWeaponOrbitDiveVfx,
  ],
  support: [
    {
      name: 'blood-cloud-weapon restoration',
      delivery: 'support',
      impact: fusionBloodCloudWeaponSupportSprite,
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
    name: 'fusion-blood-cloud-weapon',
    layers: [
      {
        sprite: fusionBloodCloudWeaponSupportSprite,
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
