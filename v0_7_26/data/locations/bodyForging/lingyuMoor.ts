import { GameLocation } from '../../../types/location';
import icon from '../../../assets/locations/icon/lingyuMoor.png';
import { gaoyuPlateau } from '../meridianOpening/gaoyuPlateau';
import { plateauCliffBase, plateauCliffBaseUnlocked } from './plateauCliffBase';

import bg from '../../../assets/locations/bg/lingyuMoor.png';
import { lingyuLurker } from '../../monsters/bodyForging/lingyuLurker';
import { poeyu } from '../../monsters/bodyForging/poeyu';
import { lingyuMoorName } from '../locationNames';
import { lurkerCulling, poeyuCulling } from '../../quests/bodyForgingLocations/lingyuMoorMissions';
import { alpha } from '../../../util/alphaBuff';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { smallScale } from '../../items/material/scale';
import { smallClaw } from '../../items/material/claw';
import { smallBone } from '../../items/material/bone';
import { spiritboundGarb } from '../../items/clothing/spiritboundGarb';
import { shuffleArray } from '../../../util/shuffleArray';
import { spiritboundGarbDiscovered } from '../../flags/eventFlags';

export const moorUnlocked = 'moorUnlocked';

export const lingyuMoor: GameLocation = {
  name: lingyuMoorName,
  battleArena: 'marsh',
  description:
    'A wide, rolling expanse of waterlogged ground, from which jut periodic earthen mounds. Solid footing is hard to find, and spirit beasts infest its waters, making traversal difficult.',
  realm: 'bodyForging',
  realmProgress: 'Middle',
  image: bg,
  screenEffect: 'rain',
  music: 'Settingoff',
  ambience: 'MoorStorm',
  icon: icon,
  size: 'small',
  position: { x: 2349, y: -1 },
  unlocks: [
    {
      location: gaoyuPlateau,
      distance: 4,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: `The great ${gaoyuPlateau.name} rises before you, stretching up high into the sky. Along the sheer cliff face a narrow stair has been carved, barely large enough for a person. Qi rolls down from above, tingling through you, the power that pushes the beasts living up there through the Body Forging and into the Meridian Opening realm.`,
        },
        {
          kind: 'unlockLocation',
          location: gaoyuPlateau.name,
        },
      ],
    
      waypoints: [{ x: 2798, y: 158 }, { x: 2998, y: 210 }, { x: 3054, y: 139 }, { x: 2954, y: 10 }, { x: 3086, y: -22 }, { x: 3016, y: -127 }],
},
    {
      location: plateauCliffBase,
      distance: 1,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `As you explore the moor further, you come across a sheltered series of alcoves below the cliff.`,
        },
        {
          kind: 'flag',
          flag: plateauCliffBaseUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: plateauCliffBase.name,
        },
      ],
    
      waypoints: [{ x: 2799, y: 158 }],
},
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: lurkerCulling.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: poeyuCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: lingyuLurker,
      intro: [
        {
          kind: 'text',
          text: 'As you pick your way through the moor, the reeds to your side rustle slightly. That small noise is the only warning you get before a creature bursts out of the vegetation, its wide maw snapping and its eyes wild and unfocused.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: poeyu,
      intro: [
        {
          kind: 'text',
          text: 'With a splash and a roar, the water to one side of the path you are on explodes, and a great mawed beast flings itself out at you.',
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
        key: 'lingyuMoorCrossingFormationEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "A flat paving slab sits half-submerged in shallow water, set there generations ago by whoever first wanted this stretch of moor passable. A formation has been carved across the top of it, the lines meeting at a worked node at the slab's heart. The grooves still pulse faintly from somewhere below, but the binding sigil above the node sits dark. The water around the slab rocks with the slow, heavy movement of something larger than the lurkers and poeyu in the reeds.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Step around the slab.',
              children: [
                {
                  kind: 'text',
                  text: 'You wade a wide arc around the slab and find solid footing further along the bank.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Stand on the slab and trace the carving.',
              children: [
                {
                  kind: 'text',
                  text: 'You step onto the slab, the water lapping at your ankles, and lay your palms over the two pulsing lines where they meet.',
                },
                // Layout: 5x4. Two perpendicular sources feed into a pre-placed
                // mergeAdjacent (A) at (1,2). s3 at (1,4) flows north into A's
                // bottom; s3:< at (3,2) flows west into A's right. A outputs
                // BOTH top (toward (1,1)) AND left (toward (0,2)), each at
                // 0.5x of (bottom + right).
                //
                // Pool is tight and purposeful:
                //   V x2: the only amplifier. The player decides where to put
                //         each one. Pre-A boosts contribute to A's combined
                //         output; a post-A V doubles whatever already came out.
                //   R x1, L x1: route choice. L at (1,0) turns A's TOP output
                //         west into a5. R at (0,2) turns A's LEFT output
                //         north into a5. The unused turn is wasted.
                //
                // a5 threshold 5. Base per source = 3.
                //
                // Two genuinely distinct V-placement strategies:
                //   1. FRONT-LOAD. V at (1,3) and V:< at (2,2). Both pre-A.
                //      A bottom = 6, right = 6, sum 12, output 6 on each side.
                //      L at (1,0) (or R:< at (0,2)) carries 6 into a5.
                //      6 >= 5 ✓.
                //   2. SPLIT. One V pre-A on either conduit, one V post-A on
                //      the chosen route.
                //      Bottom pre + top post: V at (1,3), V at (1,1), L at (1,0).
                //      A bottom = 6, right = 3, sum 9, top output 4.5.
                //      V at (1,1) doubles to 9, L turns west: 9 >= 5 ✓.
                //      (Mirror variant on left route: V at (1,3), V at (0,1),
                //      R:< at (0,2). Or use V:< pre-right instead of pre-bottom.)
                //
                // Failure cases: only one V deployed total (other V unused or
                // both on the same conduit which is impossible since cells are
                // unique) caps the path at 4.5 to a5 and fails.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'lingyuCrossing',
                  displayName: 'Moor Crossing',
                  layout: `
                    o5:< .  .  .
                    #    .  .  .
                    .    A  .  s3:<
                    .    .  .  .
                    .    s3 .  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'multiplyForward', count: 2 },
                      { nodeId: 'turnRight', count: 3 },
                      { nodeId: 'turnLeft', count: 3 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o5', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'The two pulsing lines meet at the node in a single bright flare and the binding sigil catches and holds. The heavy rocking in the water around the slab eases within a few breaths and the surface goes still. The carving draws a long pull of qi up out of the moor below and back into the air around you. It enters your meridians without your asking, dense from years of pressure, and your sense of the moor sharpens against it.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.55),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The lines flare for a moment and go dark again. The water keeps rocking. You step off the slab and wade back to the bank.',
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
        key: 'lingyuMoorShrineEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'Something in the water ahead catches your eye. A faint, steady glow that has nothing to do with sunlight. The moor is too overcast for reflection, and the light does not shift with the current. You wade toward it, feeling the water temperature drop as you go, until your feet find the lip of a sunken foundation.',
        },
        {
          kind: 'text',
          text: 'Below, an ancient shrine lies, its roof partially intact and its formations still dimly active. At the center, a sealed jade box. You are not the only one who noticed the glow. A Poeyu and a Lurker are already circling, drawn by the qi emanating from the box.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Surface and leave',
              children: [
                {
                  kind: 'text',
                  text: 'You push back to the surface and let the current carry you to solid ground.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Fight for the treasure',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(poeyu), alpha(poeyu), alpha(lingyuLurker)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts fall into the dark water. You pull the jade box free, carry it to the nearest earthen mound, and pry it open. Inside are materials preserved by the array long past any natural shelf life, and qi accumulated in them longer than you can estimate. You greedily claim both.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.4),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: spiritCoreMap.bodyForging.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: smallScale.name,
                          },
                          amount: '4',
                        },
                        {
                          item: {
                            name: smallClaw.name,
                          },
                          amount: '4',
                        },
                        {
                          item: {
                            name: smallBone.name,
                          },
                          amount: '4',
                        },
                      ],
                    },
                    {
                      kind: 'text',
                      text: 'The reward claimed, you continue on your path.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The space is too confined for the way you fight. They take advantage of that. You surface, gasping, and let the current carry you to solid ground.',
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
        key: 'lingyuMoorCacheEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You watch three forms break the water surface at once. Two Lurkers and a Poeyu, converging on the same earthen mound from different angles. The mound is unremarkable. What is on it is not. A cluster of old formations, still active, feeding off the moor qi and channelling it into a small stack of stones at its center. The beasts have been drawn by the output.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Let them have it',
              children: [
                {
                  kind: 'text',
                  text: 'You find solid footing and wait for them to settle. They reach the mound, circle once, and stop. Whatever the formation is releasing, they are content to absorb it from a distance.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Take the mound',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(poeyu), alpha(lingyuLurker), alpha(lingyuLurker)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts go under. You climb onto the mound and spend time with the formation. Some focus, and it releases the qi into you in a concentrated push. The formation drained, you take the stones it was charging, aswell.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Middle') * 0.35),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1300, 'bodyForging', 'Late'),
                    },
                    {
                      kind: 'text',
                      text: 'The reward claimed, you continue on your path.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'Three in water is too many. You pull back to the bank and catch your breath.',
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
      rarity: 'transcendent',
      condition: `${spiritboundGarbDiscovered} == 0`,
      pity: true,
      cooldown: {
        min: 1,
        max: 3,
        key: 'spiritboundGarbCooldown',
      },
      event: [
        {
          kind: 'text',
          text: 'You are skirting the edge of a waterlogged stretch of the moor when you nearly put your foot through a body lying in the verge grass, pressed flat into the bank and half-covered by new growth. A cultivator, dead. Spirit beast wounds have ripped the body to shreds, and the level of decay suggests this was quite some time ago.',
        },
        {
          kind: 'text',
          text: 'You step back to move around it when the garb catches you. No blood on it, not a tear. It lies clean and smooth over wounds that stripped flesh from bone.',
        },
        {
          kind: 'text',
          text: "You crouch closer. The garb moves, a slow ripple spreading toward you across the surface. Not wind. You hold still and it slows. Rock back on your heels and it retreats. It's reacting to you.",
        },
        {
          kind: 'text',
          text: "Up close every seam is intact, unmarked. The wounds beneath stripped this cultivator to the bone and the garb does not have a scratch. Some form of self repair perhaps? You extend your qi sense toward it and the ripple quickens, tracks toward your hand, stops just short of your fingers. The qi in it hits you immediately. Dense, layered, old work. It tracked toward you when you reached and stopped there. How you hold yourself right now is part of what it is checking.",
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Hold completely still',
              children: [],
            },
            {
              text: 'Lean forward slowly to examine it',
              children: [
                {
                  kind: 'flag',
                  flag: 'sbgErrorCount',
                  value: 'sbgErrorCount + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The ripple contracts the moment your shadow falls across it. The garb pulls tight against the corpse, pressing flat.',
                },
                {
                  kind: 'text',
                  text: 'You stop. Hold your breath. A long moment passes before the ripple returns, spreading back toward you across the surface.',
                },
              ],
            },
            {
              text: 'Reach for it',
              children: [
                {
                  kind: 'text',
                  text: 'The garb seals the moment your hand moves, pulling tight against the corpse. It will not respond again today. Come back when it has had time to reset.',
                },
                { kind: 'exit' },
              ],
            },
          ]),
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'sbgErrorCount == 0',
              children: [
                {
                  kind: 'text',
                  text: 'The ripple slows to a deep, even pulse against your fingers. Your qi has been sitting undirected this whole time, loose in your hand, and the pulse has been drawn to exactly that. Not shaped. Not pushed. Just present. Whatever the garb is looking for next, that seems to be the right register to stay in.',
                },
              ],
            },
            {
              condition: 'sbgErrorCount >= 1',
              children: [
                {
                  kind: 'text',
                  text: 'The ripple is back, cautious, moving in short pulses. It pulled away when you moved toward it. It came back when you stopped. You get the sense that whatever it checks next, pushing at it is the wrong instinct.',
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Let your qi flow without directing it',
              children: [],
            },
            {
              text: 'Shape your qi into a gentle, steady offering and extend it toward the garb',
              children: [
                {
                  kind: 'flag',
                  flag: 'sbgErrorCount',
                  value: 'sbgErrorCount + 1',
                  global: false,
                },
                {
                  kind: 'text',
                  text: 'The ripple retracts sharply. You can feel it, your shaped qi pressing against the garb like a hand against a door, and it pulling back from the pressure.',
                },
                {
                  kind: 'text',
                  text: 'You let the projection go. Your qi spreads loose and unguided. The ripple creeps forward again, slower than before.',
                },
              ],
            },
            {
              text: 'Channel your qi directly into the membrane',
              children: [
                {
                  kind: 'text',
                  text: 'The garb seals instantly, rigid against the corpse. Too much force, too direct. It will need time before it will open to anyone again.',
                },
                { kind: 'exit' },
              ],
            },
          ]),
        },
        {
          kind: 'conditional',
          branches: [
            {
              condition: 'sbgErrorCount == 0',
              children: [
                {
                  kind: 'text',
                  text: 'The ripple deepens and slows. Then you feel it. The edge of the garb nearest your hand beginning to lift away from the corpse, rising slightly. It is moving toward you. Not fast. But it is coming.',
                },
              ],
            },
            {
              condition: 'sbgErrorCount >= 2',
              children: [
                {
                  kind: 'text',
                  text: 'The garb barely stirs. You can feel it through your qi sense, the ripple thin and taut, closer to sealing than crossing.',
                },
              ],
            },
            {
              condition: 'sbgErrorCount == 1',
              children: [
                {
                  kind: 'text',
                  text: 'The ripple eases forward again, hesitant. Then you feel the edge of the garb lift slightly away from the corpse. It is moving toward you, slowly, but it is coming.',
                },
              ],
            },
          ],
        },
        {
          kind: 'choice',
          choices: shuffleArray([
            {
              text: 'Open your palm and wait for it',
              children: [
                {
                  kind: 'conditional',
                  branches: [
                    {
                      condition: 'sbgErrorCount >= 2',
                      children: [
                        {
                          kind: 'text',
                          text: 'The garb barely rises off the corpse before it reaches your hand, crossing the gap low and reluctant. It settles against your palm without warmth. The bond forms, shallow and tight at the edges, but it holds.',
                        },
                        {
                          kind: 'addItem',
                          item: { name: spiritboundGarb.name, dropQuality: 0 },
                          amount: '1',
                        },
                        {
                          kind: 'flag',
                          flag: spiritboundGarbDiscovered,
                          value: '1',
                          global: true,
                        },
                      ],
                    },
                    {
                      condition: 'sbgErrorCount == 1',
                      children: [
                        {
                          kind: 'text',
                          text: 'The garb moves toward your hand in halting pulses, stopping once before it crosses the gap. It settles into your palm and goes still. You feel the bond complete. Solid enough, though not without friction.',
                        },
                        {
                          kind: 'addItem',
                          item: { name: spiritboundGarb.name, dropQuality: 2 },
                          amount: '1',
                        },
                        {
                          kind: 'flag',
                          flag: spiritboundGarbDiscovered,
                          value: '1',
                          global: true,
                        },
                      ],
                    },
                    {
                      condition: 'sbgErrorCount == 0',
                      children: [
                        {
                          kind: 'text',
                          text: 'The garb lifts clean off the corpse and crosses the gap in one slow movement. It settles into your open palm and goes still. You feel the weight of it shift as the bond completes.',
                        },
                        {
                          kind: 'addItem',
                          item: { name: spiritboundGarb.name, dropQuality: 5 },
                          amount: '1',
                        },
                        {
                          kind: 'flag',
                          flag: spiritboundGarbDiscovered,
                          value: '1',
                          global: true,
                        },
                      ],
                    },
                  ],
                },
              ],
            },
            {
              text: 'Reach out and take it',
              children: [
                {
                  kind: 'text',
                  text: 'The garb seals the moment your hand moves toward it, pulling back against the corpse. It was right there. You will have to come back when it has settled again.',
                },
                { kind: 'exit' },
              ],
            },
          ]),
        },
      ],
    },
  ],
};
