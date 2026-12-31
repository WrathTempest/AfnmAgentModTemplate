import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/zhangai.png';
import offensiveImage from '../../../assets/monster/zhangai-offensive.png';
import hitImage from '../../../assets/monster/zhangai-hit.png';
import slashIcon from '../../../assets/monster/techniques/attack1.png';
import {
  crystallineZhangaiSigilFragment,
  shimmeringZhangaiSigilFragment,
  unblemishedZhangaiSigilFragment,
  zhangaiSigilFragment,
} from '../../items/treasure/mysticalRegion';

const slash: Technique = {
  name: 'Slash',
  icon: slashIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

export const zhangaiIII: EnemyEntity = {
  name: 'Zhangai (III)',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [slash, slash, slash, slash, slash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: zhangaiSigilFragment,
      chance: 1,
      amount: 1,
    },
  ],
};

export const zhangaiIV: EnemyEntity = {
  name: 'Zhangai (IV)',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [slash, slash, slash, slash, slash, slash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: unblemishedZhangaiSigilFragment,
      chance: 1,
      amount: 1,
    },
  ],
};

export const zhangaiV: EnemyEntity = {
  name: 'Zhangai (V)',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [slash, slash, slash, slash, slash, slash, slash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shimmeringZhangaiSigilFragment,
      chance: 1,
      amount: 1,
    },
  ],
};

export const zhangaiVI: EnemyEntity = {
  name: 'Zhangai (VI)',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  shardMult: 0,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [slash, slash, slash, slash, slash, slash, slash, slash],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: crystallineZhangaiSigilFragment,
      chance: 1,
      amount: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
};

export const zhangai = [zhangaiIII, zhangaiIV, zhangaiV, zhangaiVI];
