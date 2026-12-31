import { genericOldMan4 } from './generic/genericOldMan4';
import { Character } from '../../types/character';

// Art prompt: 1boy, solo, male focus, full body, standing, natural adult proportions, proportionate head, elderly man, wrinkles, tall, broad muscular build, thick neck, broad square jaw, flattened nose, bald head, dark gray stubble, close-cropped gray sideburns, pointed shoulder armor, light gray cross-collar robe, sleeveless medium gray coat, bracers, wide belt, round belt seal, loose trousers, cloth shoes, prayer beads hanging from one hand, feet apart, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

import { yichanCenserPlus } from '../items/artefacts/yichanCenser';
import { spinningKick } from '../techniques/fist/3/spinningKick';
import { flashingFootwork } from '../techniques/fist/2/flashingFootwork';
import { rendingClaw } from '../techniques/fist/3/rendingClaw';
import { flowTalismanIII } from '../items/talisman/flowTalisman';
import { crashingMountain } from '../techniques/fist/2/crashingMountain';
import { craneStance } from '../techniques/fist/1/craneStance';
import { visualiseSuccess } from '../techniques/fist/1/visualiseSuccess';
import { advancingFist } from '../techniques/fist/1/advancingFist';

export const genericGuard: Character = {
  ...genericOldMan4,
  gender: 'male',
  name: 'genericGuard',
  displayName: 'Guard',
  allegiance: undefined,
  bio: 'A hired guard. As cold and heartless as he needs to be, he will do anything his masters order, no matter how heinous, without even the vaguest question.',
  condition: '1',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'coreFormation',
      realmProgress: 'Middle',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'medium',
            battleLength: 'medium',
            stances: [
              {
                name: 'attack1',
                techniques: [
                  flashingFootwork,
                  visualiseSuccess,
                  craneStance,
                  advancingFist,
                  spinningKick,
                  crashingMountain,
                ],
              },
              {
                name: 'attack2',
                techniques: [
                  flashingFootwork,
                  advancingFist,
                  craneStance,
                  spinningKick,
                  spinningKick,
                  rendingClaw,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack1',
              },
              {
                kind: 'single',
                stance: 'attack2',
              },
            ],
            rotationOverrides: [],
            drops: [],
            talismans: [flowTalismanIII],
            artefacts: [yichanCenserPlus],
          },
        },
      ],
      locations: [],
      encounters: [],
    },
  ],

};
