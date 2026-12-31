import { enlightenmentAudio } from '../../audio/combat/enlightenment';
import { formationConvergeVfx } from '../actions/formation-converge';
import { formationBeamVfx } from '../actions/formation-beam';
import { formationOrbitDiveVfx } from '../actions/formation-orbit-dive';
import type { TechniqueVfx } from '../../../types/vfx';

import { formationSupportSprite } from '../sprites/formation-support';

export const formationVfx: TechniqueVfx = {
  audio: enlightenmentAudio,
  mappings: [{ type: 'none', noneType: 'Formation' }],
  name: 'formation',
  attack: [formationConvergeVfx, formationBeamVfx, formationOrbitDiveVfx],
  support: [
    {
      name: 'Formation restoration',
      delivery: 'support',
      impact: formationSupportSprite,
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
    name: 'formation',
    layers: [
      {
        sprite: formationSupportSprite,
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
