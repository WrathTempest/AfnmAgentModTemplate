import { fragrantVfx } from '../../../vfx/techniques/fragrant';
import { Buff, Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { blossomFlag, rot } from '../blossom';
import iconAsset from '../../../../assets/techniques/blossom/EvergrowthMeadow.png';

const evergrowthMeadowBuff: Buff = {
  vfx: [fragrantVfx],
  name: 'Evergrowth Meadow',
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  stacks: 1,
  tooltip:
    'Each time you gain <name>Blossoms</name>, consume <num>1</num> stack of <name>Rot</name> to gain <num>+50%</num> more.',
  buffAmplifierEffects: [
    {
      target: blossomFlag,
      trigger: {
        kind: 'buff',
        buff: rot,
        mode: 'more',
        count: 1,
      },
      modifier: {
        kind: 'multiply',
        value: 1.5,
      },
      effects: [
        {
          kind: 'consumeSelf',
          buff: rot,
          amount: {
            value: 1,
            stat: undefined,
          },
        },
      ],
    },
  ],
};

export const evergrowthMeadow: Technique = {
  name: 'Evergrowth Meadow',
  icon: iconAsset,
  type: 'blossom',
  realm: 'lifeFlourishing',
  tooltip:
    "If you don't have {[1].buff}, then gain {[1].buff}. Otherwise, gain {[0].amount} of {[0].buff}.",
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: evergrowthMeadowBuff,
        mode: 'equal',
        count: 1,
      },
      buff: rot,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'rotStacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'buff',
        buff: evergrowthMeadowBuff,
        mode: 'equal',
        count: 0,
      },
      buff: evergrowthMeadowBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    rotStacks: createStacksUpgradeMap('rotStacks', 'empowered', rot.name, 2),
  },
};
