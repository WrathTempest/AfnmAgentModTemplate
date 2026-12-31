import { sunAudio } from '../../audio/combat/sun';
import { weaponAudio } from '../../audio/combat/weapon';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionCelestialWeaponConvergeVfx } from '../actions/fusion-celestial-weapon-converge';
import { fusionCelestialWeaponBeamVfx } from '../actions/fusion-celestial-weapon-beam';
import { fusionCelestialWeaponOrbitDiveVfx } from '../actions/fusion-celestial-weapon-orbit-dive';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionCelestialWeaponSupportSprite } from '../sprites/fusion-celestial-weapon-support';

export const fusionCelestialWeaponVfx: TechniqueVfx = {
  audio: blendCombatAudio(sunAudio, weaponAudio),
  mappings: [
    { type: ['celestial', 'weapon'] },
    { type: ['celestial', 'weapon'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-celestial-weapon',
  attack: [
    fusionCelestialWeaponConvergeVfx,
    fusionCelestialWeaponBeamVfx,
    fusionCelestialWeaponOrbitDiveVfx,
  ],
  support: [
    {
      name: 'celestial-weapon restoration',
      delivery: 'support',
      impact: fusionCelestialWeaponSupportSprite,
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
    name: 'fusion-celestial-weapon',
    layers: [
      {
        sprite: fusionCelestialWeaponSupportSprite,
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
