import { Technique } from '../../../../types/technique';
import { moonlight, sunlight } from '../celestial';

import icon from '../../../../assets/techniques/celestial/heavenlyEnhancement.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const heavenlyEnhancement: Technique = {
  name: 'Heavenly Enhancement',
  icon: icon,
  type: 'celestial',
  realm: 'coreFormation',
  maxInstances: 1,
  tooltip:
    'If there is <name>Sunlight</name> then gain {buffSelf.amount} of <name>Sunlight</name> and gain {barrier.amount} barrier, if there is <name>Moonlight</name> then gain {buffSelf.amount} of <name>Moonlight</name> and gain {barrier.amount} barrier.',
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} > 0`,
      },
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'condition',
        condition: `${sunlight.name} > 0`,
      },
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} > 0`,
      },
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'condition',
        condition: `${moonlight.name} > 0`,
      },
      amount: {
        value: 0.8,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Sunlight and Moonlight', 1),
  },
};
