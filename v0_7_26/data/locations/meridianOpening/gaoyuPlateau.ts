import { GameLocation } from '../../../types/location';

import icon from '../../../assets/locations/icon/qaoyuPlateau.png';
import bg from '../../../assets/locations/bg/qaoyuPlateau.png';
import { feathzui } from '../../monsters/meridianOpening/feathzui';
import { houlu } from '../../monsters/meridianOpening/houlu';
import { theAscent } from './theAscent';
import { gaoyuPlateauName, theAscentName } from '../locationNames';
import {
  feathzuiCulling,
  houluCulling,
} from '../../quests/meridianOpeningLocations/gaoyuPlateauMissions';
import { alpha } from '../../../util/alphaBuff';
import { feathzuiBeak } from '../../items/treasure/feathzuiBeak';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { gaoyuPrismaticCometEncounter } from '../../events/fallenStar/gaoyuPrismaticCometEncounter';

export const gaoyuPlateau: GameLocation = {
  name: gaoyuPlateauName,
  battleArena: 'mountainPass',
  description:
    'A great raised plateau brimming with qi. The sheer cliff face stops most of the beasts above from exploring the weaker areas below, which is one of the only reasons that mundane people can live so close.',
  realm: 'meridianOpening',
  realmProgress: 'Early',
  image: bg,
  screenEffect: 'sun',
  music: 'Ascending',
  ambience: 'Wind',
  icon: icon,
  size: 'normal',
  position: { x: 2999, y: -387 },
  unlocks: [
    {
      distance: 4,
      location: theAscent,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'A great peak rises from the lofty heights of the Gaoyu Plateau, climbing up through the clouds and out of sight.',
        },
        {
          kind: 'unlockLocation',
          location: theAscentName,
        },
      ],
    },
  ],
  missions: [
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: feathzuiCulling.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: houluCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: feathzui,
      intro: [
        {
          kind: 'text',
          text: 'An ear-piercing shriek greets you as a massive feathered body rises above a ridge to your side. Before you can respond, it slams down beside you, shrieking out once more and charging.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: houlu,
      intro: [
        {
          kind: 'text',
          text: "The crackling roar of bellows in a forge fills the air as a burning figure strides around the corner ahead of you. The Houlu's blazing eyes lock on yours, and it paws the ground, embers dancing along the rock. For a moment, all is still. Then, you twitch, and it charges.",
        },
      ],
    },
  ],
  events: [
    gaoyuPrismaticCometEncounter,
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'gaoyuPlateauScholarRelayEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You round a shoulder of the plateau and find a wall of stone worked smooth, cut with a formation whose grooves branch up the polished face toward a glyph in the upper corner. Beside the source at the base, a scholar's mark is set into the stone, the kind cultivators leave on waystation relays strung along the climb up the plateau. Qi still pulses through the lowest channels, but the flow climbs a hand's breadth and dies at a fist-sized chip out of the middle of the carving where the cliff has broken away. The next relay up the path will be dark.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move on.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back from the wall. The wind drags grit across the empty channels.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Route the line around the gap.',
              children: [
                {
                  kind: 'text',
                  text: 'You set your back against the cliff and study what is left of the carving.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'gaoyuScholar',
                  displayName: "Scholar's Relay",
                  layout: `
                    .  .  a5
                    .  #  .
                    .  .  .
                    . s3  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'splitTwo', count: 1 },
                      { nodeId: 'addOne', count: 3 },
                      { nodeId: 'turnRight', count: 5 },
                      { nodeId: 'turnLeft', count: 5 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a5', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: "You feel the formation come alive under your hands, the corner glyph warming and settling into a steady glow as the relay catches its charge again. Further up the climb, somewhere out of sight above the cliff, a faint answering pulse runs through the rock. You stay a long while reading the scholar's work, learning the shape of it as the qi flows through.",
                    },
                    {
                      kind: 'craftSkill',
                      amount: '10',
                      realm: 'meridianOpening',
                      realmProgress: 'Late',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The sigil stays dark. You step back from the cliff and let the wind take the grit you stirred.',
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
        key: 'gaoyuPlateauFeathzuiHouluEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You hear it before you see it. Impact and counter-impact, the crack of qi-charged bodies clashing. Cresting a rise, you find a Feathzui and a Houlu mid-combat, neither giving ground. They are so intent on each other that they have not noticed you. You are also standing directly between them and the qi spring they are fighting over.',
        },
        {
          kind: 'text',
          text: 'Retreat is possible. Getting out without one of them noticing is less certain.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Retreat and let them fight',
              children: [
                {
                  kind: 'text',
                  text: 'You ease back the way you came. Neither beast looks up.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'End their conflict',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(feathzui), alpha(houlu)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The Feathzui drops first. The Houlu staggers back and then collapses. The would-be-claimers defeated, the qi spring and the charged stones around it are yours.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Early') * 0.5),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'meridianOpening', 'Early'),
                    },
                    {
                      kind: 'text',
                      text: 'Pockets full, you make your way back to the path and continue on.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'One of them notices you while you are mid-fight with the other. After that it is two against one. You break off and run.',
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
        key: 'gaoyuPlateauFeathzuiEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You notice a pair of Feathzui holding position in the updraft above the path ahead, turning in slow deliberate circles over the same point. You. They have been tracking you since long before you looked up to spot them.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Find a covered route',
              children: [
                {
                  kind: 'text',
                  text: 'You move toward the cliff wall where the rock overhead limits their angle. They hold position above but do not follow you into the overhang.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Draw them down',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(feathzui), alpha(feathzui)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'You bait the dive and take the first one in the air. The second drops when it sees the first fall. Quick work.You collect the beaks before the wind takes those too.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Early') * 0.35),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: feathzuiBeak.name,
                      },
                      amount: '2',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Two in the air from above is harder than one. The second hits while you are recovering from the first. You pull back under the overhang.',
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
