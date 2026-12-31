import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { adjustedInfuse } from './sharedTaiKongBuffs';
import icon from '../../../../assets/techniques/buffs/flameInfusion.png';

export const flameInfusion: Technique = {
  name: 'Flame Infusion',
  displayName: 'Flame Surge',
  icon: icon,
  type: 'none',
  noneType: 'Lost Techniques',
  realm: 'pillarCreation',
  effects: [
    {
      kind: 'buffSelf',
      buff: adjustedInfuse,
      amount: {
        value: 2,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', adjustedInfuse.name, 1),
  },
};
