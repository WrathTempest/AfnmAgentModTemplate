import { lifeFragment } from '../../items/treasure/lifeFragment';
import { EnemyEntity } from '../../../types/entity';
import { Technique } from '../../../types/technique';

import image from '../../../assets/monster/yichanInquisitor.png';
import offensiveImage from '../../../assets/monster/yichanInquisitor-offensive.png';
import hitImage from '../../../assets/monster/yichanInquisitor-hit.png';

import slashIcon from '../../../assets/monster/techniques/attack2.png';
import kickIcon from '../../../assets/monster/techniques/buff7.png';
import blockIcon from '../../../assets/monster/techniques/block3.png';
import cleaveIcon from '../../../assets/monster/techniques/attackBig4.png';
import {
  fragmentOfTheCourt,
  shardOfTheCourt,
  sigilOfTheCourt,
  vestigeOfTheCourt,
} from '../../items/material/fragmentOfTheCourt';
import {
  crystallineScryingMarbles,
  scryingMarbles,
  shimmeringScryingMarbles,
  unblemishedScryingMarbles,
} from '../../items/treasure/mysticalRegion';
import { chromaticShardIV, chromaticShardV, chromaticShardVI } from '../../items/technique/shard';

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

const kick: Technique = {
  name: 'Unbalancing Kick',
  icon: kickIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        icon: kickIcon,
        name: 'Unbalanced',
        stats: { weakness: { value: 30, stat: undefined } },
        stacks: 1,
        canStack: true,
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const guard: Technique = {
  name: 'Guard',
  icon: blockIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
      },
    },
  ],
};

const cleave: Technique = {
  name: 'Unstoppable Cleave',
  icon: cleaveIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 8,
        stat: 'power',
      },
    },
  ],
};

export const yichanInquisitorIII: EnemyEntity = {
  name: 'Yichan Inquisitor (III)',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, slash, slash],
    },
    {
      name: 'guard',
      techniques: [guard, slash, guard, slash, guard],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: scryingMarbles,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanInquisitorIIIGlitch: EnemyEntity = {
  name: 'Yichan Inqu!$itor (III)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'qiCondensation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, slash, slash],
    },
    {
      name: 'guard',
      techniques: [guard, slash, guard, slash, guard],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: scryingMarbles,
      chance: 1,
      amount: 1,
    },
    {
      item: fragmentOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanInquisitorIV: EnemyEntity = {
  name: 'Yichan Inquisitor (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, slash, slash, slash],
    },
    {
      name: 'guard',
      techniques: [guard, guard, slash, guard, slash, guard],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, cleave, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: unblemishedScryingMarbles,
      chance: 1,
      amount: 1,
    },
    {
      item: shardOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanInquisitorIVGlitch: EnemyEntity = {
  name: 'Yichan Inqu!$itor (IV)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, slash, slash, slash],
    },
    {
      name: 'guard',
      techniques: [guard, guard, slash, guard, slash, guard],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, cleave, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: unblemishedScryingMarbles,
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
};

export const yichanInquisitorV: EnemyEntity = {
  name: 'Yichan Inquisitor (V)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'pillarCreation',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, kick, slash, slash, slash],
    },
    {
      name: 'guard',
      techniques: [guard, guard, slash, guard, slash, guard, slash],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, cleave, cleave, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: shimmeringScryingMarbles,
      chance: 1,
      amount: 1,
    },
    {
      item: vestigeOfTheCourt,
      chance: 1,
      amount: 1,
    },
  ],
};

export const yichanInquisitorVGlitch: EnemyEntity = {
  ...yichanInquisitorV,
  name: 'Yichan Inqu!$itor (V)',
  drops: [
    ...yichanInquisitorV.drops,
    {
      item: chromaticShardV,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanInquisitorVI: EnemyEntity = {
  name: 'Yichan Inquisitor (VI)',
  image: image,
  imageScale: 1,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'hard',
  battleLength: 'long',
  shardMult: 0.5,
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack',
      techniques: [kick, slash, slash, kick, slash, slash, slash, kick],
    },
    {
      name: 'guard',
      techniques: [guard, guard, slash, guard, slash, guard, guard, slash],
    },
    {
      name: 'cleave',
      techniques: [guard, kick, slash, slash, guard, cleave, cleave, cleave],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack',
    },
    {
      kind: 'single',
      stance: 'guard',
    },
    {
      kind: 'single',
      stance: 'cleave',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: crystallineScryingMarbles,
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
};

export const yichanInquisitorVIGlitch: EnemyEntity = {
  ...yichanInquisitorVI,
  name: 'Yichan Inqu!$itor (VI)',
  drops: [
    ...yichanInquisitorVI.drops,
    {
      item: chromaticShardVI,
      chance: 0.3,
      amount: 1,
    },
  ],
};

export const yichanInquisitor = [
  yichanInquisitorIII,
  yichanInquisitorIV,
  yichanInquisitorV,
  yichanInquisitorVGlitch,
  yichanInquisitorVI,
  yichanInquisitorVIGlitch,
];
