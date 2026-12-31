import { Technique } from '../../../../types/technique';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/GaleCutter.png';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const galeCutter: Technique = {
  name: 'Gale Cutter',
  icon: icon,
  type: 'cloud',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: clouds,
      amount: 3,
    },
  ],
  tooltip: `Deal {damage.amount} damage, <num>+100%</num> more at <num>2</num> <name>Gale</name>, each further increment requiring <num>4</num> more (<num>2</num>, <num>8</num>, <num>18</num>, <num>32</num>...). This additionally scales with your <name>Barrier Effectiveness</name>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.4,
        stat: 'power',
        eqn: 'barrierMitigation / 100',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 2,
          increment: 4,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: galeAspect,
      isAdditionalTooltip: true,
      amount: {
        value: 3,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
