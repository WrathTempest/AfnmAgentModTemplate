import { Technique } from '../../../../../types/technique';
import { ironBlossom, overgrowthBonus } from '../../../blossom/blossom';
import { thunderAspect } from '../../../cloud/cloud';

import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/thunderblossomCascade.png';

export const thunderblossomCascade: Technique = {
  name: 'Thunderblossom Cascade',
  icon,
  type: ['blossom', 'cloud'],
  realm: 'coreFormation',
  requirements: [
    {
      buff: thunderAspect,
      amount: 20,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.75,
        stat: 'power',
        upgradeKey: 'basePower',
        scaling: ironBlossom.name,
        eqn: overgrowthBonus(ironBlossom.name),
      },
    },
    {
      kind: 'consumeSelf',
      buff: ironBlossom,
      amount: {
        value: 1,
        stat: undefined,
        scaling: ironBlossom.name,
      },
    },
  ],
  tooltip:
    'Consume all {consumeSelf.buff} to deal {damage.amount} damage per stack consumed. Damage is increased by <num>50%</num> if you have <num>90</num> stacks of {consumeSelf.buff}.',
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('basePower', 'empowered'),
  },
};
