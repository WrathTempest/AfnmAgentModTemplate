import type { TechniqueVfx } from '../../../types/vfx';
import { neutralAudio } from '../../audio/combat/neutral';
import { qiBolt } from '../materials/qi-bolt';
import { qiAttackSprite } from '../sprites/qi-attack';

export const cruiserCannonVfx: TechniqueVfx = {
  name: 'cruiser-cannon',
  audio: neutralAudio,
  attack: [
    {
      name: 'Cruiser cannon bombardment',
      delivery: 'arc-volley',
      material: qiBolt,
      impact: qiAttackSprite,
      charge: 0.12,
      travel: 0.5,
      hold: 0.24,
      duration: 1,
      width: 0,
      count: 1,
      size: 38,
      impactSize: 38,
      punch: { launchPower: 1.7, recoil: 0.9, impactLimit: 80 },
    },
  ],
  support: [],
};
