import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReservoir } from '../blood';

import icon from '../../../../assets/techniques/blood/rapidClotting.png';
import { createHealingUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const rapidClotting: Technique = {
  name: 'Rapid Clotting',
  icon: icon,
  type: 'blood',
  realm: 'pillarCreation',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 10,
    },
  ],
  tooltip: `Heal {heal.amount} health and gain {buffSelf.amount} of {buffSelf.buff}. Repeat if still at less than <num>50%</num> health.`,
  effects: [
    {
      kind: 'heal',
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 15,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      buff: bloodReservoir,
      amount: {
        value: 15,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'heal',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'less',
      },
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'heal',
      },
    },
  ],
  upgradeMasteries: {
    healPower: createHealingUpgradeMap('heal', 'empowered'),
    rapidClotting: createStacksUpgradeMap('stacks', 'empowered', bloodReservoir.name, 7),
  },
};
