import { bloodAudio } from '../../audio/combat/blood';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodWeaponOrbitDiveVfx } from '../actions/fusion-blood-weapon-orbit-dive';
import { fusionBloodWeaponArcVolleyVfx } from '../actions/fusion-blood-weapon-arc-volley';
import { fusionBloodWeaponConvergeVfx } from '../actions/fusion-blood-weapon-converge';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodWeaponSupportSprite } from '../sprites/fusion-blood-weapon-support';

export const fusionBloodWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, weaponAudio),
  mappings: [
    { type: ['blood', 'weapon'] },
    { type: ['blood', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-weapon',
  attack: [
    fusionBloodWeaponOrbitDiveVfx,
    fusionBloodWeaponArcVolleyVfx,
    fusionBloodWeaponConvergeVfx,
  ],
  support: [
    {
      name: 'blood-weapon restoration',
      delivery: 'support',
      impact: fusionBloodWeaponSupportSprite,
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
    name: 'fusion-blood-weapon',
    layers: [
      {
        sprite: fusionBloodWeaponSupportSprite,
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
