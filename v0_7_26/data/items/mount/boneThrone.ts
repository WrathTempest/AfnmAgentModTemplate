import { Buff, MountItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getMountSpeed } from '../../../util/getMountSpeed';
import bones from '../../../assets/techniques/SummonedBone.png';
import iconAsset from '../../../assets/item/mount/BoneThrone.png';

const mountBuff: Buff = {
  name: 'Conjure Bones',
  icon: bones,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Conjured Bone',
        icon: bones,
        canStack: true,
        stats: undefined,
        stacks: 1,
        maxStacks: 20,
        combatImage: {
          image: bones,
          position: 'halo',
        },
        onRoundStartEffects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.1,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const mountBuffPlus: Buff = {
  name: 'Conjure Bones+',
  icon: bones,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Conjured Bone+',
        icon: bones,
        canStack: true,
        stats: undefined,
        stacks: 1,
        maxStacks: 20,
        combatImage: {
          image: bones,
          position: 'halo',
        },
        onRoundStartEffects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.15,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

const mountBuffS: Buff = {
  name: 'Conjure Bones S',
  icon: bones,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Conjured Bone S',
        icon: bones,
        canStack: true,
        stats: undefined,
        stacks: 1,
        maxStacks: 20,
        combatImage: {
          image: bones,
          position: 'halo',
        },
        onRoundStartEffects: [
          {
            kind: 'temporaryHealth',
            amount: {
              value: 0.2,
              stat: 'power',
              scaling: 'stacks',
            },
          },
        ],
      },
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'conjuredBones',
      },
    },
  ],
  stacks: 1,
};

export const boneThrone: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.65),
  buffs: [{ buff: mountBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Bone Throne',
  description:
    'A pile of bones from all manner of life. The accumulation of death qi can be controlled while seated within the throne, drawing forth fragments of bones from the corpses surrounding the user, buried or not.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
  customTransform: 'translate3d(-5px, 10px, 0)',
};

export const boneThronePlus: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.75),
  buffs: [{ buff: mountBuffPlus, buffStacks: { value: 1, stat: undefined } }],
  name: 'Bone Throne+',
  description:
    'A pile of bones from all manner of life. The accumulation of death qi can be controlled while seated within the throne, drawing forth fragments of bones from the corpses surrounding the user, buried or not.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  customTransform: 'translate3d(-5px, 10px, 0)',
};

export const boneThroneS: MountItem = {
  kind: 'mount',
  speed: getMountSpeed('lifeFlourishing', 'Late', 0.85),
  buffs: [{ buff: mountBuffS, buffStacks: { value: 1, stat: undefined } }],
  name: 'Bone Throne S',
  description:
    'A pile of bones from all manner of life. The accumulation of death qi can be controlled while seated within the throne, drawing forth fragments of bones from the corpses surrounding the user, buried or not.',
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  customTransform: 'translate3d(-5px, 10px, 0)',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_speed', 'Speed'),
    enhancingEcho: harmonyStacksStep('conjuredBones', 'Conjured Bone', 8, { step: 1 }),
  },
};

export const boneThrones = [boneThrone, boneThronePlus, boneThroneS];
