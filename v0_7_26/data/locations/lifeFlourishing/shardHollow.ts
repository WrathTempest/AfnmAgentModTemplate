import memoryFormationEmblemIcon from '../../../assets/ui/location/buildings/memory-formation.png';
import shardHollowSceneImage from '../../../assets/locations/isometric/shardHollow.jpg';
import { GameLocation } from '../../../types/location';

import bg from '../../../assets/locations/bg/ShardHollow.png';
import icon from '../../../assets/locations/icon/ShardHollow.png';
import { ancientYumao } from '../../monsters/lifeFlourishing/ancientYumao';
import { shroudLinghuang } from '../../monsters/lifeFlourishing/shroudLinghuang';
import { fractureShujing } from '../../monsters/lifeFlourishing/fractureShujing';
import { monolithTianshan } from '../../monsters/lifeFlourishing/monolithTianshan';
import { yanshiYunShardConfig } from '../../soulShardDelve/yanshiYunShard';
import { shardHollowName } from '../locationNames';
import { memoryEssence } from '../../life/essence/memoryEssence';
import { memoryFormationComplete, memoryFormationLastCollected } from '../../quests/questFlags';

export const shardHollow: GameLocation = {
  locationArt: shardHollowSceneImage,
  name: shardHollowName,
  battleArena: 'fallenStarRubble',
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  description:
    'A chamber beneath the pale ruins of the island, its floor the same pale stone as the oldest ruins above. Dense black roots press through the ceiling from the shard above and spread along the carved lines already there, outlining the distortion in the air dominating the center of the room.',
  image: bg,
  icon: icon,
  screenEffect: 'dust',
  music: 'YanshiYun',
  ambience: 'Crypt',
  position: { x: 4333, y: -2979 },
  size: 'tiny',
  unlocks: [],
  buildings: [
    {
      kind: 'soulShardDelve',
      delveKey: yanshiYunShardConfig.key,
      condition: '1',
    
      position: { x: 0.5850767563257628, y: 0.8224217455555056 },
},
    {
      kind: 'custom',
      name: 'The Memory Formation',
      // NOTE: placeholder art, reuses the Memory Essence item icon until bespoke art exists.
      icon: memoryFormationEmblemIcon,
      condition: memoryFormationComplete,
      // The restored working condenses 3 Memory Essence per month. Collecting grants the
      // full accrual since the last collection (stamped at quest completion) and restamps.
      eventSteps: [
        {
          kind: 'conditional',
          branches: [
            {
              condition: `month - ${memoryFormationLastCollected} >= 1`,
              children: [
                {
                  kind: 'text',
                  text: 'The formation has continued working whilst you were away. You gather the violet beads it has condensed in that time, each one cold and solid and humming with power, and fold them into your palm.',
                },
                {
                  kind: 'addItem',
                  item: { name: memoryEssence.name },
                  amount: `month - ${memoryFormationLastCollected}`,
                },
                {
                  kind: 'flag',
                  flag: memoryFormationLastCollected,
                  value: 'month',
                  global: true,
                },
              ],
            },
            {
              condition: '1',
              children: [
                {
                  kind: 'text',
                  text: 'You find only a thread of light at the centre, not yet hardened into a single bead. You will have to come back after more time has passed for it to work.',
                },
              ],
            },
          ],
        },
      ],
    
      position: { x: 0.31, y: 0.615 },
},
  ],

  enemies: [],
  events: [],
  mapEvents: [
    {
      name: '' + ancientYumao.displayName,
      realm: 'lifeFlourishing',
      condition: '1',
      image: ancientYumao.image,
      persist: 2,
      cooldown: { min: 6, max: 12 },
      event: [
        {
          kind: 'text',
          text: 'The roots threading through the ceiling go taut all at once, and the wrongness pressing at the back of your skull builds to a pressure behind your eyes before the <shard>shard</shard> tears wider. Something forces through the gap with its six wings folded flat against its body, and the moment it clears the tear they snap open, the downdraft striking you hard enough that you have to plant your feet. The landing runs through the floor and up through your soles, and it straightens to its full height, all six wings spreading as it turns toward you.',
        },
        {
          kind: 'combat',
          enemies: [ancientYumao],
          victory: [
            {
              kind: 'text',
              text: 'It folds at the wings and drops, the sound of the impact ringing through the chamber before the silence closes back in.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The force of it drives you back and you pull clear before the wings close the gap.',
            },
          ],
        },
      ],
    },
    {
      name: shroudLinghuang.name,
      realm: 'lifeFlourishing',
      condition: '1',
      image: shroudLinghuang.image,
      persist: 2,
      cooldown: { min: 6, max: 12 },
      event: [
        {
          kind: 'text',
          text: 'The roots overhead go slack without warning, and the pressure at the back of your skull shifts before the <shard>shard</shard> parts along its edges, thread spilling from the gap and anchoring to the carved walls on both sides. The creature follows through after, drawing more thread from its body as it settles into the center of the room and its gaze finds you.',
        },
        {
          kind: 'combat',
          enemies: [shroudLinghuang],
          victory: [
            {
              kind: 'text',
              text: 'The threads slacken with it and fall, pooling on the pale stone in tangled heaps.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The threads close from every direction and you pull back through the stairway before the last gap shuts.',
            },
          ],
        },
      ],
    },
    {
      name: fractureShujing.name,
      realm: 'lifeFlourishing',
      condition: '1',
      image: fractureShujing.image,
      persist: 2,
      cooldown: { min: 6, max: 12 },
      event: [
        {
          kind: 'text',
          text: 'The carved lines on the floor begin to vibrate first, the frequency carrying up through the soles of your feet before the <shard>shard</shard> floods with light and something crystalline forces through it, its panels scattering that light across the pale stone walls in shifting patterns as it lands and its plates begin to cycle.',
        },
        {
          kind: 'combat',
          enemies: [fractureShujing],
          victory: [
            {
              kind: 'text',
              text: 'The crystalline form goes still and the vibration fades, the pale stone floor falling quiet beneath your feet.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The resonance builds past what you can hold and you pull back through the stairway before it reaches your bones.',
            },
          ],
        },
      ],
    },
    {
      name: monolithTianshan.name,
      realm: 'lifeFlourishing',
      condition: '1',
      image: monolithTianshan.image,
      persist: 2,
      cooldown: { min: 6, max: 12 },
      event: [
        {
          kind: 'text',
          text: 'The roots threading through the ceiling shudder and a deep vibration starts in the floor beneath you, carrying up through your feet before the <shard>shard</shard> tears wider under something forcing through from the far side. A stone form pushes into the chamber, its orbiting stones pulled tight against its body to fit the gap, and as they clear the tear they spread back into their arcs, the impact of its landing running up through the floor and into your soles.',
        },
        {
          kind: 'combat',
          enemies: [monolithTianshan],
          victory: [
            {
              kind: 'text',
              text: 'The orbiting stones lose their arcs as the great form drops, striking the pale stone around it as the chamber goes quiet.',
            },
          ],
          defeat: [
            {
              kind: 'text',
              text: 'The weight becomes too much and you pull back through the stairway before it closes.',
            },
          ],
        },
      ],
    },
  ],

  worldMap: { generation: 'ignore' },
};
