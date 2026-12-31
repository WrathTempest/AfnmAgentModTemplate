import { Buff, Technique } from '../../../../../types';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import { rot } from '../../blossom';
import iconAsset from '../../../../../assets/techniques/blossom/AmassingCompost.png';

const compostBuff: Buff = {
  name: 'Amassing Compost',
  icon: iconAsset,
  canStack: true,
  stats: undefined,
  tooltip: `Each time you gain <name>Rot</name> gain {buffSelf.amount} more. Then, lose a stack.`,
  priority: -999,
  interceptBuffEffects: [
    {
      buff: rot,
      effects: [
        {
          kind: 'buffSelf',
          buff: rot,
          amount: {
            value: 1,
            stat: undefined,
            upgradeKey: 'rotGainBoost',
          },
        },
        {
          kind: 'add',
          amount: {
            value: -1,
            stat: undefined,
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const amassingCompost: Technique = {
  name: 'Amassing Compost',
  icon: iconAsset,
  type: 'blossom',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'buffSelf',
      buff: compostBuff,
      amount: {
        value: 9,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createUpgradeMapSimple(
      'stacks',
      'empowered',
      'Increase <name>Amassing Compost</name> stacks gained by <num>{change}</num>',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 3,
        incandescent: 4,
        transcendent: 5,
      },
    ),
    rotGainBoost: createUpgradeMapSimple(
      'rotGainBoost',
      'incandescent',
      'Increase bonus <name>Rot</name> gained by <num>{change}</num>',
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: undefined,
        transcendent: 1,
      },
    ),
  },
};
