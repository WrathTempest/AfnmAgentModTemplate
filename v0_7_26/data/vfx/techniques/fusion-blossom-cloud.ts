import { blossomAudio } from '../../audio/combat/blossom';
import { thunderAudio } from '../../audio/combat/thunder';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBlossomCloudSprayVfx } from '../actions/fusion-blossom-cloud-spray';
import { fusionBlossomCloudRainVfx } from '../actions/fusion-blossom-cloud-rain';
import { fusionBlossomCloudGroundChainVfx } from '../actions/fusion-blossom-cloud-ground-chain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBlossomCloudSupportSprite } from '../sprites/fusion-blossom-cloud-support';

export const fusionBlossomCloudVfx: TechniqueVfx = {
  audio: blendCombatAudio(blossomAudio, thunderAudio),
  mappings: [
    { type: ['blossom', 'cloud'] },
    { type: ['blossom', 'cloud'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blossom-cloud',
  attack: [fusionBlossomCloudSprayVfx, fusionBlossomCloudRainVfx, fusionBlossomCloudGroundChainVfx],
  support: [
    {
      name: 'blossom-cloud restoration',
      delivery: 'support',
      impact: fusionBlossomCloudSupportSprite,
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
    name: 'fusion-blossom-cloud',
    layers: [
      {
        sprite: fusionBlossomCloudSupportSprite,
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
