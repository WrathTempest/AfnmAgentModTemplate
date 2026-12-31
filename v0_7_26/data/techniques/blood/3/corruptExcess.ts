import { Technique } from '../../../../types/technique';
import { lifeforceCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/corruptExcess.png';
import {
  createBarrierUpgradeMap,
  createHealingUpgradeMap,
  createStacksUpgradeMap,
} from '../../mastery/createUpgradeMap';

export const corruptExcess: Technique = {
  name: 'Corrupt Excess',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.55,
        stat: 'power',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'heal',
      amount: {
        value: 0.55,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      buff: lifeforceCorruption,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    barrierPower: createBarrierUpgradeMap('barrier', 'empowered'),
    healPower: createHealingUpgradeMap('heal', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', lifeforceCorruption.name, 1),
  },
};
