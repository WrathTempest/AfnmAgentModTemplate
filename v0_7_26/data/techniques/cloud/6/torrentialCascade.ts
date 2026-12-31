import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, monsoonAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/TorrentialCascade.png';

export const torrentialCascade: Technique = {
  name: 'Torrential Cascade',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 3,
          increment: 2,
          additiveEqn: '1',
          stat: undefined,
          scaling: monsoonAspect.name,
          buff: monsoonAspect,
        },
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Torrential Cascade',
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
        scaling: monsoonAspect.name,
      },
    },
    {
      kind: 'buffSelf',
      buff: monsoonAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
