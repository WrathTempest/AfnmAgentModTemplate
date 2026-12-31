import { Technique } from '../../../../../types/technique';
import { flag } from '../../../../../util/flag';
import { bloodCorruption } from '../../../blood/blood';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { metalShard } from '../../../weapon/weapon';

import icon from '../../../../../assets/techniques/dual/bloodToSteel.png';

export const bloodToSteel: Technique = {
  name: 'Blood to Steel',
  icon: icon,
  type: ['blood', 'weapon'],
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: metalShard,
      amount: {
        value: 2,
        stat: undefined,
        scaling: flag(bloodCorruption.name),
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'empowered', metalShard.name, 1),
  },
};
