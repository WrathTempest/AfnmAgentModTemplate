import { GameLocation } from '../../../types/location';
import { bifangCraneCorpseName, boilingDepthsName } from '../locationNames';

import icon from '../../../assets/locations/icon/boilingDepths.png';
import bg from '../../../assets/locations/bg/boilingDepths.png';

import { bifangCraneCorpse } from './bifangCraneCorpse';
import {
  kongyuCulling,
  yaoyuCulling,
} from '../../quests/meridianOpeningLocations/boilingDepthsMissions';
import { yaoyu } from '../../monsters/meridianOpening/yaoyu';
import { kongyu } from '../../monsters/meridianOpening/kongyu';
import { bifangCraneCorpseUnlocked } from '../../quests/questFlags';
import { alpha } from '../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
export const boilingDepths: GameLocation = {
  name: boilingDepthsName,
  battleArena: 'sulfurFlat',
  description:
    'The boiling depths of the Feiteng Lake are filled with aquatic horrors, creatures made tough and deadly by the harsh environs within which they live. A shimmering light infuses the water, emanating from a great blazing thing deep below.',
  realm: 'meridianOpening',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  size: 'normal',
  screenEffect: 'bubbles',
  music: 'Lake',
  ambience: 'BoilingLake',
  position: { x: 1763, y: 2105 },
  unlocks: [
    {
      distance: 2,
      location: bifangCraneCorpse,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'Diving towards the source of the heat and light brings you eventually to a cavernous rent in the lakebed, a rent filled with a colossal corpse of a heavenly crane shrouded in unquenchable flames.',
        },
        {
          kind: 'flag',
          flag: bifangCraneCorpseUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: bifangCraneCorpseName,
        },
      ],
    },
  ],
  missions: [
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: yaoyuCulling.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: kongyuCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: yaoyu,
      intro: [
        {
          kind: 'text',
          text: 'A bulky shape bursts through the ever-present mass of bubbles that fills the waters of the lake. Great teeth line its gaping maw, lidless eyes fixed on you and filled with hunger.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: kongyu,
      intro: [
        {
          kind: 'text',
          text: 'With a strange jerky motion a great shelled creature floats down towards you, the hundred feelers lining its undercarriage waving in undulating patterns, almost seeming to stretch out towards you. You try to swim to one side, but the creature follows you, unwaveringly closing the distance until it is right on top of you.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'boilingDepthsAnchorFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You kick down through a shimmering column of warmer water and find a regulator slab pressed into the lakebed, a formation cut deep into its surface to bleed the surge of qi rising from a fissure beneath it sideways into the surrounding rock. The source pulses at the centre of the slab, but the side-vents along the slab's edges sit cold, and a slow shimmer of heat is leaking straight up past you instead of running through the formation.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Push past it to deeper water.',
              children: [
                {
                  kind: 'text',
                  text: 'You drift past the slab and continue down the slope of the lakebed.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Restore the regulator.',
              children: [
                {
                  kind: 'text',
                  text: 'You brace yourself against the slab and read what is left of the carving.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'boilingRegulator',
                  displayName: 'Pressure Regulator',
                  layout: `
  o2:< . #  . o2:>
  o2:< . .  . o2:>
  .    . .  . .
  .    . s5 . .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'forkLeft', count: 3 },
                      { nodeId: 'forkRight', count: 3 },
                      { nodeId: 'splitTwo', count: 3 },
                      { nodeId: 'turnRight', count: 6 },
                      { nodeId: 'turnLeft', count: 6 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o2', minActivated: 4 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the heat against your face drop away as the side-vents catch in sequence and the slab pulls the rising column of qi sideways into the rock. The water around you cools enough that the bubbles thin out, and you feel the released qi wash over you as the formation settles into its rhythm.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Middle') * 0.4),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(2500, 'meridianOpening', 'Middle'),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The side-vents stay cold and the heat keeps leaking past you in a steady column. You push off the lakebed to find clearer water.',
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
        key: 'boilingDepthsVentEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You feel the water temperature climb without warning. A vent has opened somewhere below, releasing a surge of concentrated heat. The bubbles become a wall of white. Through it, shapes converge on the source, an Yaoyu and two Kongyu, all moving toward the vent. They reach it before you do.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Swim away from the vent',
              children: [
                {
                  kind: 'text',
                  text: 'You retreat to cooler waters and let the beasts have it.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Seize the vent',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(yaoyu), alpha(kongyu), alpha(kongyu)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts go dark in the water. You descend to the vent before it closes. The heat-crystalline deposits surrounding it are brittle and come away easily. You work quickly before the vent seals.',
                    },
                    {
                      kind: 'qi',
                      amount:
                        '' + Math.floor(getBreakthroughQi('meridianOpening', 'Middle') * 0.55),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'meridianOpening', 'Middle'),
                    },
                    {
                      kind: 'text',
                      text: 'Your reward claimed, you swim away before the vent can seal once more.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'You take a hit from the Yaoyu that sends you tumbling in the current. By the time you recover, the vent has sealed and the beasts are regrouping. You swim for the surface.',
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
