import { GameLocation } from '../../../types/location';
import { jiaoRestStopName, northernRoadName } from '../locationNames';
import { jiaoRestStop } from './jiaoRestStop';

import icon from '../../../assets/locations/icon/northernRoad.png';
import bg from '../../../assets/locations/bg/northernRoad.png';
import { maLingzhuCulling } from '../../quests/qiCondensationLocations/northernRoadMissions';
import { maLingzhu } from '../../monsters/qiCondensation/malingzhu';
import { maLingzhuLord } from '../../monsters/qiCondensation/malingzhuLord';
import { alpha, alphaPlus } from '../../../util/alphaBuff';
import { malingzhuHoof } from '../../items/treasure/malingzhuHoof';
import { getNumericReward } from '../../../util/getNumericReward';
import { northernRoadGravitationalAnomalyEncounter } from '../../events/fallenStar/northernRoadGravitationalAnomalyEncounter';
import { hardBone } from '../../items/material/bone';
import { hardClaw } from '../../items/material/claw';
import { trueflameOrchid } from '../../items/material/trueflameOrchid';
import { brilliantLotus } from '../../items/treasure/crop';
import { flashBloom } from '../../items/material/flashBloom';
import { genericMan } from '../../characters/genericMan';
import { genericWoman } from '../../characters/genericWoman';
export const northernRoad: GameLocation = {
  name: northernRoadName,
  battleArena: 'roadsideDust',
  description:
    'The great road that connects the Nine Mountain Sect with Shen Henda city to the north. A constant stream of travellers pass along it, carrying myriad rare goods between the two locations.',
  realm: 'qiCondensation',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  screenEffect: 'sun',
  music: 'North',
  ambience: 'Field',
  size: 'normal',
  position: { x: -320, y: -840 },
  unlocks: [
    {
      location: jiaoRestStop,
      distance: 3,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'After many days of travel along the northern road a small complex of buildings comes into view, nestled into an outcropping of rocks. Warm light spills from its windows, accompanied by the sound of merry voices. A welcome respite from the monotony of the endless plains you have been surrounded with for so long.',
        },
        {
          kind: 'unlockLocation',
          location: jiaoRestStopName,
        },
      ],
    
      waypoints: [{ x: -151, y: -958 }, { x: 12, y: -955 }, { x: 123, y: -1010 }],
},
  ],
  missions: [
    {
      realm: 'qiCondensation',
      rarity: 'mundane',
      quest: maLingzhuCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: maLingzhu,
      intro: [
        {
          kind: 'text',
          text: 'The ground shakes as a herd of Ma Lingzhu thunder by, a cloud of dust marking their passage as their hooves tear the ground apart. Then, a shrill whinny pierces the air as a straggling member of the herd veers off towards you. Evidently, you have been deemed a threat.',
        },
      ],
    },
    {
      rarity: 'empowered',
      condition: '1',
      enemy: maLingzhuLord,
      intro: [
        {
          kind: 'text',
          text: 'A shrill whinny-roar splits the air as a Lingzhu Lord races towards you across the rolling hills. Alone and without a herd of his own, this must be a younger male, looking to make his mark in the world by slaying and consuming other beings full of qi. You, it seems, are his latest target.',
        },
      ],
    },
  ],
  events: [
    northernRoadGravitationalAnomalyEncounter,
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'northernRoadCheckpointEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You come around a bend in the road and find a guild checkpoint stone half-buried under a rockfall that has come down off the slope above it. The carving across its face has gone cold. Half a dozen wagons sit pulled up on the verge alongside the stone, the drivers gathered in a knot watching the road north of the checkpoint.',
        },
        {
          kind: 'speech',
          character: genericWoman.name,
          text: `A weathered woman in guild colours catches you as you pass. "You're a cultivator, by the look of you. The ward stone's gone cold and we can't move the wagons past it till it's lit. We can pay for the work, if you've got the time to spare."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: '"Find someone else."',
              children: [
                {
                  kind: 'text',
                  text: `The woman nods once and turns back to her wagons. You walk on past the checkpoint.`,
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: '"I will see what I can do."',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch by the stone and clear the smaller fragments of rockfall away from the carving.',
                },
                // Vague concept: source at one corner, sealing absorber
                // at the opposite corner, a wedge of rockfall blockers in
                // the middle forcing a longer routing path with several
                // boost cells along it. Multiply-only pool. Numbers below
                // are placeholders for the user to tune.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'northernCheckpoint',
                  displayName: 'Guild Checkpoint',
                  layout: `
                    .  .  .  o5:>
                    .  #  #  o5
                    .  .  #  .
                    .  .  .  .
                    s5 .  .  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'multiplyForward', count: 1 },
                      { nodeId: 'turnRight', count: 5 },
                      { nodeId: 'turnLeft', count: 5 },
                      { nodeId: 'forkLeft', count: 1 },
                      { nodeId: 'forkRight', count: 1 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o5', minActivated: 2 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the seal catch under your hand and light run back along the carving in both directions, the ward picking up across the stretch of road the stone covers. The guild woman lifts her hand to her drivers, the wagons start rolling back onto the road, and she presses a heavy purse into your palm.',
                    },
                    {
                      kind: 'speech',
                      character: genericWoman.name,
                      pose: 'offering',
                      text: `"For the work. The guild remembers."`,
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(4000, 'qiCondensation', 'Late'),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the line flicker out under your hand and the seal stays cold. The guild woman watches as you straighten up. You walk on past the checkpoint.',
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
        key: 'northernRoadMaLingzhuLordEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You see the dust cloud from the west before you can make out the cause. A Lord crossing open ground at full stride, three younger beasts trailing in his wake. He takes the road. Then he sees you, and slows.',
        },
        {
          kind: 'text',
          text: 'The younger ones have already scattered. It is just him and you now, and the gap is closing.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Yield the road',
              children: [
                {
                  kind: 'text',
                  text: 'You step aside. He passes within a few meters, watching you the whole way.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Challenge the Lord',
              children: [
                {
                  kind: 'combat',
                  enemies: [alphaPlus(maLingzhuLord)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'He goes down hard, a great specimen of his kind now nothing more than materials in your hards.',
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: malingzhuHoof.name,
                          },
                          amount: '4',
                        },
                        {
                          item: {
                            name: hardBone.name,
                          },
                          amount: '5',
                        },
                        {
                          item: {
                            name: hardClaw.name,
                          },
                          amount: '5',
                        },
                      ],
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'He drives you off the road and into the grass. You clear his sight line and keep moving.',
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
        key: 'northernRoadMaLingzhuEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You find a merchant's cart overturned at the road's edge, its load scattered across the verge. The wreckage is fresh, the wood still splintering. Ma Lingzhu tracks run through the wreckage in both directions. Two of them are still here, moving through the scattered goods with the unhurried pace of beasts that expect no challenge.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move around them',
              children: [
                {
                  kind: 'text',
                  text: 'You give the wreckage a wide berth. The two beasts barely track you as you pass.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Drive them off',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(maLingzhu), alpha(maLingzhu)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'Once the first two fall, the rest bolt. You salvage what you can from the wreckage. Some of the cargo was cultivation materials, still mostly intact under the split crates.',
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: {
                            name: trueflameOrchid.name,
                          },
                          amount: '4',
                        },
                        {
                          item: {
                            name: brilliantLotus.name,
                          },
                          amount: '5',
                        },
                        {
                          item: {
                            name: flashBloom.name,
                          },
                          amount: '5',
                        },
                      ],
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The alpha charges the moment you engage. The second flanks. You break off and run.',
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
        key: 'northernRoadHerbalistEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "A carrying frame sits at an angle against the road's embankment, its leather harness still buckled but the crossbar snapped clean through. Ceramic jars have rolled into the dust, two of them cracked open. Powdered herbs scatter in the wind, some dark red, some pale grey. A man crouches in the road, palming what he can back into the least-damaged container, working fast.",
        },
        {
          kind: 'speech',
          character: genericMan.name,
          text: `"Qi surge. The jars flew clean off and I couldn't catch them. Three weeks of dried stock." He looks up briefly. "If you have a few minutes to help gather what's left, I'd make it worth your while. These herbs won't last past sundown out here."`,
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Keep walking.',
              children: [
                {
                  kind: 'text',
                  text: 'You pass without slowing. He does not call after you.',
                },
              ],
            },
            {
              text: '"I can help."',
              children: [
                {
                  kind: 'text',
                  text: "The two of you move through it quickly. You sweep the intact herbs toward him, he sorts and packs. A few of the powdered blends are lost, ground into the road, but most of the solid stock survives. He works the frame's remaining strap into a carrier he can manage one-handed.",
                },
                {
                  kind: 'speech',
                  character: genericMan.name,
                  pose: 'offering',
                  text: `"Here." He counts out a small stack of stones without examining the total twice. "You saved half the value of a week's work. I owe you more than this, but I don't have it."`,
                },
                {
                  kind: 'money',
                  amount: String(getNumericReward(50, 'qiCondensation', 'Early')),
                },
                {
                  kind: 'speech',
                  character: genericMan.name,
                  text: `"The lingzhu have been ranging further south than usual this past fortnight. Three separate groups between here and the Jiao Rest Stop, all moving like something pushed them down. I don't know what's driving them, but whatever it is, it's still up there. Keep your eyes on the dust."`,
                },
              ],
            },
          ],
        },
      ],
    },
  ],
};
