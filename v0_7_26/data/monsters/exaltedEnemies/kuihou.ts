import { Buff, EnemyEntity, Technique } from '../../../types';
import lizardImage from '../../../assets/monster/kuihou.png';
import offensiveImage from '../../../assets/monster/kuihou-offensive.png';
import hitImage from '../../../assets/monster/kuihou-hit.png';
import { spiritCoreMap } from '../../items/material/spiritCore';
import { crystallizedQi } from '../../items/material/crystallizedQi';
import { gallbladder } from '../../items/material/gallbladder';
import { hardScale } from '../../items/material/scale';
import scaleIcon from '../../../assets/monster/techniques/block2.png';
import poisonIcon from '../../../assets/monster/techniques/buff4.png';
import poisonBreathIcon from '../../../assets/monster/techniques/attackBig3.png';
import scaleBurstIcon from '../../../assets/monster/techniques/attackBig2.png';
import biteIcon from '../../../assets/monster/techniques/attack5.png';
import constrictIcon from '../../../assets/monster/techniques/attack2.png';
import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { flag } from '../../../util/flag';

//4 abilites per stance

const toughenedScales: Buff = {
  name: 'Toughened Scales',
  icon: scaleIcon,
  canStack: true,
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 70,
        stat: undefined,
      },
    },
  },
  stacks: 0,
};

const snakeVenom: Buff = {
  name: 'Snake Venom',
  icon: poisonIcon,
  canStack: true,
  stats: {
    weakness: {
      value: 7,
      stat: undefined,
      scaling: 'stacks',
      max: {
        value: 30,
        stat: undefined,
      },
    },
  },
  beforeTechniqueEffects: [
    {
      kind: 'damageSelf',
      amount: {
        value: Math.floor(getFlatHealth('meridianOpening', 'Late', 0.01)),
        stat: undefined,
      },
    },
  ],
  onRoundEffects: [
    {
      kind: 'add',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  stacks: 0,
};

const bulkUp: Technique = {
  name: 'Bulk Up',
  icon: scaleIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: toughenedScales,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const acidSpit: Technique = {
  name: 'Acid Spit',
  icon: poisonBreathIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: snakeVenom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const scaleBurst: Technique = {
  name: 'Scale Burst',
  icon: scaleBurstIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.11,
        stat: 'power',
        scaling: toughenedScales.name,
      },
    },
  ],
};

const visciousBite: Technique = {
  name: 'Viscious Bite',
  icon: biteIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.9,
        stat: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: snakeVenom,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const constrict: Technique = {
  name: 'Constrict',
  icon: constrictIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
      },
    },
  ],
};

