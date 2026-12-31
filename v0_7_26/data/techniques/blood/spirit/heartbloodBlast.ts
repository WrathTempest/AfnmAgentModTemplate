import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/blood/heartbloodBlast.png';
import { heartbloodBlastVfx } from '../../../vfx/signatures/blood-lance';

export const heartbloodBlast: Technique = {
  vfx: [heartbloodBlastVfx],
  name: 'Heartblood Blast',
  icon: icon,
  type: 'blood',
  realm: 'pillarCreation',
  dropletCost: 1,
  tooltip:
    'Lose all your health except <num>1</num> as <name>True Damage</name>. For each <num>1%</num> of health lost, deal {damage.amount} damage.',
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 1,
        stat: undefined,
        eqn: 'hp-1',
      },
      damageType: 'true',
    },
    {
      kind: 'damage',
      amount: {
        value: 0.165,
        stat: 'power',
        upgradeKey: 'power',
        eqn: 'floor((original_hp/maxhp)*100)',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
