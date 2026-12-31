import { GameLocation, LocationEnemy } from '../../../types/location';
import { refuseShowerName } from '../locationNames';

import icon from '../../../assets/locations/icon/refuseShower.png';
import bg from '../../../assets/locations/bg/refuseShower.png';
import { maddenedScavengers } from '../../monsters/qiCondensation/maddenedScavenger';
import { ziLiangRefuseCleared } from '../../characters/ziLiang/ziLiangFlags';
import { refuseShowerHiddenBase } from './refuseShowerHiddenBase';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { ancientFlaringPillMap } from '../../items/pills/combatPills/flaringPill';
import { discardedRemnant } from '../../items/material/discardedRemnant';
import { regenPillPlusMap } from '../../items/pills/combatPills/regenPill';
import { ironskinPillMap } from '../../items/pills/combatPills/ironskinPill';

export const refuseShower: GameLocation = {
  name: refuseShowerName,
  battleArena: 'serviceAlley',
  description:
    'Situated in the shadow of the Shen Tian Court in the sky, this place is where the detritus from that resplendent city falls to the earth. Discarded cultivation resources, broken artefacts, corrupt pills. All refuse useless to those of a higher realm but unbelievable treasures to those below. The broken and chaotic qi from such an eclectic collection draws innumerable unsavoury folk, so scavenging is a dangerous affair.',
  realm: 'qiCondensation',
  realmProgress: 'Late',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'Shenhenda',
  ambience: 'Wind',
  size: 'small',
  position: { x: 272, y: -2572 },
  unlocks: [
    {
      location: refuseShowerHiddenBase,
      condition: ziLiangRefuseCleared,
      distance: 0,
    },
  ],
  enemies: [
    ...maddenedScavengers.map(
      (e): LocationEnemy => ({
        rarity: 'mundane',
        condition: '1',
        enemy: e,
        intro: [
          {
            kind: 'text',
            text: 'The clatter of falling refuse snaps your attention to the side of the path, and to the emergence of a twisted figure from the remains. Once, it was likely a cultivator, but now it is changed, corrupted, lost to the unstable powers of the discarded remnants that litter this place. All that is left is fury and hate, and all that is directed towards you.',
          },
        ],
      }),
    ),
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'refuseShowerCacheEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'A large section of refuse comes down all at once, hitting the ground ahead of you hard enough to scatter fragments across the path. When the dust settles, a cache is visible in the wreckage. Intact materials, discarded from above, concentrated by the impact. Three maddened scavengers have already found it. Two more closing from different angles.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave them to fight',
              children: [
                {
                  kind: 'text',
                  text: 'You move on before they decide you are easier than each other.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Claim the cache',
              children: [
                {
                  kind: 'combat',
                  enemies: maddenedScavengers,
                  victory: [
                    {
                      kind: 'text',
                      text: 'The scavengers go down. You sift through what they were fighting over. Discarded pills reduced in potency by the fall but still functional, materials, condensed refuse qi packed tight by the impact.',
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: ancientFlaringPillMap.pillarCreation.name,
                          },
                          amount: '2',
                        },
                        {
                          item: {
                            name: regenPillPlusMap.pillarCreation.name,
                          },
                          amount: '2',
                        },
                        {
                          item: {
                            name: ironskinPillMap.pillarCreation.name,
                          },
                          amount: '2',
                        },
                        {
                          item: {
                            name: discardedRemnant.name,
                          },
                          amount: '5',
                        },
                      ],
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Their corrupted qi is erratic and hard to read. They overrun you. You retreat, leaving the cache where it fell.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'refuseShowerPerimeterEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You notice the scavengers ahead are not reacting to fresh fall. They have formed a loose perimeter around something already on the ground, all of them facing outward, guarding whatever they found at the center.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Avoid them',
              children: [
                {
                  kind: 'text',
                  text: 'You move around the perimeter at a distance. They hold their positions without reacting.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Break through',
              children: [
                {
                  kind: 'combat',
                  enemies: maddenedScavengers,
                  victory: [
                    {
                      kind: 'text',
                      text: 'The perimeter collapses. At the center: a sealed cultivation container, intact, its carry formation still active. Whoever dropped it was moving fast. Their loss.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Late') * 0.3),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1200, 'qiCondensation', 'Late'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Their corrupted qi hits in patterns you cannot track. You break off before they overrun you.',
                    },
                    {
                      kind: 'exit',
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
