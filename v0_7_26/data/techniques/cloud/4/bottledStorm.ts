import { Technique } from '../../../../types/technique';
import { aspectType, clouds } from '../cloud';

import icon from '../../../../assets/techniques/cloud/bottledStorm.png';
import { flag } from '../../../../util/flag';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const bottledStorm: Technique = {
  name: 'Bottled Storm',
  icon: icon,
  type: 'cloud',
  realm: 'coreFormation',
  tooltip: `Gain {barrier.amount} barrier and {buffSelf.amount} of {buffSelf.buff}, minus <num>1</num> per stack of any <name>Storm Aspect</name> you have.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.45,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 10,
        stat: undefined,
        additiveEqn: `-1 * ${flag(aspectType)}`,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', clouds.name, 4),
  },
};
