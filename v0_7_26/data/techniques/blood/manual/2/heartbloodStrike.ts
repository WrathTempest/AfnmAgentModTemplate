import { Technique } from '../../../../../types';
import { bloodCorruption } from '../../blood';
import { createPowerUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/blood/heartbloodStrike.png';

export const heartbloodStrike: Technique = {
  name: 'Heartblood Strike',
  icon,
  type: 'blood',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  tooltip:
    'Deal {damage.amount} damage, increased by <num>9%</num> of your max health. Then gain {buffSelf.amount} of {buffSelf.buff}.',
  effects: [
    {
      kind: 'damage',
      excludeAdditiveScalingFromTooltip: true,
      amount: {
        value: 1.9,
        stat: 'power',
        additiveEqn: 'maxhp * 0.09',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: { value: 4, stat: undefined },
    },
  ],
  upgradeMasteries: { power: createPowerUpgradeMap('power', 'empowered') },
};
