import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/heianForest.png';
import forestIcon from '../../../assets/locations/icon/heianForest.png';
import { leachong } from '../../monsters/bodyForging/leachong';
import { wenziao } from '../../monsters/bodyForging/wenziao';
import {
  leachongCulling,
  wenziaoCulling,
} from '../../quests/bodyForgingLocations/heianForestMissions';
import { deepHeianForest } from './deepHeianForest';
import { heianForestName } from '../locationNames';
import { alpha } from '../../../util/alphaBuff';
import { leachongLeaf } from '../../items/treasure/leachongLeaf';
import { wenziaoProboscis } from '../../items/treasure/wenziaoProboscis';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserYuheHerb } from '../../items/material/yuheHerb';
import { silverMothNest } from './silverMothNest';
import { suLianhuaStory } from '../../characters/roamingSeniors/roamingSeniorFlags';

export const heianForest: GameLocation = {
  name: heianForestName,
  battleArena: 'woodland',
  description:
    'A large forest, whose depths are said to contain all manner of unrecovered natural treasures. The qi density increases the deeper one ventures into its murky confines, and the threat from the spirit beasts dwelling within increases with it.',
  realm: 'bodyForging',
  realmProgress: 'Early',
  image: bg,
  icon: forestIcon,
  screenEffect: 'rain',
  music: 'Forest',
  ambience: 'ForestRain',
  size: 'normal',
  position: { x: 925, y: 709 },
  unlocks: [
    {
      location: silverMothNest,
      condition: `${suLianhuaStory} >= 1`,
      distance: 1,
    
      waypoints: [{ x: 670, y: 967 }],
},
    {
      location: deepHeianForest,
      exploration: 1,
      distance: 2,
      event: [
        {
          kind: 'text',
          text: 'As you explore the forest, you slowly map out the areas within which the qi is denser.',
        },
        {
          kind: 'unlockLocation',
          location: deepHeianForest.name,
        },
      ],
    },
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: leachongCulling.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: wenziaoCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: leachong,
      intro: [
        {
          kind: 'text',
          text: 'As you are walking through the Heian forest, a movement in the corner of your eye stops you in your tracks. The leaves to one side of the path seem somehow wrong. As you stare at the odd patch, slowly something resolves itself out of the undergrowth. An insectoid spirit beast, its eyes fixed right on you. Then, it springs forward and attacks.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: wenziao,
      intro: [
        {
          kind: 'text',
          text: 'A loud buzzing splits the air as you wander through Heian forest. Then, the tearing of branches heralds the arrival of the culprit. From the canopy above flies a huge insect, with a long and viciously sharp proboscis jutting from its face, straight down towards you.',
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
        key: 'heianForestFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'Rain drips through the canopy onto something hard and flat in the leaf litter, the sound wrong. You dig the layer back and find the lid of a stone box, no larger than a travel pack, locked tight by a formation carved into the surface. A central spring feeds two branching channels out to seal points on either side. Deliberate work by someone.',
        },
        {
          kind: 'text',
          text: 'Looking closer, you notice how moss and dirt have built up around the channels. Evidently, whoever put this here has long since forgotten about it. Fair game for you if you can figure out how to open it.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the box buried.',
              children: [
                {
                  kind: 'text',
                  text: 'You cover it again with leaves and move on through the rain.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Work the lock.',
              children: [
                {
                  kind: 'text',
                  text: 'You wipe the lid clean and study the lock.',
                },
                // Layout: two s3 sources at the bottom corners. The player
                // places turnRight at (0,1) and turnLeft at (2,1) to redirect
                // each source's north-going beam into mergeOpposite (M) at
                // (1,1). M sums its left + right inputs and pushes the total
                // north to a9 at (1,0). Each source can be boosted in the
                // empty cell directly above it ((0,2) for left, (2,2) for
                // right) before it hits the turn.
                //
                // M output (multiply mode, top:1) = leftInput + rightInput.
                // Threshold for a9 = 9.
                // Each branch raw = 3; bare sum = 6 (fails).
                //
                // Two distinct valid strategies:
                //   1. Single strong amplifier: V on one side, bare on the other.
                //      3*2 + 3 = 6 + 3 = 9 >= 9 ✓
                //   2. Split the boost budget: P on one side, D on the other.
                //      (3+2) + (3+1) = 5 + 4 = 9 >= 9 ✓
                //
                // Other valid solutions exist (V+D, V+P, etc.). Any single
                // additive boost (D or P alone) fails (7 or 8).
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'heianCache',
                  displayName: 'Forest Cache Seal',
                  layout: `
                    .  a9 .
                    .  M  .
                    .  .  .
                    s3 .  s3
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'turnRight', count: 1 },
                      { nodeId: 'turnLeft', count: 1 },
                      { nodeId: 'multiplyForward', count: 1 },
                      { nodeId: 'addTwo', count: 1 },
                      { nodeId: 'addOne', count: 1 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a9', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'Both seals release at once. Inside, wrapped in oiled cloth that the damp has not yet ruined, sits a small bundle of spirit stones and two pouches of dried herbs: spirit grass and yuhe, both kept fresh by the sealing array. Whoever hid this never came back for it.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1200, 'bodyForging', 'Middle'),
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: { name: lesserSpiritGrass.name },
                          amount: '8',
                        },
                        {
                          item: { name: lesserYuheHerb.name },
                          amount: '4',
                        },
                      ],
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'One seal holds. You leave it covered for the rain to find again.',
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
        key: 'heianForestTreeEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You push through the last wall of undergrowth and stop. A clearing opens up, nearly circular, a tree at its center whose leaves catch the light differently than they should.',
        },
        {
          kind: 'text',
          text: 'As you step forward, two shapes break from the foliage. A leachong and a wenziao, both moving to intercept you. But swollen, powerful specimens of their species. They are hunters, and you have entered their domain.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the glade',
              children: [
                {
                  kind: 'text',
                  text: 'You back out past the markers and let the undergrowth close behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Claim the tree',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(leachong), alpha(wenziao)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts go down. The leaves come away easily, each one releasing a pulse of qi as it comes free. Qi you are more than eager to absorb.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Early') * 0.4),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: leachongLeaf.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: wenziaoProboscis.name,
                      },
                      amount: '2',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'They drive you back to the treeline. You watch from outside the markers as they return to their positions.',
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
        key: 'heianForestInsectEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You notice the rain intensifying between two large trees ahead, fed by something other than weather. A wenziao holds position there, slow tight loops, returning to the same point each pass. A leachong clings to one of the trunks, watching it. Neither has noticed you yet.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Avoid the area',
              children: [
                {
                  kind: 'text',
                  text: 'You move around them through the undergrowth. The wenziao continues its slow circle without looking up.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Attack',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(wenziao), alpha(leachong)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Both go down. The point they were circling is a qi-dense hollow where rainwater pooled long enough to become saturated. You collect from the beasts and draw what you can from the hollow before the rain dilutes it.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Early') * 0.35),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: wenziaoProboscis.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: leachongLeaf.name,
                      },
                      amount: '2',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The wenziao catches you mid-combat with the leachong and your footing in the wet undergrowth fails you. You disengage before it gets worse.',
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
