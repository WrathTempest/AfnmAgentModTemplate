import { Technique } from '../../../../types';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { blossomFlag, rot } from '../blossom';

import icon from '../../../../assets/techniques/blossom/pruneTheRot.png';

export const pruneTheRot: Technique = {
  name: 'Prune the Rot',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  tooltip: `Consume <num>2</num> stacks from every <name>Blossom</name> on you, then gain {buffSelf.amount} of <name>Rot</name> per remaining <name>Blossom</name> type.`,
  effects: [
    {
      kind: 'modifyBuffGroup',
      group: blossomFlag,
      amount: {
        value: -2,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: rot,
      amount: {
        value: 3,
        stat: undefined,
        scaling: 'unique_' + blossomFlag,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', rot.name, 2),
  },
};
