import type { TechniqueVfx, VfxSprite } from '../../../types/vfx';
import { blossomSporeAudio } from '../../audio/combat/blossom-spore';
import { rotSprite } from '../sprites/rot';

const decay: VfxSprite = { ...rotSprite, name: 'ground-decay', kind: 'ground' };

export const rotVfx: TechniqueVfx = {
  name: 'rot',
  audio: blossomSporeAudio,
  mappings: [{ type: 'blossom', resources: ['Rot'] }],
  attack: [
    {
      name: 'Ground decay',
      delivery: 'ground-chain',
      material: decay,
      impact: rotSprite,
      charge: 0.1,
      travel: 0.32,
      hold: 0.15,
      duration: 0.8,
      width: 0,
      count: 3,
      size: 28,
      impactSize: 22,
    },
  ],
  support: [
    {
      name: 'Decay fragments',
      delivery: 'support',
      impact: rotSprite,
      charge: 0,
      travel: 0,
      hold: 0.15,
      duration: 0.25,
      width: 0,
      count: 1,
      size: 18,
    },
  ],
};
