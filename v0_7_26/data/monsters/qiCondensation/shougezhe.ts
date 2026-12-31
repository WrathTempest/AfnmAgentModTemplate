import { EnemyEntity } from '../../../types/entity';

import image from '../../../assets/monster/shougezhe.png';
import offensiveImage from '../../../assets/monster/shougezhe-offensive.png';
import hitImage from '../../../assets/monster/shougezhe-hit.png';
import { Technique } from '../../../types/technique';
import { Buff } from '../../../types/buff';

import weakImg from '../../../assets/monster/techniques/buff5.png';
import vulnerableImg from '../../../assets/monster/techniques/buff8.png';
import attackImg from '../../../assets/monster/techniques/attack3.png';
import finaleImg from '../../../assets/monster/techniques/attackBig2.png';
import { congealedBloodDrop } from '../../items/material/congealedBloodDrop';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { congealedSoulQi } from '../../items/treasure/congealedSoulQi';

const weakSoul: Buff = {
  name: 'Weak Soul',
  icon: weakImg,
  canStack: true,
  stats: {
    weakness: {
      value: 30,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const vulnerableSoul: Buff = {
  name: 'Vulnerable Soul',
  icon: vulnerableImg,
  canStack: true,
  stats: {
    vulnerability: {
      value: 30,
      stat: undefined,
    },
  },
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const attack: Technique = {
  name: 'Strike',
  icon: attackImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
      },
    },
  ],
};

const final1: Technique = {
  name: 'Weaken Soul',
  icon: weakImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: weakSoul,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const final2: Technique = {
  name: 'Break Soul',
  icon: vulnerableImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: vulnerableSoul,
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
};

const final3: Technique = {
  name: 'Destroy Soul',
  icon: finaleImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 4,
        stat: 'power',
      },
    },
  ],
};

export const shougezhe: EnemyEntity = {
  name: 'Shougezhe',
  image: image,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1.2,
  realm: 'qiCondensation',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'attack1',
      techniques: [attack, attack, attack, attack, final1],
    },
    {
      name: 'attack2',
      techniques: [attack, attack, attack, attack, final2],
    },
    {
      name: 'attack3',
      techniques: [attack, attack, attack, attack, final3],
    },
  ],
  puppetStances: {
    coreFormation: [
      { name: 'attack1', techniques: [attack, attack, attack, attack, attack, final1] },
      { name: 'attack2', techniques: [attack, attack, attack, attack, attack, final2] },
      { name: 'attack3', techniques: [attack, attack, attack, attack, attack, final3] },
    ],
    pillarCreation: [
      { name: 'attack1', techniques: [attack, attack, attack, attack, attack, attack, final1] },
      { name: 'attack2', techniques: [attack, attack, attack, attack, attack, attack, final2] },
      { name: 'attack3', techniques: [attack, attack, attack, attack, attack, attack, final3] },
    ],
    lifeFlourishing: [
      {
        name: 'attack1',
        techniques: [attack, attack, attack, attack, attack, attack, final1, final1],
      },
      {
        name: 'attack2',
        techniques: [attack, attack, attack, attack, attack, attack, final2, final2],
      },
      {
        name: 'attack3',
        techniques: [attack, attack, attack, attack, attack, attack, final3, final3],
      },
    ],
    worldShaping: [
      {
        name: 'attack1',
        techniques: [attack, attack, attack, attack, attack, attack, final1, attack, final1],
      },
      {
        name: 'attack2',
        techniques: [attack, attack, attack, attack, attack, attack, final2, attack, final2],
      },
      {
        name: 'attack3',
        techniques: [attack, attack, attack, attack, attack, attack, final3, attack, final3],
      },
    ],
    innerGenesis: [
      {
        name: 'attack1',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final1,
          attack,
          attack,
          final1,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final2,
          attack,
          attack,
          final2,
        ],
      },
      {
        name: 'attack3',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final3,
          attack,
          attack,
          final3,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'attack1',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final1,
          attack,
          attack,
          final1,
          final1,
        ],
      },
      {
        name: 'attack2',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final2,
          attack,
          attack,
          final2,
          final2,
        ],
      },
      {
        name: 'attack3',
        techniques: [
          attack,
          attack,
          attack,
          attack,
          attack,
          attack,
          final3,
          attack,
          attack,
          final3,
          final3,
        ],
      },
    ],
  },
  stanceRotation: [
    {
      kind: 'single',
      stance: 'attack1',
    },
    {
      kind: 'single',
      stance: 'attack2',
    },
    {
      kind: 'single',
      stance: 'attack3',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 6,
    },
    {
      item: spiritCoreMap.qiCondensation,
      chance: 1,
      amount: 1,
    },
    {
      item: congealedBloodDrop,
      chance: 1,
      amount: 1,
    },
  ],
};

// Enhanced techniques for Pillar Creation level
const rendingStrike: Technique = {
  name: 'Rending Strike',
  icon: attackImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: vulnerableSoul,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const decimateSoul: Technique = {
  name: 'Decimate Soul',
  icon: weakImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 2.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: weakSoul,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const shatterSoul: Technique = {
  name: 'Shatter Soul',
  icon: vulnerableImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3.5,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: vulnerableSoul,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
};

const annihilateSoul: Technique = {
  name: 'Annihilate Soul',
  icon: finaleImg,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 5,
        stat: 'power',
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: weakSoul.name,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: vulnerableSoul.name,
      },
    },
  ],
};

// Enhanced Shougezhe (Pillar Creation level)
export const enhancedShougezhe: EnemyEntity = {
  name: 'Enhanced Shougezhe',
  image: image,
  imageScale: 1.2,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  realm: 'coreFormation',
  realmProgress: 'Late',
  difficulty: 'veryhard++++',
  battleLength: 'verylong+++',
  spawnRoar: 'GrowlDrone',
  stances: [
    {
      name: 'enhanced_attack1',
      techniques: [attack, rendingStrike, attack, rendingStrike, attack, decimateSoul],
    },
    {
      name: 'enhanced_attack2',
      techniques: [rendingStrike, attack, rendingStrike, attack, rendingStrike, shatterSoul],
    },
    {
      name: 'enhanced_attack3',
      techniques: [attack, rendingStrike, attack, rendingStrike, attack, annihilateSoul],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'enhanced_attack1',
    },
    {
      kind: 'single',
      stance: 'enhanced_attack2',
    },
    {
      kind: 'single',
      stance: 'enhanced_attack3',
    },
  ],
  rotationOverrides: [],
  drops: [
    {
      item: congealedSoulQi,
      chance: 1,
      amount: 10,
    },
    {
      item: spiritCoreMap.coreFormation,
      chance: 1,
      amount: 1,
    },
    {
      item: congealedBloodDrop,
      chance: 1,
      amount: 2,
    },
  ],
};
