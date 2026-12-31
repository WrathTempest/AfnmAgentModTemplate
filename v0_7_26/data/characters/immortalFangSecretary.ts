import { genericWoman8 } from './generic/genericWoman8';
// Art prompt: 1girl, solo, female focus, full body, standing, natural adult proportions, proportionate head, young woman, tall, slim build, oval face, black hair, asymmetrical bob, small silver hairpin, light gray high-collared outer robe, short layered shoulder cape, medium gray pleated skirt, round waist clasp, narrow hanging ribbons, long sleeves, restrained embroidered cuffs, one foot forward, hands relaxed, chinese clothes, xianxia, muted colors, low saturation, cool gray clothing, off-white fabric accents, soft diffuse lighting, subtle fabric shading, pale skin, shaded face, no eyes, visible nose, visible mouth, detailed clothing, simple background, white background

import { Character } from '../../types/character';
import { flag } from '../../util/flag';
import { createWeakpoint } from '../techniques/weapon/1/createWeakpoint';
import { hammerAnvil } from '../techniques/weapon/1/hammerAnvil';
import { igniteFurnace } from '../techniques/weapon/2/igniteFurnace';
import { spinGrinder } from '../techniques/weapon/2/spinGrinder';
import { endlessShattering } from '../techniques/weapon/3/endlessShattering';
import { fracturingHammer } from '../techniques/weapon/3/fracturingHammer';
import { forgeDancingFatecleaver } from '../techniques/weapon/4/forgeDancingFatecleaver';
import { metalShard } from '../techniques/weapon/weapon';
import { rippleFist } from '../techniques/fist/1/rippleFist';

export const immortalFangSecretary: Character = {
  ...genericWoman8,
  gender: 'female',
  name: 'Secretary',
  allegiance: 'Immortal Fang Society',
  bio: 'A secretary of the Immortal Fang Society, responsible for managing the affairs of the society.',
  condition: '0',
  definitions: [
    {
      kind: 'neutral',
      condition: '1',
      realm: 'qiCondensation',
      realmProgress: 'Late',
      stats: [
        {
          condition: '1',
          stats: {
            difficulty: 'veryhard',
            battleLength: 'long',
            qiDroplets: 3,
            stances: [
              {
                name: 'setup',
                techniques: [
                  endlessShattering,
                  igniteFurnace,
                  spinGrinder,
                  hammerAnvil,
                  forgeDancingFatecleaver,
                ],
              },
              {
                name: 'attack',
                techniques: [
                  endlessShattering,
                  rippleFist,
                  rippleFist,
                  createWeakpoint,
                  fracturingHammer,
                ],
              },
            ],
            stanceRotation: [
              {
                kind: 'single',
                stance: 'attack',
              },
            ],
            rotationOverrides: [
              {
                kind: 'single',
                condition: '1',
                stance: 'setup',
              },
            ],
            drops: [],
            spawnCondition: {
              hpMult: 1,
              buffs: [
                {
                  name: 'Trial of Nine Fangs',
                  icon: genericWoman8.portrait,
                  canStack: true,
                  tooltip: 'Immune to all damage. After 9 rounds, the trial ends.',
                  stats: {
                    dr: {
                      value: 100,
                      stat: undefined,
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'damageSelf',
                      condition: {
                        kind: 'condition',
                        condition: `${flag('Trial of Nine Fangs')} == 1`,
                      },
                      amount: {
                        value: 1,
                        stat: 'maxhp',
                      },
                      damageType: 'true',
                    },
                    {
                      kind: 'add',
                      amount: {
                        value: -1,
                        stat: undefined,
                      },
                    },
                  ],
                  stacks: 9,
                },
                {
                  ...metalShard,
                  stacks: 15,
                },
              ],
            },
          },
        },
      ],
      locations: [],
      encounters: [],
    },
  ],

};
