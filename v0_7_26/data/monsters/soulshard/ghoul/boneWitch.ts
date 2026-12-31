import { lifeFragment } from '../../../items/treasure/lifeFragment';
import { EnemyEntity, Technique } from '../../../../types';
import boneIcon from '../../../../assets/techniques/SummonedBone.png';
import attackIcon from '../../../../assets/monster/techniques/attack1.png';
import blockIcon from '../../../../assets/monster/techniques/block2.png';
import imageAsset from '../../../../assets/monster/BoneWitch.png';
import offensiveImageAsset from '../../../../assets/monster/BoneWitch-offensive.png';
import hitImageAsset from '../../../../assets/monster/BoneWitch-hit.png';

const summonBones: Technique = {
  name: 'Conjure Bones',
  icon: boneIcon,
  type: 'none',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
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
        maxStacks: 8,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.55,
        stat: 'power',
      },
    },
  ],
};

const pointedBones: Technique = {
  name: 'Pointed Bones',
  icon: attackIcon,
  type: 'none',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        scaling: 'Summoned Bone',
      },
    },
  ],
};

const bonePlating: Technique = {
  name: 'Bone Plating',
  icon: blockIcon,
  type: 'none',
  effects: [
    {
      kind: 'temporaryHealth',
      amount: {
        value: 0.3,
        stat: 'power',
        scaling: 'Summoned Bone',
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 0.5,
        stat: 'power',
        scaling: 'Summoned Bone',
      },
    },
  ],
};

export const boneWitch: EnemyEntity = {
  name: 'Bone Witch',
  image: imageAsset,
  hitImage: { image: hitImageAsset, scale: 1 },
  offensiveImage: { image: offensiveImageAsset, scale: 1 },
  imageScale: 1,
  realm: 'lifeFlourishing',
  realmProgress: 'Early',
  difficulty: 'veryhard++',
  battleLength: 'long',
  shardMult: 0,
  stances: [
    {
      name: 'boneMess',
      techniques: [
        summonBones,
        pointedBones,
        pointedBones,
        bonePlating,
        pointedBones,
        bonePlating,
        bonePlating,
        pointedBones,
      ],
    },
  ],
  stanceRotation: [{ kind: 'single', stance: 'boneMess' }],
  rotationOverrides: [],
  drops: [{ item: lifeFragment, amount: 1, chance: 0.5 }],
};
