import { Technique } from '../../../../types/technique';
import { metalShard } from '../weapon';

import icon from '../../../../assets/techniques/weapon/forgeShield.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const forgeFleetingShield: Technique = {
  name: 'Fleeting Shield',
  icon: icon,
  type: 'weapon',
  realm: 'bodyForging',
  costs: [
    {
      buff: metalShard,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1.3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fleeting Shield',
        icon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 10,
            stat: undefined,
          },
          protection: {
            value: 20,
            stat: undefined,
          },
        },
        beforeTechniqueEffects: [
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Fleeting Shield', 1),
  },
};
