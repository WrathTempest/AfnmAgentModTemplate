import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import skeletonIcon from '../../../../assets/techniques/none/SummonSkeleton.png';
import spiritIcon from '../../../../assets/techniques/none/SummonSpirit.png';
import assaultIcon from '../../../../assets/monster/techniques/attack5.png';
import barrierIcon from '../../../../assets/monster/techniques/buff6.png';
import imageAsset from '../../../../assets/monster/SpectralThanaturge.png';
import offensiveImageAsset from '../../../../assets/monster/SpectralThanaturge-offensive.png';
import hitImageAsset from '../../../../assets/monster/SpectralThanaturge-hit.png';

const summonedFlag = 'Undead Summon';

const raiseSpirit: Technique = {
  name: 'Raise Spirit',
  icon: spiritIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Spirit',
        icon: spiritIcon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        combatImage: {
          image: spiritIcon,
          position: 'guardian',
        },
        flag: summonedFlag,
        guardianIntercept: {
          percent: { value: 5, stat: undefined },
          maxHp: { value: 0.25, stat: 'maxhp' },
        },
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.2,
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

const raiseSkeleton: Technique = {
  name: 'Raise Skeleton',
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
        flag: summonedFlag,
        guardianIntercept: {
          percent: { value: 11, stat: undefined },
          maxHp: { value: 0.35, stat: 'maxhp' },
        },
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.14,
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

const raiseGhoul: Technique = {
  name: 'Raise Ghoul',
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
        flag: summonedFlag,
        guardianIntercept: {
          percent: { value: 19, stat: undefined },
          maxHp: { value: 0.8, stat: 'maxhp' },
        },
        afterTechniqueEffects: [
          {
            kind: 'damage',
            amount: {
              value: 0.18,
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

const assault: Technique = {
  name: 'Undead Assault',
  icon: assaultIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.3,
        stat: 'power',
        scaling: summonedFlag,
      },
    },
  ],
};

const bodyShield: Technique = {
  name: 'Body Shield',
  icon: barrierIcon,
  type: 'none',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.1,
        stat: 'power',
        scaling: summonedFlag,
      },
    },
  ],
};

export const spectralThanaturge: EnemyEntity = {
  name: 'Spectral Thanaturge',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'raiseSpirit',
      techniques: [
        raiseSpirit,
        bodyShield,
        bodyShield,
        assault,
        assault,
        bodyShield,
        assault,
        bodyShield,
      ],
    },
    {
      name: 'raiseSkeleton',
      techniques: [
        raiseSkeleton,
        bodyShield,
        bodyShield,
        assault,
        assault,
        bodyShield,
        assault,
        bodyShield,
      ],
    },
    {
      name: 'raiseGhoul',
      techniques: [
        raiseGhoul,
        bodyShield,
        bodyShield,
        assault,
        assault,
        bodyShield,
        assault,
        bodyShield,
      ],
    },
    {
      name: 'standard',
      techniques: [
        assault,
        bodyShield,
        bodyShield,
        assault,
        assault,
        bodyShield,
        assault,
        bodyShield,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'standard' }],
  rotationOverrides: [
    {
      kind: 'single',
      stance: 'raiseSpirit',
      condition: `${flag('Spirit')} == 0`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'raiseSkeleton',
      condition: `${flag('Skeleton')} == 0`,
      repeatable: true,
    },
    {
      kind: 'single',
      stance: 'raiseGhoul',
      condition: `${flag('Ghoul')} == 0`,
      repeatable: true,
    },
  ],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
