import { fistVfx } from '../../vfx/techniques/fist';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yinyingGoldwalker.png';
import defensiveImage from '../../../assets/monster/yinyingGoldwalker-defensive.png';
import offensiveImage from '../../../assets/monster/yinyingGoldwalker-offensive.png';
import hitImage from '../../../assets/monster/yinyingGoldwalker-hit.png';
import { Buff } from '../../../types/buff';
import { Technique } from '../../../types/technique';
import { meridianGoldshard } from '../../items/material/meridianGoldshard';

import petrificationIcon from '../../../assets/monster/techniques/buffBig.png';
import crushIcon from '../../../assets/monster/techniques/attack4.png';
import cascadeIcon from '../../../assets/monster/techniques/attackBig3.png';

import gold from '../../../assets/monster/techniques/gold.png';

const goldenPetrificationBuff: Buff = {
  vfx: [fistVfx],
  name: 'Golden Petrification',
  icon: petrificationIcon,
  canStack: true,
  stats: {
    vulnerability: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
    weakness: {
      value: 3,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 60,
        stat: undefined,
      },
    },
  },
  stacks: 1,
  combatImage: {
    position: 'overlay',
    image: gold,
    baseOpacity: 0.1,
    stacksOpacity: 0.075,
  },
};

const crush: Technique = {
  name: 'Crush',
  icon: crushIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.7,
        stat: 'power',
      },
    },
  ],
};

const goldenPetrification: Technique = {
  name: 'Golden Petrification',
  icon: petrificationIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: goldenPetrificationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const goldenCascade: Technique = {
  name: 'Golden Cascade',
  icon: cascadeIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
  ],
};

export const yinyingGoldwalker: EnemyEntity = {
  name: 'Yinying Goldwalker',
  image: image,
  defensiveImage: { image: defensiveImage },
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.6,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard',
  battleLength: 'verylong',
  spawnRoar: 'GrowlMinotaur',
  stances: [
    {
      name: 'attack1',
      techniques: [goldenPetrification, crush, crush, crush],
    },
    {
      name: 'attack2',
      techniques: [goldenPetrification, crush, crush, goldenCascade],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: meridianGoldshard,
      chance: 1,
      amount: 1,
    },
  ],
};