export const kuihou: EnemyEntity = {
  name: `Kuihou`,
  image: lizardImage,
  offensiveImage: { image: offensiveImage },
  hitImage: { image: hitImage },
  imageScale: 1,
  realm: 'meridianOpening',
  realmProgress: 'Late',
  difficulty: 'veryhard+',
  battleLength: 'verylong',
  stances: [
    {
      name: 'Eying Prey',
      techniques: [bulkUp, bulkUp, constrict, visciousBite],
    },
    {
      name: 'Poison Onslaught',
      techniques: [constrict, visciousBite, acidSpit, acidSpit],
    },
    {
      name: 'Last Resort',
      techniques: [bulkUp, bulkUp, bulkUp, scaleBurst],
    },
  ],
  puppetStances: {
    qiCondensation: [
      { name: 'Eying Prey', techniques: [bulkUp, bulkUp, constrict, constrict, visciousBite] },
      {
        name: 'Poison Onslaught',
        techniques: [constrict, visciousBite, acidSpit, visciousBite, acidSpit],
      },
      { name: 'Last Resort', techniques: [bulkUp, bulkUp, bulkUp, bulkUp, scaleBurst] },
    ],
    coreFormation: [
      {
        name: 'Eying Prey',
        techniques: [bulkUp, bulkUp, constrict, constrict, bulkUp, visciousBite],
      },
      {
        name: 'Poison Onslaught',
        techniques: [constrict, visciousBite, acidSpit, visciousBite, acidSpit, acidSpit],
      },
      { name: 'Last Resort', techniques: [bulkUp, bulkUp, bulkUp, bulkUp, bulkUp, scaleBurst] },
    ],
    pillarCreation: [
      {
        name: 'Eying Prey',
        techniques: [bulkUp, bulkUp, constrict, constrict, bulkUp, visciousBite, visciousBite],
      },
      {
        name: 'Poison Onslaught',
        techniques: [
          constrict,
          visciousBite,
          acidSpit,
          visciousBite,
          acidSpit,
          constrict,
          acidSpit,
        ],
      },
      {
        name: 'Last Resort',
        techniques: [bulkUp, bulkUp, bulkUp, bulkUp, bulkUp, scaleBurst, scaleBurst],
      },
    ],
    lifeFlourishing: [
      {
        name: 'Eying Prey',
        techniques: [
          bulkUp,
          bulkUp,
          constrict,
          constrict,
          bulkUp,
          visciousBite,
          constrict,
          visciousBite,
        ],
      },
      {
        name: 'Poison Onslaught',
        techniques: [
          constrict,
          visciousBite,
          acidSpit,
          visciousBite,
          acidSpit,
          constrict,
          visciousBite,
          acidSpit,
        ],
      },
      {
        name: 'Last Resort',
        techniques: [bulkUp, bulkUp, bulkUp, bulkUp, bulkUp, scaleBurst, bulkUp, scaleBurst],
      },
    ],
    worldShaping: [
      {
        name: 'Eying Prey',
        techniques: [
          bulkUp,
          bulkUp,
          constrict,
          constrict,
          bulkUp,
          visciousBite,
          constrict,
          bulkUp,
          visciousBite,
        ],
      },
      {
        name: 'Poison Onslaught',
        techniques: [
          constrict,
          visciousBite,
          acidSpit,
          visciousBite,
          acidSpit,
          constrict,
          visciousBite,
          acidSpit,
          acidSpit,
        ],
      },
      {
        name: 'Last Resort',
        techniques: [
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          scaleBurst,
          bulkUp,
          bulkUp,
          scaleBurst,
        ],
      },
    ],
    innerGenesis: [
      {
        name: 'Eying Prey',
        techniques: [
          bulkUp,
          bulkUp,
          constrict,
          constrict,
          bulkUp,
          visciousBite,
          constrict,
          bulkUp,
          visciousBite,
          visciousBite,
        ],
      },
      {
        name: 'Poison Onslaught',
        techniques: [
          constrict,
          visciousBite,
          acidSpit,
          visciousBite,
          acidSpit,
          constrict,
          visciousBite,
          acidSpit,
          constrict,
          acidSpit,
        ],
      },
      {
        name: 'Last Resort',
        techniques: [
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          scaleBurst,
          bulkUp,
          bulkUp,
          scaleBurst,
          scaleBurst,
        ],
      },
    ],
    soulAscension: [
      {
        name: 'Eying Prey',
        techniques: [
          bulkUp,
          bulkUp,
          constrict,
          constrict,
          bulkUp,
          visciousBite,
          constrict,
          bulkUp,
          visciousBite,
          constrict,
          visciousBite,
        ],
      },
      {
        name: 'Poison Onslaught',
        techniques: [
          constrict,
          visciousBite,
          acidSpit,
          visciousBite,
          acidSpit,
          constrict,
          visciousBite,
          acidSpit,
          constrict,
          visciousBite,
          acidSpit,
        ],
      },
      {
        name: 'Last Resort',
        techniques: [
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          bulkUp,
          scaleBurst,
          bulkUp,
          bulkUp,
          scaleBurst,
          bulkUp,
          scaleBurst,
        ],
      },
    ],
  },
  stanceRotation: [
    { kind: 'single', stance: 'Eying Prey' },
    { kind: 'single', stance: 'Poison Onslaught' },
    { kind: 'single', stance: 'Last Resort' },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      condition: `${flag(toughenedScales.name)} <= 3`,
      stance: 'Eying Prey',
    },
    {
      kind: 'single',
      condition: `${flag(toughenedScales.name)} <= 6`,
      stance: 'Poison Onslaught',
    },
    {
      kind: 'single',
      condition: `${flag(toughenedScales.name)} >= 6`,
      stance: 'Last Resort',
      repeatable: true,
    },
  ],
  drops: [
    {
      item: spiritCoreMap.meridianOpening,
      amount: 1,
      chance: 1,
    },
    {
      item: crystallizedQi,
      amount: 1,
      chance: 1,
    },
    {
      item: gallbladder,
      amount: 1,
      chance: 1,
    },
    {
      item: hardScale,
      amount: 3,
      chance: 1,
    },
  ],
};
