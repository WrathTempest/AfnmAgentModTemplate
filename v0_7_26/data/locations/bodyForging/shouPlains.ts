import icon from '../../../assets/locations/icon/shouPlains.png';
import { GameLocation } from '../../../types/location';
import { liangTiaoVillage } from './liangTiaoVillage';

import background from '../../../assets/locations/bg/shouPlains.png';
import { niaoster } from '../../monsters/bodyForging/niaoster';
import { xiaobu } from '../../monsters/bodyForging/xiaobu';
import {
  niaosterCulling,
  xiaobuCulling,
} from '../../quests/bodyForgingLocations/shouPlainsMissions';
import { ancestralBarrows } from './ancestralBarrows';
import { shouPlainsName } from '../locationNames';
import { crystalShore } from '../meridianOpening/crystalShore';
import { crystalShoreUnlocked } from '../../quests/questFlags';
import { alpha } from '../../../util/alphaBuff';
import { niaosterFeather } from '../../items/treasure/niaosterFeather';
import { xiaobuHorn } from '../../items/treasure/xiaobuHorn';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
import { lesserSpiritGrass } from '../../items/material/spiritGrass';
import { lesserShuiBlossom } from '../../items/material/shuiBlossom';
import { shouStarEaterEncounter } from '../../events/fallenStar/shouStarEaterEncounter';

