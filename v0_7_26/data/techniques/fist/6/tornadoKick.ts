import { tornadoKickVfx } from '../../../vfx/signatures/tornado-kick';
import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { momentum } from '../3/spinningKick';
import { flow } from '../flow';

import icon from '../../../../assets/techniques/fist/TornadoKick.png';

export const unstoppableMomentumName = 'Unstoppable Momentum';

export const tornadoKick: Technique = {
  vfx: [tornadoKickVfx],
  name: 'Tornado Kick',
  icon: icon,
  type: 'fist',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  requirements: [
    {
      buff: momentum,
      amount: 1,
    },
  ],
  costs: [
    {
      buff: flow,
      amount: 2,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.1,
        stat: 'power',
        upgradeKey: 'power',
        scaling: momentum.name,
      },
    },
    {
      kind: 'convertSelf',
      source: momentum,
      target: {
        name: unstoppableMomentumName,
        icon: icon,
        canStack: true,
        stats: {
          power: {
            value: 0.5,
            stat: 'power',
            scaling: 'stacks',
            max: {
              value: 4,
              stat: 'power',
            },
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
        scaling: momentum.name,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
