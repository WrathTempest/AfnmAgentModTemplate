import { GameLocation } from '../../../types/location';
import { boilingDepthsName, feitengLakeName } from '../locationNames';

import icon from '../../../assets/locations/icon/feitengLake.png';
import bg from '../../../assets/locations/bg/feitengLake.png';

import { boilingDepths } from './boilingDepths';
import { taoheti } from '../../monsters/meridianOpening/taoheti';
import { jirouqie } from '../../monsters/meridianOpening/jirouqie';
import {
  jirouqieCulling,
  taohetiCulling,
} from '../../quests/meridianOpeningLocations/feitengLakeMissions';
import { alpha } from '../../../util/alphaBuff';
import { taohetiTongue } from '../../items/treasure/taohetiTongue';
import { jirouqieFeather } from '../../items/treasure/jirouqieFeather';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { getNumericReward } from '../../../util/getNumericReward';
export const feitengLake: GameLocation = {
  name: feitengLakeName,
  battleArena: 'glassShore',
  description:
    'The Feiteng Lake is kept at a perpetual searing boil by something deep in its depths, the qi infusing it letting it reach a temperature hot enough to melt sand into glass. The creatures caught from its waters by intrepid fishermen are invariably twisted and horrifying, spawning thousands of stories of the true terrors that haunt its deepest depths.',
  realm: 'meridianOpening',
  realmProgress: 'Early',
  image: bg,
  icon: icon,
  screenEffect: 'steam',
  music: 'Lake',
  ambience: 'BoilingLakeSurface',
  size: 'large',
  position: { x: 1738, y: 1169 },
  unlocks: [
    {
      distance: 2,
      location: boilingDepths,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: 'As you dive into the churning waters of the Feiteng Lake, the temperature steadily rises, and the qi density with it.',
        },
        {
          kind: 'unlockLocation',
          location: boilingDepthsName,
        },
      ],
    },
  ],
  missions: [
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: taohetiCulling.name,
      condition: '1',
    },
    {
      realm: 'meridianOpening',
      rarity: 'mundane',
      quest: jirouqieCulling.name,
      condition: '1',
    },
  ],
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: taoheti,
      intro: [
        {
          kind: 'text',
          text: 'A sleek shape rushes through the water, cutting through the rising clouds of bubbles straight towards you. It breaks the surface and spins once in the air, shooting a blast of water from its mouth at you, before diving back down below.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: jirouqie,
      intro: [
        {
          kind: 'text',
          text: 'A roar precedes a huge shape slamming down into the water with an almighty splash. A strangely muscled bird tears towards you with great cutting strokes, its eyes wide with fury.',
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
        key: 'feitengLakeRuptureEncounter',
      },
      event: [
        {
          kind: 'text',
          text: "You wade through the shallows of Feiteng Lake and find a black slab half-sunk into the lakebed, three plumes of qi-heavy steam rising in uneven jets from the cracks where the slab meets the water. A containment formation has been cut across its top face, the three vents feeding into it from below to be safely converged through a single dispersal seal at the centre's edge. The grass on the shore around the slab has been scalded grey in a wide ring, and the central glyph sits cold while the steam runs raw into the air.",
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Stay back from the vent.',
              children: [
                {
                  kind: 'text',
                  text: 'You give the slab a wide berth. The next burst hisses out behind you.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Seal the rupture.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch beside the slab between bursts, the heat searing your face, and study where the containment has broken.',
                },
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'feitengRupture',
                  displayName: 'Containment Convergence',
                  layout: `
  .  . a7 . .
  .  . C  . .
  .  . A  . .
  .  . .  . .
  s1 . s3 . s1
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'multiplyForward', count: 1 },
                      { nodeId: 'turnRight', count: 6 },
                      { nodeId: 'turnLeft', count: 6 },
                      { nodeId: 'splitTwo', count: 2 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'a7', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the heat retreat from your face as the slab settles under your hands. The roar of escaping steam cuts to a soft curl of vapor at the central glyph, and the stone cools fast enough that you can press your palm flat against it within a few breaths. When you stand, the air no longer sears.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(2000, 'meridianOpening', 'Early'),
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Early') * 0.4),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You take a fresh burst of steam across the shoulder as the seals flicker out, and you stagger back across the scalded grass into the lake.',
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
        key: 'feitengLakeVortexEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You spot a disturbance in the lake surface. Not the usual churn but a focused rotation, the steam above it spiraling inward. At its center, a column of superheated water pulls at the surrounding lake in tightening rings. Beasts have converged on the vortex, fighting each other for the concentrated qi at the core.',
        },
        {
          kind: 'text',
          text: 'You are close enough to be caught in that pull.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Escape the lake',
              children: [
                {
                  kind: 'text',
                  text: 'You swim clear of the pull and make for shore.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Slay the beasts and calm the vortex',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(taoheti), alpha(jirouqie), alpha(jirouqie)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The beasts fall. Without anything feeding the vortex it collapses, releasing the accumulated qi in a single warm pulse through the water. Qi you are more than eager to absorb.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Early') * 0.45),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: taohetiTongue.name,
                      },
                      amount: '3',
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: jirouqieFeather.name,
                      },
                      amount: '2',
                    },
                    {
                      kind: 'text',
                      text: 'Your reward claimed, you swim away before the vortex can reform once more.',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The current catches you before you finish the fight. You let it carry you to the shallows and drag yourself out.',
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
        key: 'feitengLakeJirouqieEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You watch two jirouqie competing over a fishing spot, both diving into the same stretch of water in turn, emerging, screaming at each other, diving again. A taoheti feeds beneath them, using each dive to flush something from the lakebed. None of them have noticed you.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Stay clear',
              children: [
                {
                  kind: 'text',
                  text: 'The competition looks like it will resolve itself. You move around the disturbance and continue on.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'End the commotion',
              children: [
                {
                  kind: 'combat',
                  enemies: [alpha(jirouqie), alpha(taoheti)],
                  victory: [
                    {
                      kind: 'text',
                      text: 'The taoheti surfaces when you engage the jirouqie, drawn by the noise. You take them in turn. The second jirouqie breaks off and flies away. What the taoheti was collecting from the lakebed disperses into the water. You absorb what you can from the surface of it.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('meridianOpening', 'Early') * 0.35),
                    },
                    {
                      kind: 'addItem',
                      item: {
                        name: jirouqieFeather.name,
                      },
                      amount: '2',
                    },
                  ],
                  defeat: [
                    {
                      kind: 'text',
                      text: 'The taoheti hits you from below while you are occupied above. You make for shore.',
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
