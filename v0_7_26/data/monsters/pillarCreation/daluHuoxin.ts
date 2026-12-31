import { EnemyEntity, Technique } from '../../../types';
import { orichalcumIngot } from '../../items/material/orichalcumIngot';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { pillarFragment } from '../../items/treasure/pillarFragment';
import image from '../../../assets/monster/DaluHuoxin.png';
import offensiveImage from '../../../assets/monster/DaluHuoxin-offensive.png';
import hitImage from '../../../assets/monster/DaluHuoxin-hit.png';
import lavaFlingIcon from '../../../assets/monster/techniques/attack1.png';
import unrelentingHeatIcon from '../../../assets/monster/techniques/buff1.png';
import overflowingHeatIcon from '../../../assets/monster/techniques/buff2.png';
import stiflingHeatIcon from '../../../assets/monster/techniques/buff3.png';
import lavaReplenishIcon from '../../../assets/monster/techniques/buffBig.png';

const lavaFling: Technique = {
  name: 'Fling Lava',
  icon: lavaFlingIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
  ],
};

const unrelentingHeat: Technique = {
  name: 'Unrelenting Heat',
  icon: unrelentingHeatIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Overflowing Heat',
        icon: overflowingHeatIcon,
        canStack: true,
        stats: {
          maxhp: {
            value: 0.01,
            stat: 'maxhp',
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Stifling Heat',
        icon: stiflingHeatIcon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const lavaReplenish: Technique = {
  name: 'Lava Replenish',
  icon: lavaReplenishIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 0.02,
        stat: 'maxhp',
      },
    },
  ],
};

export const daluHuoxin: EnemyEntity = {
  name: 'Dalu Huoxin',
  image,
  offensiveImage: { image: offensiveImage }, // this guy a LAVA MASS
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'pillarCreation',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'medium',
  stances: [
    {
      name: `buildBuff`,
      techniques: [
        lavaFling,
        unrelentingHeat,
        unrelentingHeat,
        lavaFling,
        lavaFling,
        lavaReplenish,
        lavaFling,
      ],
    },
    {
      name: 'turtle',
      techniques: [
        lavaReplenish,
        lavaReplenish,
        lavaReplenish,
        lavaFling,
        lavaFling,
        lavaReplenish,
        unrelentingHeat,
      ],
    },
    {
      name: 'damage',
      techniques: [
        unrelentingHeat,
        lavaFling,
        lavaFling,
        lavaFling,
        lavaFling,
        lavaFling,
        lavaReplenish,
      ],
    },
  ], //7 moves
  stanceRotation: [
    {
      kind: 'random',
      stances: ['buildBuff', 'damage'],
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'turtle',
      condition: `hp/maxhp < 0.2`,
    },
  ],
  spawnRoar: 'GrowlBark', //come back and change these per creature
  drops: [
    {
      item: pillarFragment,
      amount: 1,
      chance: 0.7,
    },
    {
      item: orichalcumIngot,
      amount: 1,
      chance: 0.4,
    },
    {
      item: spiritCoreMap.pillarCreation,
      amount: 1,
      chance: 0.2,
    },
  ],
};
