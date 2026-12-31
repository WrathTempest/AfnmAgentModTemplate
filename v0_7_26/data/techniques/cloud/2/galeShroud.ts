import { Technique } from '../../../../types';
import { createStacksUpgradeMap, createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/galeShroud.png';

export const galeShroud: Technique = {
  name: 'Gale Shroud',
  icon: icon,
  type: 'cloud',
  realm: 'meridianOpening',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.4,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 2,
          increment: 5,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Gale Shroud',
        icon: icon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 0.5,
            stat: undefined,
            scaling: galeAspect.name,
            max: {
              value: 25,
              stat: undefined,
            },
          },
        },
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
    {
      kind: 'buffSelf',
      buff: galeAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'resplendent', 'Gale Shroud', 1),
  },
};
