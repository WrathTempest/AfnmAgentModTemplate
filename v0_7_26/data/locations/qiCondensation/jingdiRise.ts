import { GameLocation } from '../../../types/location';
import { jingdiRiseName, jingdiRoostName } from '../locationNames';
import { jingdiRoost } from './jingdiRoost';

import icon from '../../../assets/locations/icon/jingdiRise.png';
import bg from '../../../assets/locations/bg/jingdiRise.png';
import {
  geziKiteCulling,
  yingKiteCulling,
} from '../../quests/qiCondensationLocations/jingdiRiseMissions';
import { geziKite } from '../../monsters/qiCondensation/geziKite';
import { yingKite } from '../../monsters/qiCondensation/yingKite';
import { alpha } from '../../../util/alphaBuff';
import { infusedFeather } from '../../items/treasure/infusedFeather';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { genericMan } from '../../characters/genericMan';
import { plainsOfZaoshu } from '../jadeForest/pc/plainsOfZaoshu';

export const jingdiRise: GameLocation = {
  name: jingdiRiseName,
  battleArena: 'nestLedge',
  description:
    'Situated in the eastern reaches of the Shanlu Foothills, Jingdi Rise stands proudly above the lesser hills surrounding it. A powerful source of qi, it attracts a more dangerous breed of beasts, and only cultivators who wish to push themselves venture up its slopes.',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'North',
  ambience: 'Field',
  size: 'small',
  position: { x: 1151, y: -1393 },
  unlocks: [
    {
      location: jingdiRoost,
      distance: 6,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'Finally, the sheer walls and windings paths of the Jingdi Rise give way to the bowl-shaped summit. The qi here is even stronger yet, pulsing out of rents in the ground and saturating the air with tingling power. Bright feathers and carefully-maintained nests peek out from between twisted trees, hinting at the denizens of this dangerous place.',
        },
        {
          kind: 'location',
          location: jingdiRoostName,
        },
      ],
    
      waypoints: [{ x: 1593, y: -1527 }],
},
    {
      location: plainsOfZaoshu,
      distance: 250,
      ignoreForZoom: true,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: 'The grassy expanses of the northern road slowly turns to scrubs, then cracked earth and dust. All signs of life fade away, leaving only rolling expanses of nothing as far as the eye can see. Journeying through this desolation will take quite some time.',
        },
        {
          kind: 'location',
          location: plainsOfZaoshu.name,
        },
      ],

      waypoints: [{ x: 3579, y: -2106 }],
    },
  ],
  missions: [
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: geziKiteCulling.name,
      condition: '1',
    },
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: yingKiteCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: geziKite,
      intro: [
        {
          kind: 'text',
          text: 'With a screech, a giant feathered figure plunges down from the sky towards you, only barely prevented from slicing you to ribbons by your lightning fast reactions. It soars back into the sky and wheels around, before diving back towards you again.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: yingKite,
      intro: [
        {
          kind: 'text',
          text: 'A great feathered figure slams into the ground beside you, before letting out an ear-piercing screech. Then, it springs forward and attacks.',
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
        key: 'jingdiRiseWindShieldEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You step off the path to follow a narrow trail in the lee of a boulder and find a small worked pad set into the slope, a wind-shield formation cut into the stone underfoot where the gatherers who work this height come to rest out of the gusts. The carving sits cold under a layer of grit, and the wind hammers across the pad straight into your face.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move on without stopping.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back onto the path and let the gusts have the pad.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Raise the shield.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch on the pad and brush grit out of the channels.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'jingdiWindShield',
                  displayName: 'Gatherer Wind-Shield',
                  layout: `   
  . . .   a9
  . . .   .
  . . V:< .
  . V .   .
  . . .   s3
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'turnLeft', count: 6 },
                      { nodeId: 'turnRight', count: 6 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a9', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the wind drop away from your shoulders as the anchor glyph catches and a still pocket of air settles over the pad. The grass at the edge of the carving stops bending. A small pouch sits tucked under a loose stone at one corner of the pad, and you lift it free as you stand.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(2500, 'qiCondensation', 'Middle'),
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Middle') * 0.35),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hand and the wind keeps tearing across the pad. You stand and step back onto the path along the slope.',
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
        key: 'jingdiRiseEggEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'Walking the gap between two cliff faces, you feel the wind go wrong. Too directed, too constant, pushed rather than flowing. You press into it and find a cleft in the rock concealed by the current. Beyond, a natural bowl opens in the cliff face, ringed by stone walls, with an old shrine at its center worn smooth by weather and long handling. Three kites are perched on its surface, and all three have turned to watch you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Withdraw for now',
              children: [
                {
                  kind: 'text',
                  text: 'You back out through the wind. It seals in behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Challenge the guardians',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(yingKite), alpha(yingKite), alpha(geziKite)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The three kites fall. You search the bowl: feathers accumulated over seasons, stacked behind the shrine, and a natural qi pool formed at the base of it where wind essence has been collecting for longer than the kites have been alive.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Middle') * 0.5),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: infusedFeather.name,
                      },
                      amount: '20',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'All three drive you back at once. You emerge through the wind barrier onto the path, battered.',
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
        key: 'jingdiRiseGeziKiteEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'A pair of Gezi Kite have locked onto you from above, and you feel the pressure of their focus before you find them against the sky. One breaks away to circle behind you. The other drops lower.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Press on quickly',
              children: [
                {
                  kind: 'text',
                  text: 'You move fast and stay close to the cliff face. The angle defeats them. They circle a few more passes, then climb away.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Turn and fight',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(geziKite), alpha(geziKite)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The first dive comes in fast. You take the wing on the pull-out. The second breaks off when the first falls. You collect the feathers before the updraft carries them over the edge.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Middle') * 0.3),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: infusedFeather.name,
                      },
                      amount: '6',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The second dive catches you off balance. You press against the cliff until they lose interest and climb away.',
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
      triggerChance: 0.01,
      cooldown: {
        min: 8,
        max: 16,
        key: 'jingdiRiseGathererRescue',
      },
      event: [
        {
          kind: 'text',
          text: 'A low whistle cuts through the wind. Three paces off the main path, a man is wedged between two boulders with his knees drawn up and his shoulders pressed hard against the rock. His hat is gone. A woven sack sits in the open ten feet ahead of him, and perched on top of it, methodically shredding the strap with its beak, is a Gezi Kite.',
        },
        {
          kind: 'speech',
          character: genericMan.name,
          text: '"You there. Cultivator. Please." He keeps his voice flat and even, not quite a whisper. "It has been sitting on my harvest for the better part of an hour. Everything I gathered this morning is in that sack. If I move, it attacks. If I wait, it eats through the strap and scatters the lot."',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Keep moving.',
              children: [
                {
                  kind: 'text',
                  text: 'You pass without slowing. Behind you, the kite resumes working at the strap.',
                },
              ],
            },
            {
              text: '"Hold still. I will draw the Gezi Kite off."',
              children: [
                {
                  kind: 'text',
                  text: 'You step onto the open slope. The kite lifts its head and fixes you with one gold-rimmed eye. For a moment it holds its ground, then a second kite drops out of the sky from above, answering the first. They spread their wings and come.',
                },
                {
                  kind: 'combat',
                  enemies: [geziKite, geziKite],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The second kite breaks first, climbing hard into the wind and not returning. The first thrashes on the slope for a moment before going still. The man emerges from between the boulders, brushes gravel from his sleeves, and lifts the sack with both hands to check the damage. The strap is chewed but holding.',
                    },
                    {
                      kind: 'speech',
                      character: genericMan.name,
                      text: '"Roots, bark, a full morning\'s work, all still here." He exhales slowly, then looks at you. "You saved me a week\'s worth of coin. These herbs do not grow lower on the slope." He reaches into the sack and counts out a stack of spirit stones without pausing to negotiate. "This is yours. Fair trade."',
                    },
                    {
                      kind: 'money',
                      amount: String(getNumericReward(200, 'qiCondensation', 'Middle')),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The pair drive you back hard. You retreat to the path, and from the corner of your eye you see the man press himself deeper between the boulders as the kites settle again.',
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
