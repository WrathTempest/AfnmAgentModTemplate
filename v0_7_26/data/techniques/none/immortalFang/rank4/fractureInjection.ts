import { Buff, Technique } from '../../../../../types';
import {
  createPowerUpgradeMap,
  createStacksInflictedUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import { qiVial } from '../qiVial';

import icon from '../../../../../assets/techniques/none/FractureInjection.png';

const vialFracture: Buff = {
  name: 'Vial Fracture',
  icon,
  canStack: true,
  stats: undefined,
  type: 'none',
  tooltip:
    'Each time you take damage, take {damageSelf.amount} additional damage. At the end of each round lose a stack.',
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.3,
            stat: 'power',
            upgradeKey: 'fracturePower',
          },
        },
      ],
    },
  ],
  onRoundEffects: [{ kind: 'add', amount: { value: -1, stat: undefined } }],
  stacks: 1,
};

export const fractureInjection: Technique = {
  vfxPriority: 'featured',
  name: 'Fracture Injection',
  icon,
  type: 'none',
  noneType: 'Immortal Fang',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: qiVial,
      amount: 4,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 3,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: vialFracture,
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'duration',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
    fracturePower: createPowerUpgradeMap('fracturePower', 'empowered'),
    duration: createStacksInflictedUpgradeMap('duration', 'empowered', vialFracture.name, 1),
  },
};
