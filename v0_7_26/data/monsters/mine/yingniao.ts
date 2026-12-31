import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import shriekIcon from '../../../assets/monster/techniques/buff5.png';
import swoopIcon from '../../../assets/monster/techniques/attackBig3.png';
import { shadowMote } from '../../items/material/shadowMote';

import image from '../../../assets/monster/yingniao.png';
import offensiveImage from '../../../assets/monster/yingniao-offensive.png';
import hitImage from '../../../assets/monster/yingniao-hit.png';

const shriek: Technique = {
  name: 'Shriek',
  icon: shriekIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Fear',
        canStack: true,
        stats: {
          weakness: { value: 15, stat: undefined, scaling: 'stacks' },
        },
        icon: shriekIcon,
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 0,
      },
      amount: { value: 1, stat: undefined },
    },
  ],
};

const swoop: Technique = {
  name: 'Swoop',
  icon: swoopIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
      },
    },
  ],
};

export const yingniaoII: EnemyEntity = {
  name: 'Yingniao',
  image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [shriek, swoop, shriek, swoop],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yingniaoIII: EnemyEntity = {
  name: 'Yingniao',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [shriek, swoop, shriek, swoop, swoop],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yingniaoIV: EnemyEntity = {
  name: 'Yingniao',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [shriek, swoop, shriek, swoop, shriek, swoop],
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
      item: shadowMote,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yingniaoV: EnemyEntity = {
  name: 'Yingniao',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [shriek, swoop, shriek, swoop, shriek, swoop, shriek],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [],
};

export const yingniaoVI: EnemyEntity = {
  name: 'Yingniao',
  image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'medium',
  spawnRoar: 'GrowlScreech',
  stances: [
    {
      name: 'attack',
      techniques: [shriek, swoop, shriek, swoop, shriek, swoop, shriek, swoop],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
  ],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
