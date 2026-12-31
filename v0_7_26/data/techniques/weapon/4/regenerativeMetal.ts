import { Technique } from '../../../../types';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';
import { puppetFlag } from '../weapon';
import icon from '../../../../assets/techniques/weapon/regenerativeMetal.png';

export const regenerativeMetal: Technique = {
  name: 'Regenerative Metal',
  icon: icon,
  type: 'weapon',
  realm: 'coreFormation',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Regenerative Metal',
        icon: icon,
        type: 'weapon',
        canStack: true,
        stats: undefined,
        beforeTechniqueEffects: [
          {
            kind: 'repair',
            group: puppetFlag,
            rule: 'lowestHealth',
            amount: {
              value: 1.8,
              stat: 'power',
              upgradeKey: 'power',
            },
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Regenerative Metal', 1),
    power: createPowerUpgradeMap('power', 'resplendent'),
  },
};
