import { GameLocation } from '../../../types/location';

import background from '../../../assets/locations/bg/crossroads.png';
import icon from '../../../assets/locations/icon/crossroads.png';
import { gorashi } from '../../monsters/bodyForging/gorashi';
import { ratascar } from '../../monsters/bodyForging/ratascar';
import {
  gorashiCulling,
  ratascarCulling,
} from '../../quests/bodyForgingLocations/crossroadsMissions';
import { heianForest } from './heianForest';
import { crossroadsName } from '../locationNames';
import { shouPlains } from './shouPlains';
import { xiDianOutpost } from './xidianOutpost';
import { xidianOutpostDestroyedFlag } from '../../quests/fallenStarDevastation/questFlags';
import { xidianOutpostRuins } from './xidianOutpostRuins';
import { alpha } from '../../../util/alphaBuff';
import { gorashiSpine } from '../../items/treasure/gorashiSpine';
import { ratascarTail } from '../../items/treasure/ratascarTail';
import { getNumericReward } from '../../../util/getNumericReward';
import { traderI } from '../../characters/traders/traderI';
import { crossroadsShardRavine } from './crossroadsShardRavine';
import { soulShardsUnlocked } from '../../quests/questFlags';

export const crossroads: GameLocation = {
  name: crossroadsName,
  battleArena: 'roadsideDust',
  description:
    'The nexus of a number of roads, just beyond the outer reaches of the Nine Mountain Sect. A great number of lesser spirit beasts roam the area, making it a dangerous route for travellers.',
  realm: 'bodyForging',
  realmProgress: 'Early',
  image: background,
  icon: icon,
  size: 'small',
  screenEffect: 'driftingLeaves',
  music: 'Settingoff',
  ambience: 'WoodlandPath',
  position: { x: 927, y: 38 },
  unlocks: [
    {
      location: xiDianOutpost,
      exploration: 1,
      distance: 2,
      condition: `${xidianOutpostDestroyedFlag} == 0`,
      event: [
        {
          kind: 'text',
          text: 'As you explore the crossroads, you spot a large structure in the distance. Approaching it, you find it to be a thriving outpost, surrounded by strong walls and filled with all manner of traders and stalls.',
        },
        {
          kind: 'unlockLocation',
          location: xiDianOutpost.name,
        },
      ],

      waypoints: [{ x: 1058, y: 11 }],
    },
    {
      location: xidianOutpostRuins,
      distance: 2,
      condition: `${xidianOutpostDestroyedFlag} == 1`,

      waypoints: [{ x: 1059, y: 9 }],
    },
    {
      location: shouPlains,
      exploration: 2,
      distance: 5,
      event: [
        {
          kind: 'text',
          text: 'The southeastern edge of the crossroads eventually gives way to rolling hills that stretch on into the distance.',
        },
        {
          kind: 'unlockLocation',
          location: shouPlains.name,
        },
      ],

      waypoints: [{ x: 1157, y: 204 }],
    },
    {
      location: heianForest,
      exploration: 3,
      distance: 6,
      event: [
        {
          kind: 'text',
          text: 'A great forest stretches out towards the south of the crossroads, its depths pulsing with intense qi that entices you to step within.',
        },
        {
          kind: 'unlockLocation',
          location: heianForest.name,
        },
      ],

      waypoints: [
        { x: 1115, y: 471 },
        { x: 1205, y: 598 },
      ],
    },
    {
      location: crossroadsShardRavine,
      distance: 1,
      condition: soulShardsUnlocked,
    },
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: ratascarCulling.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: gorashiCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: ratascar,
      intro: [
        {
          kind: 'text',
          text: "The signs of Ratascar are everywhere in the crossroads. Torn earth, discarded fur, bloody streaks. It doesn't take you long to track one down.",
        },
      ],
    },
    {
      rarity: 'qitouched',
      condition: '1',
      enemy: gorashi,
      intro: [
        {
          kind: 'text',
          text: "As you explore the crossroads, the deep grunting of a Gorashi sounds from over a nearby hill. It is sniffing the ground, evidently following a trail, an act that would prove unpleasant for whoever it is tracking. You'd best slay it before it can do any more harm.",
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
        key: 'crossroadsFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'A waist-high stone leans into the verge a short way off the road, half-swallowed by long grass. A formation has been carved across its face, the grooves dim and broken at the joints. A ward, by the look of it. Set here to keep the beasts off the road, its work long since lapsed.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave it. Someone else can fix it.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back onto the road. The grass closes over the stone behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Try to restore it.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch in front of the stone and brush the moss out of the grooves.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'crossroadsWard',
                  displayName: 'Roadside Ward',
                  layout: `
                    a7
                    .
                    .
                    .
                    s1
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'multiplyForward', count: 2 },
                      { nodeId: 'addTwo', count: 2 },
                      { nodeId: 'addOne', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a7', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'Light fills the channels in a single clean pulse. The stone warms under your hand. A wave of pressure rolls out from the ward and the long grass around the alcove flattens away from it. At the base of the stone, a scatter of natural spirit stones lies in the cleared dirt, formed where the qi has been pooling unspent.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'bodyForging', 'Late'),
                    },
                    {
                      kind: 'text',
                      text: 'You collect them and return to the road.',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The channels stay dark. You step back, brush the grass back over the stone, and return to the road.',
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
        key: 'crossroadsCaravanEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You hear it before you crest the hill. Shouts, the crack of wood, a man's voice cutting short. On the other side, a small merchant caravan has been pushed against a low ridge by two Gorashi and a loose pack of Ratascar. One guard is already down. The others are covering ground they cannot hold.",
        },
        {
          kind: 'text',
          text: 'One of them catches sight of you mid-swing and shouts something you lose in the noise. His face says enough.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'This is not your concern',
              children: [
                {
                  kind: 'text',
                  text: 'You pull back over the ridge before anyone can make a decision about you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Aid the caravan',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(gorashi), alpha(gorashi), alpha(ratascar), alpha(ratascar)],
                  victory: [
                    {
                      kind: 'text',
                      text: "The last of the beasts fall. One of the guards sits down hard on the road, legs giving out now that the battle is won. The others don't move yet, frozen in relief and horror at the fate they just barely escaped.",
                    },
                    {
                      kind: 'speech',
                      character: traderI.name,
                      text: 'An old man approaches you, dressed in silks. The leader of the caravan, most likely. "Take it. You earned it." He says, holding out a pouch.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'bodyForging', 'Early'),
                    },
                    {
                      kind: 'text',
                      text: 'He looks at the fallen beasts, sighs deeply, and then goes back to checking the wagons.',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: gorashiSpine.name,
                      },
                      amount: '5',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: ratascarTail.name,
                      },
                      amount: '5',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The pack is too much with the caravan already engaged. You pull back, bloodied. Behind you, the sounds from the road go on for a while before they stop.',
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
