import { Technique } from '../../../../../types';
import { bloodCorruption } from '../../blood';
import {
  createBarrierUpgradeMap,
  createMaxIncreaseUpgradeMap,
} from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/engorgedBastion.png';

export const engorgedBastion: Technique = {
  name: 'Engorged Bastion',
  icon,
  type: 'blood',
  realm: 'pillarCreation',
  disableCrystalDrop: true,
  tooltip:
    'Double your <name>Blood Corruption</name>, gaining at most {buffSelf.max}. Gain {barrier.amount} barrier.',
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 1,
        stat: undefined,
        scaling: bloodCorruption.name,
        max: { value: 10, stat: undefined, upgradeKey: 'maxStacks' },
      },
    },
    {
      kind: 'barrier',
      amount: { value: 3, stat: 'power', upgradeKey: 'barrier' },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'empowered'),
    maxStacks: createMaxIncreaseUpgradeMap(
      'maxStacks',
      'empowered',
      bloodCorruption.name,
      5,
    ),
  },
};
