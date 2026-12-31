import { GameLocation } from '../../../../types';
import imageAsset from '../../../../assets/locations/bg/TheJadeCreek.png';
import iconAsset from '../../../../assets/locations/icon/TheJadeCreek.png';
import { theJadeTrunkWoods } from '../lf/theJadeTrunkWoods';
import { mireburrowCrocodile } from '../../../monsters/pillarCreation/mireburrowCrocodile';
import { drinkMadStag } from '../../../monsters/pillarCreation/drinkMadStag';
import { theJadeCreekName } from '../../locationNames';
import { getBreakthroughQi } from '../../../../util/getMaxQi';
import { getNumericReward } from '../../../../util/getNumericReward';

export const theJadeCreek: GameLocation = {
  name: theJadeCreekName,
  battleArena: 'shoreline',
  description:
    'A waterway infested with the bloom. The waters oozing sluggishly through this creek shine with an inner qi that draws animals and beasts alike to drink from its banks. A madness takes root in any who do, however, driving them mad. It is the beasts who have drunk from here that tend to cause the most trouble for the Jade Serpent, and it has been their long-time goal to plug the source of the waters and let the waterway dry up.',
  realm: 'pillarCreation',
  realmProgress: 'Late',
  image: imageAsset,
  icon: iconAsset,
  screenEffect: 'jadeForest',
  music: 'Forest',
  ambience: 'JadeCreek',
  position: { x: 9077, y: -2962 },
  size: 'normal',
  unlocks: [
    {
      location: theJadeTrunkWoods,
      distance: 15,
      exploration: 1,
      event: [
        {
          kind: 'text',
          text: `You leave the creek where it bends back on itself and push deeper into the trees. The bark on the trunks stiffens with each step, the soft brown giving way to clean jade facets that ring faintly when you brush them with your shoulder. Light catches in their angles and throws shifting patterns across the forest floor, and the whole canopy chimes softly as the wind moves through it.`,
        },
        {
          kind: 'unlockLocation',
          location: theJadeTrunkWoods.name,
        },
      ],
    
      waypoints: [{ x: 9408, y: -2836 }, { x: 9472, y: -2889 }, { x: 9434, y: -2968 }, { x: 9563, y: -3027 }, { x: 9658, y: -3139 }],
},
  ],
  events: [
    {
      rarity: 'incandescent',
      condition: '1',
      cooldown: {
        min: 3,
        max: 6,
        key: 'jadeCreekDryingEncounter',
      },
      event: [
        {
          kind: 'text',
          text: 'You follow the bank to where a flat slab is set against the rock, a feeder spring bubbling up at its foot and running bloom-green into the creek. A stag lies dead with its forelegs in the seep, antlers driven through the central glyph of a drying ward cut into the slab. Stone-chips lie scattered across its back and the seep keeps spilling past into the creek.',
        },
        {
          kind: 'choice',
          choices: [
            {
              text: 'Leave the spring and keep walking.',
              children: [
                {
                  kind: 'text',
                  text: 'You step around the slab and follow the path upstream. The shine on the water stays at your shoulder.',
                },
                {
                  kind: 'exit',
                },
              ],
            },
            {
              text: 'Set the ward.',
              children: [
                {
                  kind: 'text',
                  text: 'You crouch by the slab and pry the broken antlers out of the central glyph with the edge of your blade.',
                },
                // Vague concept: a drying ward at a feeder spring,
                // leaching qi out of the seep so it stops feeding the
                // creek. One source routes through multiplier cells and
                // a central glyph into a single high-threshold absorber
                // that holds the leached qi. Bloom blockers represent
                // the spread. Numbers below are placeholders for the
                // user to tune.
                {
                  kind: 'formationPuzzle',
                  flagPrefix: 'jadeCreekDryingWard',
                  displayName: 'Drying Ward',
                  layout: `
  .    . . . . .
  s1:> . . . . .
  .    . . . . o3:>
  .    . . . . .
  .    . . . . .
                  `,
                  pool: {
                    nodes: [
                      { nodeId: 'mergeCornerLeft', count: 3 },
                      { nodeId: 'mergeCornerRight', count: 3 },
                      { nodeId: 'forkAsymmetricLeft', count: 3 },
                      { nodeId: 'forkAsymmetricRight', count: 3 },
                      { nodeId: 'turnRight', count: 6 },
                      { nodeId: 'turnLeft', count: 6 },
                    ],
                    glyphs: [],
                  },
                  winCondition: [{ glyph: 'o3', minActivated: 1 }],
                  success: [
                    {
                      kind: 'text',
                      text: 'You feel the slab pull cold under your palms as the carving catches, and the seep beneath it slows to a thin trickle and dries to bare rock. The leached qi runs through the carving and into your hands as the ward settles. A pouch of spirit stones sits wedged behind the slab, and you pull it free.',
                    },
                    {
                      kind: 'qi',
                      amount: '' + Math.floor(getBreakthroughQi('pillarCreation', 'Late') * 0.35),
                    },
                    {
                      kind: 'money',
                      amount: '' + getNumericReward(4000, 'pillarCreation', 'Late'),
                    },
                  ],
                  failure: [
                    {
                      kind: 'text',
                      text: 'You feel the carving flicker out under your palms and the seep keeps coming through as bright a green as the creek behind it. You rise and step back to the bank.',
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
      enemy: mireburrowCrocodile,
      intro: [
        {
          kind: 'text',
          text: 'The silt at the creek edge ripples in front of you and what you took for a half-submerged log opens a yellow eye. A long mottled body slides up onto the bank in one slow motion, ridged back arching, jaws parting on a wet rasp of breath, and it lunges.',
        },
      ],
    },
    {
      rarity: 'mundane',
      condition: '1',
      enemy: drinkMadStag,
      intro: [
        {
          kind: 'text',
          text: 'A heavy splash sounds upstream and a huge stag steps out of the water onto the path. Creek water runs from its mouth in a steady stream, its eyes are blown wide and white-rimmed, and the rack of dark antlers lowers toward your chest as it sets one hoof and breaks into a charge.',
        },
      ],
    },
  ],
};
