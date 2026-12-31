import { weaponAudio } from '../../audio/combat/weapon';
import type { TechniqueVfx } from '../../../types/vfx';
import { moonBeam, sunBeam } from '../materials/celestial-beams';
import { heavenWhiteSprite } from '../sprites/heaven-white';
import { supportCelestialSprite } from '../sprites/support-celestial';

const origin = { resource: 'Dancing Celestial Hexahedron' };

export const celestialHexahedronVfx: TechniqueVfx = {
  audio: weaponAudio,
  name: 'celestial-hexahedron',
  attack: [
    {
      name: 'Celestial Hexahedron damage beam',
      delivery: 'beam',
      lighting: { colour: '#fff0bf' },
      material: sunBeam,
      impact: heavenWhiteSprite,
      charge: 0.08,
      travel: 0.18,
      hold: 0.2,
      duration: 0.7,
      count: 1,
      width: 14,
      size: 38,
      origins: origin,
    },
  ],
  support: [
    {
      name: 'Celestial Hexahedron shielding beam',
      delivery: 'beam',
      lighting: { colour: '#b8d9ff' },
      material: moonBeam,
      impact: supportCelestialSprite,
      charge: 0.08,
      travel: 0.18,
      hold: 0.24,
      duration: 0.74,
      count: 1,
      width: 12,
      size: 38,
      origins: origin,
    },
  ],
};
