import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/versatileBlood.png';
import { createBarrierUpgradeMap, createHealingUpgradeMap } from '../../mastery/createUpgradeMap';

export const versatileBlood: Technique = {
  name: 'Versatile Blood',
  icon: icon,
  type: 'blood',
  realm: 'meridianOpening',
  tooltip: `Gain {buffSelf.amount} of {buff} and:
  <p />
  If health is greater than <num>50%</num> then gain {barrier.amount} barrier.
  {or}
  Heal {heal.amount} health.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      condition: {
        kind: 'hp',
        percentage: 50,
        mode: 'more',
      },
      amount: {
        value: 1.2,
        stat: 'power',
        upgradeKey: 'barrier',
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
    barrierPower: createBarrierUpgradeMap('barrier', 'empowered'),
    healPower: createHealingUpgradeMap('heal', 'empowered'),
  },
};
