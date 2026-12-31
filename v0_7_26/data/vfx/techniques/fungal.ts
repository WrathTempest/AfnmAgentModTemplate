import type { TechniqueVfx } from '../../../types/vfx';
import { blossomSporeAudio } from '../../audio/combat/blossom-spore';
import { rottingSporeVfx } from '../actions/rotting-spore';
import { mycelialCollapseVfx } from '../actions/mycelial-collapse';
import { rotSprite } from '../sprites/rot';
import { thornTether } from '../materials/thorn-tether';

/** Causal fungal growth never samples a rose-petal attack. */
export const fungalVfx: TechniqueVfx = {
  name: 'fungal',
  audio: blossomSporeAudio,
  mappings: [{ type: 'blossom', resources: ['Fungal'] }],
  attack: [
    {
      ...rottingSporeVfx,
      name: 'Fungal spore propagation',
      count: 9,
      size: 32,
      duration: 0.9,
    },
    {
      ...mycelialCollapseVfx,
      name: 'Mycelial ground propagation',
      count: 4,
      size: 45,
      impactSize: 28,
      purpose: 'multiple',
    },
    {
      name: 'Parasitic mycelium',
      delivery: 'binding',
      material: thornTether,
      impact: rotSprite,
      charge: 0.12,
      travel: 0.34,
      hold: 0.28,
      duration: 0.95,
      width: 5,
      count: 1,
      size: 34,
      purpose: 'leech',
    },
  ],
  support: [
    {
      name: 'Fungal growth return',
      delivery: 'support',
      impact: rotSprite,
      charge: 0,
      travel: 0,
      hold: 0.2,
      duration: 0.3,
      width: 0,
      count: 1,
      size: 22,
    },
  ],
};
