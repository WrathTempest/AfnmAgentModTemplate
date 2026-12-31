import { Technique } from '../../../../types/technique';
import { clouds, thunderAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/fulguration.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const fulguration: Technique = {
  name: 'Fulguration',
  icon: icon,
  type: 'cloud',
  realm: 'pillarCreation',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Fulguration',
        icon: icon,
        canStack: true,
        type: 'cloud',
        stats: undefined,
        tooltip:
          'For each stack of {buff} you gain, deal {damage.amount} damage. At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: { value: -1, stat: undefined },
          },
        ],
        stacks: 1,
        interceptBuffEffects: [
          {
            buff: thunderAspect,
            effects: [
              {
                kind: 'damage',
                amount: {
                  value: 0.8,
                  stat: 'power',
                  upgradeKey: 'power',
                  eqn: 'intercepted',
                },
              },
            ],
          },
        ],
        combatImage: {
          position: 'arc',
          image: icon,
          showSingleInstance: true,
        },
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      buff: thunderAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Fulguration', 1),
  },
};
