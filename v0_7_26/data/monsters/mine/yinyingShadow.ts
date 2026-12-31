import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/yinyingShadow.png';
import offensiveImage from '../../../assets/monster/yinyingShadow-offensive.png';
import hitImage from '../../../assets/monster/yinyingShadow-hit.png';
import attackImg from '../../../assets/monster/techniques/attack1.png';
import { Technique } from '../../../types/technique';
import { shadowMote } from '../../items/material/shadowMote';

const attack: Technique = {
  name: 'Attack',
  icon: attackImg,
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

export const yinyingShadowII: EnemyEntity = {
  name: 'Yinying Shadow',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 0.7,
  realm: 'meridianOpening',
  realmProgress: 'Early',
  shardMult: 0.3,
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack, attack],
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

export const yinyingShadowIII: EnemyEntity = {
  name: 'Yinying Shadow',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  shardMult: 0.3,
  difficulty: 'medium',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack, attack, attack],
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

export const yinyingShadowIV: EnemyEntity = {
  name: 'Yinying Shadow',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  shardMult: 0.3,
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack, attack, attack, attack],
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

export const yinyingShadowV: EnemyEntity = {
  name: 'Yinying Shadow',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  shardMult: 0.3,
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack, attack, attack, attack, attack],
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

export const yinyingShadowVI: EnemyEntity = {
  name: 'Yinying Shadow',
  image: image,
  imageScale: 0.7,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  shardMult: 0.3,
  difficulty: 'hard',
  battleLength: 'medium',
  spawnRoar: 'GrowlGrind',
  stances: [
    {
      name: 'attack',
      techniques: [attack, attack, attack, attack, attack, attack, attack, attack],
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
