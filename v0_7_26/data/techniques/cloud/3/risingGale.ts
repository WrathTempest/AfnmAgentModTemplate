import { Technique } from '../../../../types';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';
import { clouds, galeAspect } from '../cloud';

import icon from '../../../../assets/techniques/cloud/risingGale.png';

export const risingGale: Technique = {
  name: 'Rising Gale',
  icon: icon,
  type: 'cloud',
  realm: 'qiCondensation',
  tooltip:
    'Gain {barrier.amount} barrier, <num>+100%</num> more at <num>3</num> <name>Gale</name>, each further increment requiring <num>3</num> more (<num>3</num>, <num>9</num>, <num>18</num>, <num>30</num>...). Then, gain <num>1</num> <name>Clouds</name> for every <num>3</num> <name>Gale</name> you have (Maximum gain of <num>+30</num>).',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 0.32,
        stat: 'power',
        upgradeKey: 'power',
        multiplier: {
          value: 1 / 3,
          increment: 3,
          additiveEqn: '1',
          stat: undefined,
          scaling: galeAspect.name,
          buff: galeAspect,
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: clouds,
      amount: {
        value: 1 / 3,
        stat: undefined,
        scaling: galeAspect.name,
        max: {
          value: 30,
          stat: undefined,
        },
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
  },
};
