import { bloodAudio } from '../../audio/combat/blood';
import { thunderAudio } from '../../audio/combat/thunder';
import { blendCombatAudio } from '../../audio/combat/blend';
import { fusionBloodCloudGroundChainVfx } from '../actions/fusion-blood-cloud-ground-chain';
import { fusionBloodCloudArcVolleyVfx } from '../actions/fusion-blood-cloud-arc-volley';
import { fusionBloodCloudDrainVfx } from '../actions/fusion-blood-cloud-drain';
import type { TechniqueVfx } from '../../../types/vfx';

import { fusionBloodCloudSupportSprite } from '../sprites/fusion-blood-cloud-support';

export const fusionBloodCloudVfx: TechniqueVfx = {
  audio: blendCombatAudio(bloodAudio, thunderAudio),
  mappings: [
    { type: ['blood', 'cloud'] },
    { type: ['blood', 'cloud'], effect: ['damage', 'barrier'] },
  ],
  name: 'fusion-blood-cloud',
  attack: [fusionBloodCloudGroundChainVfx, fusionBloodCloudArcVolleyVfx, fusionBloodCloudDrainVfx],
  support: [
    {
      name: 'blood-cloud restoration',
      delivery: 'support',
      impact: fusionBloodCloudSupportSprite,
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
    name: 'fusion-blood-cloud',
    layers: [
      {
        sprite: fusionBloodCloudSupportSprite,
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
