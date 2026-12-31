import { Technique } from '../../../../types';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/sanguineRestoration.png';
import { createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const sanguineRestoration: Technique = {
  name: 'Sanguine Restoration',
  icon,
  type: 'blood',
  realm: 'pillarCreation',
  maxInstances: 1,
  dropletCost: 3,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Sanguine Restoration',
        icon,
        type: 'blood',
        canStack: false,
        stats: undefined,
        isDroplet: true,
        tooltip:
          'Each time you use a <name>Blood</name> technique, heal for {heal.amount} per <name>Blood Corruption</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'use.blood',
            effects: [
              {
                kind: 'heal',
                amount: {
                  value: 0.0495,
                  stat: 'power',
                  scaling: bloodCorruption.name,
                  upgradeKey: 'heal',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createHealingUpgradeMap('heal', 'empowered'),
  },
};
