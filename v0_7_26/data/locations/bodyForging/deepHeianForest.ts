import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/deepHeianForest.png';
import bg from '../../../assets/locations/bg/deepHeianForest.png';
import { lierentis } from '../../monsters/bodyForging/lierentis';
import { feicuiman } from '../../monsters/bodyForging/feicuiman';
import { spiritWell } from './spiritWell';
import { deepHeianForestName } from '../locationNames';
import { alpha, alphaPlus } from '../../../util/alphaBuff';
import { feicuimanEgg } from '../../items/treasure/feicuimanEgg';
import { getBreakthroughQi } from '../../../util/getMaxQi';

export const deepHeianForest: GameLocation = {
  name: deepHeianForestName,
  battleArena: 'rootClearing',
  description:
    'A deeper part of the Heian forest, where the qi is even denser and the spirit beasts even fiercer. The choking canopy above cuts off the sunlight, and a thick qi-heavy mist lingers within, making it easy to get lost within its depths.',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'Forest',
  ambience: 'Forest',
  size: 'small',
  position: { x: 888, y: 989 },
  unlocks: [
    {
      location: spiritWell,
      exploration: 1,
      distance: 1,
      event: [
        {
          kind: 'text',
          text: 'The mists of the forest grow thicker and veritably ooze with qi as you wind deeper into its depths. Pools of qi infused water turn the ground even more treacherous, and the air fills with the sickly sweet smell of decay.',
        },
        {
          kind: 'text',
          text: 'Then the dense trees open up to reveal a majestic sight. A glowing expanse of springs, each one spilling qi out into the air in scintillating waves. You have found the heart of the forest.',
        },
        {
          kind: 'unlockLocation',
          location: spiritWell.name,
        },
      ],
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: lierentis,
      intro: [
        {
          kind: 'text',
          text: 'A deep, chittering rumble sounds through the mist of the forest, freezing you in your tracks. From around a tree ahead of you strides a hulking figure, its head swinging side to side, the antenna on its crown flicking around to point at you. Instantly, two huge eyes lock onto your form and the spirit beast explodes into a chittering charge.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: feicuiman,
      intro: [
        {
          kind: 'text',
          text: 'Walking through the dense mists of the forest, suddenly you find yourself enraptured by a series of shimmering orange and green orbs. Your sense of the world around you fades as you are drawn deeper and deeper. Then, just as suddenly, you break yourself free of the technique, finding yourself face to face with a spirit beast.',
        },
      ],
    },
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 2,
        max: 4,
        key: 'deepHeianForestEgg',
      },
      event: [
        {
          kind: 'text',
          text: 'Your qi sense catches something before you see it. The mist ahead moves against the wind, thickening with a faint iridescence. A concentration point, energy flowing inward. Moving toward it, you find a ring of old growth trees bent toward a common center, their canopy interlocked, their roots raised and folded into a natural wall.',
        },
        {
          kind: 'text',
          text: 'A nest sits within. Woven branches and shed feathers, built at a scale larger than anything you have seen before. Luminous eggs rest at the center, pulsing slow. The twisted insectoid form of the mother materializes from the mist the moment you reach the root wall.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the nest undisturbed',
              children: [
                {
                  kind: 'text',
                  text: 'You back away. The mother watches until you are out of sight, then fades back into the mist.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Challenge the insect',
              children: [
                {
                  kind: 'combat',
                  enemies: [alphaPlus(feicuiman)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The insect dissolves. You collect the eggs from the nest. They hum in your hands, dense with accumulated energy, and shimmering with the colours of the forest itself. A valuable item to any discerning collector.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.6),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: feicuimanEgg.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'text',
                      text: 'Storing them away carefully, you turn away and slip back into the forest.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The insect pushes you back through the root wall and holds there. You retreat into the mist.',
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
        key: 'deepHeianForestLierentisEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You spot movement through a gap in the mist where there should be stillness. A Lierentis is crouched low behind a root, antenna pointed your way, and it has not moved since you found it. That warning is all you need.',
        },
        {
          kind: 'text',
          text: 'Spinning, you see a Feicuiman drift into view, its lure-glow dimmed to almost nothing. It was already in position before you reached the Lierentis, and even a moment more inattention would have found you pincered between the hungry beasts. You have just a moment to decide how to react.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Flee the ambush',
              children: [
                {
                  kind: 'text',
                  text: 'With a burst of speed you charge into the mist. It closes in behind you, hiding the ambushers and dangers alike.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Attack the Lierentis first',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(lierentis), alpha(feicuiman)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'You take them together before they can coordinate. The Lierentis goes down fast. The Feicuiman holds longer before it breaks. The trap dismantled, you collect from both.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.4),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The coordination holds. They take turns keeping you occupied and you cannot land anything decisive. Barely escaping with your life, you retreat into the mist.',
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
