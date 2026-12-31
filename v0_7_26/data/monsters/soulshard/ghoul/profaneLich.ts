import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { Buff, EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { tr } from '../../../../util/translation';
import boneIcon from '../../../../assets/techniques/SummonedBone.png';
import skeletonIcon from '../../../../assets/techniques/none/SummonSkeleton.png';
import extractIcon from '../../../../assets/techniques/none/ExtractLife.png';
import empowerIcon from '../../../../assets/techniques/none/EmpoweredBody.png';
import assimilateIcon from '../../../../assets/techniques/none/Assimilate.png';
import assaultIcon from '../../../../assets/monster/techniques/attack5.png';
import barrierIcon from '../../../../assets/monster/techniques/buff6.png';
import tempHPIcon from '../../../../assets/monster/techniques/buff10.png';
import imageAsset from '../../../../assets/monster/ProfaneLich.png';
import offensiveImageAsset from '../../../../assets/monster/ProfaneLich-offensive.png';
import hitImageAsset from '../../../../assets/monster/ProfaneLich-hit.png';
import utilityImageAsset from '../../../../assets/monster/ProfaneLich-utility.png';

const summonFlag = 'Summon';

const boneBuff: Buff = {
  name: 'Summoned Bone',
  icon: boneIcon,
  canStack: true,
  combatImage: {
    image: boneIcon,
    position: 'halo',
  },
  stats: {
    protection: {
      value: 10,
      stat: undefined,
      scaling: 'stacks',
    },
  },
  stacks: 1,
  maxStacks: 16,
  afterTechniqueEffects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.1,
        stat: 'power',
        scaling: 'stacks',
      },
    },
  ],
};

const summonSkeleton: Technique = {
  name: 'Summon Skeleton',
  icon: skeletonIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Skeleton',
        icon: skeletonIcon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        combatImage: {
          image: skeletonIcon,
          position: 'guardian',
        },
        flag: summonFlag,
        guardianIntercept: {
          percent: { value: 19, stat: undefined },
          maxHp: { value: 0.8, stat: 'maxhp' },
        },
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.22,
              stat: 'power',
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

const summonGhoul: Technique = {
  name: 'Summon Ghoul',
  icon: skeletonIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Ghoul',
        icon: skeletonIcon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        combatImage: {
          image: skeletonIcon,
          position: 'guardian',
        },
        flag: summonFlag,
        guardianIntercept: {
          percent: { value: 29, stat: undefined },
          maxHp: { value: 0.9, stat: 'maxhp' },
        },
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.3,
              stat: 'power',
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

const conjureBones: Technique = {
  name: 'Conjure Bones',
  icon: boneIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: boneBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

const extractLife: Technique = {
  //debuff
  name: 'Extract Life',
  icon: extractIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffTarget',
      buff: {
        name: 'Enfeebled State',
        icon: extractIcon,
        canStack: true,
        stats: {
          weakness: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
          vulnerability: {
            value: 5,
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

const empoweredBody: Technique = {
  //buff
  name: 'Empowered Body',
  icon: empowerIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Empowered Body',
        icon: empowerIcon,
        canStack: true,
        stats: {
          protection: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
          },
          damageBoost: {
            value: 5,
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

const attack: Technique = {
  name: 'Enraged Assault',
  icon: assaultIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
        scaling: boneBuff.name,
      },
    },
  ],
};

const barrier: Technique = {
  name: 'Protective Coating',
  icon: barrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.8,
        stat: 'power',
        scaling: boneBuff.name,
      },
    },
  ],
};

const tempHealth: Technique = {
  name: 'Reinvigoration',
  icon: tempHPIcon,
  type: 'none',
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.75,
        stat: 'power',
      },
    },
  ],
};

const mergeBones: Technique = {
  name: 'Assimilate',
  icon: assimilateIcon,
  type: 'none',
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.5,
        stat: 'power',
        scaling: boneBuff.name,
      },
    },
    {
      kind: 'consumeSelf',
      buff: boneBuff,
      amount: {
        value: 1,
        stat: undefined,
        scaling: boneBuff.name,
      },
    },
  ],
};

export const profaneLich: EnemyEntity = {
  name: 'Profane Lich',
  displayName: tr('Profane Lich', {}, 'enemy'),
  image: imageAsset,
  utilityImage: { image: utilityImageAsset, scale: 1 },
  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Late',
  difficulty: 'veryhard+++',
  battleLength: 'verylong++',
  shardMult: 0,
  stances: [
    {
      name: 'summonSkeleton',
      techniques: [
        summonSkeleton,
        conjureBones,
        attack,
        barrier,
        barrier,
        attack,
        attack,
        conjureBones,
      ],
    },
    {
      name: 'summonGhoul',
      techniques: [
        summonGhoul,
        conjureBones,
        attack,
        tempHealth,
        tempHealth,
        attack,
        attack,
        conjureBones,
      ],
    },
    {
      name: 'debuffBuff',
      techniques: [
        conjureBones,
        extractLife,
        empoweredBody,
        extractLife,
        empoweredBody,
        barrier,
        attack,
        attack,
      ],
    },
    {
      name: 'standard',
      techniques: [conjureBones, attack, barrier, attack, tempHealth, attack, barrier, barrier],
    },
    {
      name: 'panic',
      techniques: [barrier, tempHealth, barrier, tempHealth, attack, barrier, barrier, mergeBones],
    },
  ],
  stanceRotation: [
    {
      kind: 'single',
      stance: 'standard',
    },
  ],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'summonSkeleton',
      condition: `${flag('Skeleton')} == 0`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'summonGhoul',
      condition: `${flag('Ghoul')} == 0`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'panic',
      condition: `hp < maxhp*0.2`,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
