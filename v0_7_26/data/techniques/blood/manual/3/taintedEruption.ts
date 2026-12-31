import { Technique } from '../../../../../types';
import { bloodReservoir, lifeforceCorruption } from '../../blood';
import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/taintedEruption.png';

export const taintedEruption: Technique = {
  name: 'Tainted Eruption',
  icon,
  type: 'blood',
  realm: 'qiCondensation',
  disableCrystalDrop: true,
  tooltip:
    'For each <name>Lifeforce Corruption</name> you have, deal {damage.amount} damage and gain {buffSelf.amount} of {buffSelf.buff}.',
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1,
        stat: 'power',
        scaling: lifeforceCorruption.name,
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 2,
        stat: undefined,
        scaling: lifeforceCorruption.name,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap(
      'stacks',
      'empowered',
      bloodReservoir.name,
      1,
    ),
  },
};
