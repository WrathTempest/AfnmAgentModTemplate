import { GameLocation } from '../../../types/location';
import { sinnersPitName, tombOfLuBuLinName, valleyOfHungrySoulsName } from '../locationNames';
import { sinnersPit } from './sinnersPit';
import { tombOfLuBuLin } from './tombOfLuBuLin';

import icon from '../../../assets/locations/icon/valleyOfHungrySouls.png';
import bg from '../../../assets/locations/bg/valleyOfHungrySouls.png';
import { degui } from '../../monsters/qiCondensation/degui';
import { soulHoarder } from '../../monsters/qiCondensation/soulHoarder';
import {
  deguiCulling,
  soulHoarderCulling,
} from '../../quests/qiCondensationLocations/valleyOfHungrySoulsMissions';
import { alphaPlus } from '../../../util/alphaBuff';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
export const valleyOfHungrySouls: GameLocation = {
  name: valleyOfHungrySoulsName,
  battleArena: 'shadowRavine',
  description:
    'Countless tombs dot the cliffs walling this valley, containing generations upon generations of great cultivators from a myriad of noble families, both current and long-lost. The necrotic qi oozing from such a concentration of death infuses the valley, giving rise to hungry ghosts that threaten the travellers within. Still, tradition brings ever more bodies to its walls, feeding the unquiet ghosts ever more.',
  realm: 'qiCondensation',
  realmProgress: 'Middle',
  image: bg,
  icon: icon,
  screenEffect: 'mist',
  music: 'Valley',
  ambience: 'Wind',
  size: 'normal',
  position: { x: -1099, y: -1629 },
  unlocks: [
    {
      location: tombOfLuBuLin,
      distance: 4,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'As you explore the valley you stumble across a set of lanterns, ensconced in ornate statues depicting all manner of beasts. They form a line that stretches on into the mists. Then, at the end of the trail, you come across a great tomb.',
        },
        {
          kind: 'unlockLocation',
          location: tombOfLuBuLinName,
        },
      ],
    },
    {
      location: sinnersPit,
      distance: 5,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: 'The deeper you go into the valley, the more sinister the surroundings become. Gone are the carefully-tended tombs and great depictions of the cultivators life of the entrance. Here the graves are unmarked, untended. The remains of the unwanted and the forgotten. Then, at its darkest point, you stumble across a great pit.',
        },
        {
          kind: 'unlockLocation',
          location: sinnersPitName,
        },
      ],
    
      waypoints: [{ x: -1233, y: -1539 }],
},
  ],
  missions: [
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: deguiCulling.name,
      condition: '1',
    },
    {
      realm: 'qiCondensation',
      rarity: 'empowered',
      quest: soulHoarderCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: degui,
      intro: [
        {
          kind: 'text',
          text: 'A mournful howl drifts through the mists that fill the valley, before a strange mass of qi floats into view. Fluttering, fabric-like wings of soul-stuff made form shroud it, reaching towards you with a hunger that fills you with dread. Instinctively, you know that allowing this thing to touch you would be dangerous.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: soulHoarder,
      intro: [
        {
          kind: 'text',
          text: 'A strange glow lights the gloom of the valley, emanating from a floating soul-thing surrounded by orbiting masses. To its side lies the body of an animal, seemingly unharmed but missing something... vital. As you watch, the thing turn towards you, an awareness focusing deep within you, and begins to race in your direction.',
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
        key: 'valleyOfHungrySoulsLanternFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You come to the mouth of one of the smaller tombs and find a lantern formation cut into the cliff face above it, a binding ward that the noble families maintained to keep the necrotic qi of their interred bound within the niches in the cliff. The carving sits dark and a cold pull comes off the open mouths of the niches above it, drawing the mist toward the rock.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move on through the mist.',
              children: [
                {
                  kind: 'text',
                  text: 'You skirt the cliff face and keep walking. The cold pull thins as the tomb falls behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Restore the binding.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch at the cliff and brush grave dust out of the carving.',
                },
                // Vague concept: one central source feeds a pre-placed
                // splitTwo, sending a branch up the cliff to each of two
                // lantern niches above. Asymmetric thresholds so the
                // deeper niche needs more boost than the closer one.
                // Multiply-only pool. Numbers below are placeholders
                // for the user to tune.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'valleyLantern',
                  displayName: 'Lantern Binding',
                  layout: `
  . . .  . .
  . # .  # .
  . . a7 . .
  . # .  # .
  . . .  . .
  . . s5 . .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'splitTwo', count: 2 },
                      { nodeId: 'forkLeft', count: 2 },
                      { nodeId: 'forkRight', count: 2 },
                      { nodeId: 'mergeOpposite', count: 2 },
                      { nodeId: 'turnRight', count: 3 },
                      { nodeId: 'turnLeft', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a7', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the cold pull thin and die under your hands as the carving wakes and pale light fills the two niches above the tomb mouth. The mist around the cliff face settles back to its slow drift. As the binding settles, three small motes of crystallised soul qi the carving has held in suspension drift loose into your palm, and the shape of the binding stays in your head as you stand.',
                    },
                    {
                      kind: 'craftSkill',
                      amount: '9',
                      realm: 'qiCondensation',
                      realmProgress: 'Middle',
                    },
                    {
                      kind: 'addItem',
                      item: { name: congealedSoulQi.name },
                      amount: '3',
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hands and the cold pull rises again off the niches above. You step back from the cliff and walk on through the mist.',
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
        key: 'valleyOfHungrySoulsEvent',
      },
      event: [
        {
          kind: 'text',
          text: "In one of the valley's oldest sections, the cliff face has shed a slab, cracking the tomb sealed behind it. The stone is dark with age. Whatever family interred their dead here is long gone. The qi venting from the break has pooled rather than dispersed, thick enough to be visible, and in the center of it a soul hoarder sits completely motionless.",
        },
        {
          kind: 'text',
          text: 'It does not move as you approach. It has no reason to hunt. Whatever is leaking from the broken tomb has been more than sufficient, and it has been here long enough that the qi around it has begun to crystallize.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave it',
              children: [
                {
                  kind: 'text',
                  text: 'You give the pooled qi a wide berth. The soul hoarder does not react as you pass.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Disperse it',
              children: [
                {
                  kind: 'combat',
                  enemies: [alphaPlus(soulHoarder)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'It comes apart slowly. The crystallized qi it had accumulated over years scatters across the stone. Most of it is still collectible.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Middle') * 0.5),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: congealedSoulQi.name,
                      },
                      amount: '4',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1500, 'qiCondensation', 'Middle'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The sedentary form concealed more than it suggested. You withdraw.',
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
        key: 'valleyOfHungrySoulsEvent2',
      },
      event: [
        {
          kind: 'text',
          text: "A single oil lantern burns at the base of a tomb near the valley's eastern wall. The oil should have run out long ago. Three degui orbit the flame in a slow, fixed pattern, drawn to it but never touching it.",
        },
        {
          kind: 'text',
          text: 'As you near, the orbit breaks. The degui turn from the light toward you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Back away',
              children: [
                {
                  kind: 'text',
                  text: "You step back until you clear the lantern's radius. The degui return to their orbit.",
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Disperse them',
              children: [
                {
                  kind: 'combat',
                  enemies: [degui, degui, degui],
                  victory: [
                    {
                      kind: 'text',
                      text: 'All three scatter. The lantern burns on. You collect the crystallized qi left in the space where they circled and move on without an answer for who lit it.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('qiCondensation', 'Middle') * 0.3),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: congealedSoulQi.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1200, 'qiCondensation', 'Middle'),
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Three together in a confined space is more than you can manage. You withdraw.',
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
