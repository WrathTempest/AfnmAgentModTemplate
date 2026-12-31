import { fistAudio } from '../../audio/combat/fist';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionFistWeaponSweepVfx } from '../actions/fusion-fist-weapon-sweep';
import { fusionFistWeaponOrbitDiveVfx } from '../actions/fusion-fist-weapon-orbit-dive';
import { fusionFistWeaponConvergeVfx } from '../actions/fusion-fist-weapon-converge';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionFistWeaponSupportSprite } from '../sprites/fusion-fist-weapon-support';

export const fusionFistWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(fistAudio, weaponAudio),
  mappings: [
    { type: ['fist', 'weapon'] },
    { type: ['fist', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-fist-weapon',
  attack: [fusionFistWeaponSweepVfx, fusionFistWeaponOrbitDiveVfx, fusionFistWeaponConvergeVfx],
  support: [
    {
      name: 'fist-weapon restoration',
      delivery: 'support',
      impact: fusionFistWeaponSupportSprite,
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
    name: 'fusion-fist-weapon',
    layers: [
      {
        sprite: fusionFistWeaponSupportSprite,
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
