import { blossomAudio } from '../../audio/combat/blossom';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBlossomWeaponOrbitDiveVfx } from '../actions/fusion-blossom-weapon-orbit-dive';
import { fusionBlossomWeaponSprayVfx } from '../actions/fusion-blossom-weapon-spray';
import { fusionBlossomWeaponRainVfx } from '../actions/fusion-blossom-weapon-rain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBlossomWeaponSupportSprite } from '../sprites/fusion-blossom-weapon-support';

export const fusionBlossomWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(blossomAudio, weaponAudio),
  mappings: [
    { type: ['blossom', 'weapon'] },
    { type: ['blossom', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blossom-weapon',
  attack: [
    fusionBlossomWeaponOrbitDiveVfx,
    fusionBlossomWeaponSprayVfx,
    fusionBlossomWeaponRainVfx,
  ],
  support: [
    {
      name: 'blossom-weapon restoration',
      delivery: 'support',
      impact: fusionBlossomWeaponSupportSprite,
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
    name: 'fusion-blossom-weapon',
    layers: [
      {
        sprite: fusionBlossomWeaponSupportSprite,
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
