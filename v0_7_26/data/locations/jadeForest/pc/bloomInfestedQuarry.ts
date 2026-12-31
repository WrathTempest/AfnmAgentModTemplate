import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/Bloom-InfestedQuarry.png';
import iconAsset from '../../../../assets/locations/icon/Bloom-InfestedQuarry.png';
import { theRuinedWatchtower } from './theRuinedWatchtower';
import { theJadeCreek } from './theJadeCreek';
import { petrifiedPickbearer } from '../../../monsters/pillarCreation/petrifiedPickbearer';
import { crystalFangedSerpent } from '../../../monsters/pillarCreation/crystalFangedSerpent';
import { bloomInfestedQuarryName } from '../../locationNames';
import { getNumericReward } from '../../../../util/getNumericReward';

export const bloomInfestedQuarry: GameLocation = {
  name: bloomInfestedQuarryName,
  battleArena: 'jadeMine',
  realm: 'pillarCreation',
  realmProgress: 'Middle',
  description:
    'An ancient entrance to the Yu Mai Mine, long since consumed by the bloom and left to rot. Every surface has been transmuted to jade by the bloom, making footing treacherous and filling the air with the dust of crumbling stone.',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'JadeForest',
  ambience: 'Forest',
  position: { x: 7918, y: -2982 },
  size: 'normal',
  unlocks: [
    {
      location: theRuinedWatchtower,
      distance: 7,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `A pale shape catches your eye through the trees as you work your way out of the quarry. You climb a ridge of jade-fused stone for a better angle, and there it stands: a watchtower half-eaten by the bloom, upper floors caved inward, lower walls grown through with crystalline veins. The wind moves through its broken windows and pulls a thin, hollow note out of the stone.`,
        },
        {
          kind: 'unlockLocation',
          location: theRuinedWatchtower.name,
        },
      ],
    
      waypoints: [{ x: 8139, y: -2997 }, { x: 8199, y: -3136 }, { x: 8126, y: -3257 }, { x: 8183, y: -3366 }, { x: 8280, y: -3422 }, { x: 8091, y: -3504 }, { x: 8013, y: -3642 }, { x: 7966, y: -3669 }, { x: 7888, y: -3654 }],
},
    {
      location: theJadeCreek,
      distance: 15,
      exploration: 2,
      event: [
        {
          kind: 'text',
          text: `A trickle of green-bright water threads through the rubble at the far edge of the quarry. You follow it downslope, the channel deepening with each turn, and the air around it grows heavy and sweet. By the time the trees close around you the trickle has become a sluggish creek, its surface holding the light in a hard green sheen, the banks chewed flat by the hooves of beasts that have come to drink.`,
        },
        {
          kind: 'unlockLocation',
          location: theJadeCreek.name,
        },
      ],
    
      waypoints: [{ x: 8140, y: -2997 }, { x: 8206, y: -3136 }, { x: 8358, y: -3076 }, { x: 8485, y: -2973 }, { x: 8924, y: -2852 }, { x: 9036, y: -2877 }],
},
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'bloomInfestedQuarryStabilizerEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You stop when the floor begins to shake under your boots. A low grinding runs through the stone, and jade dust sifts down from the ceiling of the side chamber ahead. You step into the chamber and find a vein-stabilizer cut into the back wall, its channels filled with bloom-jade and its carving dark. The slabs in the ceiling are grinding against each other.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Move on past the chamber.',
              children: [
                {
                  kind: 'text',
                  text: 'You give the chamber a wide berth and keep walking the shaft. The grinding fades as the distance grows.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Set the carving.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch at the wall and chip bloom-jade out of the channels with the butt of your knife.',
                },
                // Vague concept: a vein-stabilizer holding pressure in
                // three directions. One source at the bottom routes up
                // and splits into three branches feeding two side-wall
                // anchors and one ceiling absorber. Blockers represent
                // bloom growth across the carving. Numbers below are
                // placeholders for the user to tune.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'bloomQuarryStabilizer',
                  displayName: 'Vein Stabilizer',
                  layout: `
  . s3:> . .  . .  .
  . #    . #  . #  .
  . a2   T a4 T a2 .
  . .    . .  . .  .
  . .    . .  . .  .
  . .    . .  . .  .
  . .    . .  . .  .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'splitTwo', count: 3 },
                      { nodeId: 'mergeOpposite', count: 3 },
                      { nodeId: 'forkLeft', count: 3 },
                      { nodeId: 'forkRight', count: 3 },
                      { nodeId: 'addOne', count: 1 },
                      { nodeId: 'turnRight', count: 6 },
                      { nodeId: 'turnLeft', count: 6 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [
                    { glyph: 'a2', minActivated: 2 },
                    { glyph: 'a4', minActivated: 1 },
                  ],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the slabs lock back into place above you as the carving catches, the grinding cutting to a long settle and then silence. The dust holding in the air around your head falls in a soft fan. A pinched gap in the chamber wall opens far enough to show an old leather pouch wedged behind it. You crouch and work it free.',
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(3500, 'pillarCreation', 'Middle'),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your hand and the grinding keeps working through the stone. You step back out into the main shaft and find quieter ground.',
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
  enemies: [
    {
      rarity: 'mundane',
      condition: '1',
      enemy: petrifiedPickbearer,
      intro: [
        {
          kind: 'text',
          text: 'A slab of jade in the rubble shifts, and what you took for a buried statue drags itself upright. Mineral plates sheath the limbs of a long-dead miner, a heavy ore-pick locked in both hands, and the head turns toward you with a dry grinding of stone.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: crystalFangedSerpent,
      intro: [
        {
          kind: 'text',
          text: 'Loose jade gravel skitters down a slope behind you. You turn and the air parts as a long mineral-scaled body uncoils from the broken stone, head raised level with your throat, glass fangs glinting wet. The tail lashes once across the rubble and it strikes.',
        },
      ],
    },
  ],
};
