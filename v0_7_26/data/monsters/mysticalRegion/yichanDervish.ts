import { lifeFragment } from '../../items/treasure/lifeFragment';
import whirlingIcon from '../../../assets/monster/techniques/buff3.png';
import cutIcon from '../../../assets/monster/techniques/attack4.png';
import { Buff } from '../../../types/buff';
import { EnemyEntity } from '../../../types/entity';
import image from '../../../assets/monster/yichanDervish.png';
import offensiveImage from '../../../assets/monster/yichanDervish-offensive.png';
import hitImage from '../../../assets/monster/yichanDervish-hit.png';

import { Technique } from '../../../types/technique';
import { tr } from '../../../util/translation';
import {
  fragmentOfTheCourt,
  shardOfTheCourt,
  sigilOfTheCourt,
  vestigeOfTheCourt,
} from '../../items/material/fragmentOfTheCourt';
import {
  crystallineDervishWhetstone,
  dervishWhetstone,
  shimmeringDervishWhetstone,
  unblemishedDervishWhetstone,
} from '../../items/treasure/mysticalRegion';
import { chromaticShardIV, chromaticShardV, chromaticShardVI } from '../../items/technique/shard';

const whirlingBlade: Buff = {
  name: 'Whirling Blade',
  icon: whirlingIcon,
  canStack: false,
  tooltip: 'Gain <num>0.75%</num> weakness for every <num>1%</num> Health lost.',
  stats: {
    weakness: {
      value: 75,
      stat: undefined,
      eqn: '1-(hp/maxhp)',
    },
  },
  stacks: 1,
};

const cut: Technique = {
  name: 'Cut',
  displayName: tr('Cut', undefined, 'technique'),
  icon: cutIcon,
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

export const yichanDervishIII: EnemyEntity = {
  name: 'Yichan Dervish (III)',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut],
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
      item: dervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishIIIGlitch: EnemyEntity = {
  name: 'Yichan D()vish (III)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut],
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
      item: dervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishIV: EnemyEntity = {
  name: 'Yichan Dervish (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut, cut],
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
      item: unblemishedDervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishIVGlitch: EnemyEntity = {
  name: 'Yichan D()vish (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut, cut],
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
      item: unblemishedDervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
    {
      item: chromaticShardIV,
      chance: 0.3,
      amount: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishV: EnemyEntity = {
  name: 'Yichan Dervish (V)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut, cut, cut],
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
      item: shimmeringDervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishVGlitch: EnemyEntity = {
  ...yichanDervishV,
  name: 'Yichan D()vish (V)',
  rotationOverrides: [],
  drops: [
    ...yichanDervishV.drops,
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanDervishVI: EnemyEntity = {
  name: 'Yichan Dervish (VI)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'mediumhard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [cut, cut, cut, cut, cut, cut, cut, cut],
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
      item: crystallineDervishWhetstone,
      chance: 1,
      amount: 1,
    },
    {
      item: sigilOfTheCourt,
      chance: 1,
      amount: 1,
    },
    { item: lifeFragment, amount: 1, chance: 0.5 },
  ],
  spawnCondition: {
    hpMult: 1,
    buffs: [{ ...whirlingBlade }],
  },
};

export const yichanDervishVIGlitch: EnemyEntity = {
  ...yichanDervishVI,
  name: 'Yichan D()vish (VI)',
  rotationOverrides: [],
  drops: [
    ...yichanDervishVI.drops,
    {
      item: chromaticShardVI,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanDervish = [
  yichanDervishIII,
  yichanDervishIV,
  yichanDervishV,
  yichanDervishVGlitch,
  yichanDervishVI,
  yichanDervishVIGlitch,
];
