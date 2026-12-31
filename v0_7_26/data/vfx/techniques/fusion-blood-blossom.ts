import { bloodAudio } from '../../audio/combat/blood';
import { blossomAudio } from '../../audio/combat/blossom';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodBlossomBindingVfx } from '../actions/fusion-blood-blossom-binding';
import { fusionBloodBlossomDrainVfx } from '../actions/fusion-blood-blossom-drain';
import { fusionBloodBlossomSprayVfx } from '../actions/fusion-blood-blossom-spray';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodBlossomSupportSprite } from '../sprites/fusion-blood-blossom-support';

export const fusionBloodBlossomVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, blossomAudio),
  mappings: [
    { type: ['blood', 'blossom'] },
    { type: ['blood', 'blossom'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-blossom',
  attack: [fusionBloodBlossomBindingVfx, fusionBloodBlossomDrainVfx, fusionBloodBlossomSprayVfx],
  support: [
    {
      name: 'blood-blossom restoration',
      delivery: 'support',
      impact: fusionBloodBlossomSupportSprite,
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
    name: 'fusion-blood-blossom',
    layers: [
      {
        sprite: fusionBloodBlossomSupportSprite,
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