export const shouPlains: GameLocation = {
  name: shouPlainsName,
  battleArena: 'grassland',
  description:
    'A great expanse of rolling hills, over which a few spirit beasts roam. Dotted around are ancient barrows, which the locals avoid due to the danger of the lingering spirits that still reside within.',
  realm: 'bodyForging',
  realmProgress: 'Early',
  image: background,
  icon: icon,
  screenEffect: 'sun',
  music: 'Settingoff',
  ambience: 'Field',
  size: 'normal',
  position: { x: 1147, y: 279 },
  unlocks: [
    {
      location: liangTiaoVillage,
      exploration: 1,
      distance: 7,
      event: [
        {
          kind: 'text',
          text: "As you explore the Shou Plains, suddenly your surroundings seem oddly familiar. The hill to your side, the trees ahead, the mountain rising in the distance. With excitement, you realise you've been here before, and therefore you know your way back to your home in Liang Tiao Village.",
        },
        {
          kind: 'unlockLocation',
          location: liangTiaoVillage.name,
        },
      ],
    
      waypoints: [{ x: 1460, y: 376 }, { x: 1621, y: 484 }, { x: 1725, y: 481 }, { x: 1791, y: 549 }],
},
    {
      location: ancestralBarrows,
      exploration: 2,
      distance: 1,
      event: [
        {
          kind: 'text',
          text: 'As you explore the Shou Plains, you stumble across a still-intact barrow. Dense qi pours out from within, along with the faint moans of restless spirits. This must be one of the ancestral barrows the locals talk about, full of treasure, qi, and unspeakable dangers.',
        },
        {
          kind: 'unlockLocation',
          location: ancestralBarrows.name,
        },
      ],
    
      waypoints: [{ x: 1518, y: 368 }],
},
    {
      location: crystalShore,
      exploration: 3,
      distance: 4,
      event: [
        {
          kind: 'text',
          text: 'To the south-east of the plains stretches a wide lake, its surface shrouded by a perpetual cloud of steam rising from its boiling surface.',
        },
        {
          kind: 'flag',
          flag: crystalShoreUnlocked,
          value: '1',
          global: true,
        },
        {
          kind: 'unlockLocation',
          location: crystalShore.name,
        },
      ],
    
      waypoints: [{ x: 1447, y: 542 }],
},
  ],
  missions: [
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: xiaobuCulling.name,
      condition: '1',
    },
    {
      realm: 'bodyForging',
      rarity: 'mundane',
      quest: niaosterCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: xiaobu,
      intro: [
        {
          kind: 'text',
          text: 'A loud snort grabs your attention, coming from the top of the hill beside you. The hulking figure of a Xiaobu stands there, its beady eyes fixed on you, hot breath billowing from its maw. A battle, apparently, is inevitable.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: niaoster,
      intro: [
        {
          kind: 'text',
          text: 'The rapid pounding of clawed feet into grass is the only warning you get before a Niaoster comes charging down a hillside towards you, all four of its eyes blazing with hunger and fixed upon you.',
        },
      ],
    },
  ],
  events: [
    shouStarEaterEncounter,
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'shouPlainsAncestorStoneEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'A weathered marker stone juts from the grass on the lee side of a hill. A formation is carved across its face, the grooves grey and dry. Around the stone the grass yellows in a wide ring, brittle underfoot, and the soil within the ring smells of warm dust.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Walk on.',
              children: [
                {
                  kind: 'text',
                  text: 'You step back into the long grass and continue across the slope.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Re-light the ward.',
              children: [
                {
                  kind: 'text',
                  text: 'You kneel in the yellowed grass and trace the grooves with your fingertips.',
                },
                // Layout: source s5 at (1,4) feeds north through (1,3) into a
                // pre-placed splitTwo (B) at (1,2). B sprays 0.5x to each side,
                // and the player turns each branch north (R:< at (0,2),
                // L:> at (2,2)) so the beams climb to the corner absorbers:
                // a3 at (0,0) and a5 at (2,0). Each branch has one boost cell
                // (at (0,1) / (2,1)) and there is one pre-split boost cell
                // (at (1,3)).
                //
                // Bare B output = s5/2 = 2.5 per branch.
                //
                // Two distinct valid strategies:
                //   1. Pre-split amp: V @ (1,3), R:< @ (0,2), L:> @ (2,2).
                //      B input 10, branches 5 each. a3: 5>=3 ✓, a5: 5>=5 ✓.
                //   2. Branch-specific amp: V @ (2,1) (high-threshold side),
                //      P or D @ (0,1) (low-threshold side), R:<, L:>.
                //      Right: 2.5*2 = 5 ✓ a5. Left: 2.5+2 = 4.5 or 2.5+1 = 3.5 ✓ a3.
                //
                // V on the wrong (low-threshold) side wastes the multiplier;
                // P/D pre-split (input 7/6 -> 3.5/3 per branch) fails a5.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'shouPlainsWard',
                  displayName: 'Ancestor Marker',
                  layout: `
                    a3 .  a5
                    .  .  .
                    .  B  .
                    .  .  .
                    .  s5 .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'addTwo', count: 1 },
                      { nodeId: 'addOne', count: 1 },
                      { nodeId: 'turnRight', count: 1 },
                      { nodeId: 'turnLeft', count: 1 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [
                    { glyph: 'a3', minActivated: 1 },
                    { glyph: 'a5', minActivated: 1 },
                  ],
                  success: [
                    {
                      kind: 'text',
                      text: 'The carving catches in a clean pulse and the seal warms into a steady glow under your palm. Around the stone, colour rolls back into the grass from the outer edge inward, the yellowed ring giving way to fresh green in slow waves. At the foot of the stone you find a handful of pooled spirit stones in the cleared dirt and a pouch of dried herbs tucked into the lee of the carving.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Early') * 0.35),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1000, 'bodyForging', 'Early'),
                    },
                    {
                      kind: 'addMultipleItem',
                      items: [
                        {
                          item: { name: lesserSpiritGrass.name },
                          amount: '5',
                        },
                        {
                          item: { name: lesserShuiBlossom.name },
                          amount: '2',
                        },
                      ],
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'The seal flickers, then goes dark again. The grass around the stone stays brittle and yellow. You straighten, brush the dust from your knees, and head on across the slope.',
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
        key: 'shouPlainsStampedeEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'The ground starts to shake before you see anything. A rhythmic hammering that you feel through the soles of your feet, building fast. Then the dust cloud appears over the closest ridge. A herd moving flat-out. An alpha Xiaobu at the front, driving the pace, with a pair of Niaoster flanking. They are headed directly down the slope toward the path.',
        },
        {
          kind: 'text',
          text: 'You have a few seconds to decide.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Flee to higher ground',
              children: [
                {
                  kind: 'text',
                  text: 'You sprint toward the nearest hilltop. The herd thunders past below without breaking stride.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Face the stampede',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(xiaobu), alpha(niaoster), alpha(niaoster)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The alpha Xiaobu falls. Without it driving the pace, the herd breaks apart. The Niaoster scatter. The rest of the stampede veers wide and continues past you, out of sight inside a minute.You collect what rewards the beasts left behind.',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: xiaobuHorn.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: niaosterFeather.name,
                      },
                      amount: '3',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The herd does not stop for you. You find a hollow in the hillside and press yourself into it as they thunder past.',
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
        key: 'shouPlainsBarrowEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You find a barrow entrance partially collapsed, its stone facing cracked open just enough that a Niaoster squeezed through. The second is outside, pacing. They went in together and only one came back out.',
        },
        {
          kind: 'text',
          text: 'The one on watch turns to face you as you approach.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Give them space',
              children: [
                {
                  kind: 'text',
                  text: 'You take a wide arc around the barrow. The niaoster on watch follows you with its eyes but does not pursue.',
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
                  enemies: [alpha(niaoster), alpha(niaoster)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The two go down. Inside the barrow, qi has been pooling since the collapse cracked the seal, a slow buildup over years, barely touched by the niaoster, which had no means to absorb what it found. You do.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('bodyForging', 'Early') * 0.4),
                    },
                    {
                      kind: 'text',
                      text: 'And within, another find. A small stash of treasure, left behind by the original looters, or perhaps by the spirits themselves. You take it all.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(1200, 'bodyForging', 'Early'),
                    },
                    {
                      kind: 'text',
                      text: 'Smiling at your good fortune, you continue on your way.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'They work together without coordinating. You pull out of their range and keep moving.',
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
