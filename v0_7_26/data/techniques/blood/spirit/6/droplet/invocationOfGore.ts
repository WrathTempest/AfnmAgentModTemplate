import { Technique } from '../../../../../../types';
import { createPowerUpgradeMap } from '../../../../mastery/createUpgradeMap';
import { ritualEndedTrigger } from '../../../blood';
import iconAsset from '../../../../../../assets/techniques/blood/InvocationofGore.png';

export const invocationOfGore: Technique = {
  name: 'Invocation of Gore',
  icon: iconAsset,
  type: 'blood',
  realm: 'lifeFlourishing',
  dropletCost: 3,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Invocation of Gore',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        isDroplet: true,
        type: 'blood',
        stacks: 1,
        tooltip: 'Each time a <name>ritual</name> ends, deal {damage.amount} damage.',
        triggeredBuffEffects: [
          {
            trigger: ritualEndedTrigger,
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 3,
                  stat: 'power',
                  upgradeKey: 'power',
                },
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
