import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blossom/enduringFertilisation.png';
import { rot } from '../blossom';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

const enduringFertilisationBuff: Buff = {
  name: 'Enduring Fertilisation',
  icon: icon,
  canStack: false,
  stats: undefined,
  onRoundEffects: [
    {
      kind: 'buffSelf',
      buff: rot,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  priority: -6,
  stacks: 1,
};

export const enduringFertilisation: Technique = {
  name: 'Enduring Fertilisation',
  icon: icon,
  type: 'blossom',
  realm: 'coreFormation',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: enduringFertilisationBuff,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', rot.name, 2),
  },
};
