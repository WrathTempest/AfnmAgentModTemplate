import { Technique } from '../../../../../types';
import { createBarrierUpgradeMap, createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/CeladonMantle.png';

export const celadonMantle: Technique = {
  name: 'Celadon Mantle',
  icon,
  type: 'none',
  noneType: 'Celadon Flame',
  realm: 'lifeFlourishing',
  tooltip:
    'For each active <name>Pill</name>, gain {barrier.amount} barrier and cleanse {cleanseToxicity.amount} Toxicity. Then consume <num>1</num> stack from every active <name>Pill</name>.',
  effects: [
    {
      kind: 'barrier',
      amount: {
        value: 1,
        stat: 'power',
        scaling: 'unique_Pill',
        upgradeKey: 'barrier',
      },
    },
    {
      kind: 'cleanseToxicity',
      amount: {
        value: 0.04,
        stat: 'maxtoxicity',
        scaling: 'unique_Pill',
        upgradeKey: 'cleanse',
      },
    },
    {
      kind: 'modifyBuffGroup',
      group: 'Pill',
      amount: {
        value: -1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    barrier: createBarrierUpgradeMap('barrier', 'resplendent'),
    cleanse: createUpgradeMapSimple(
      'cleanse',
      'incandescent',
      'Increase Toxicity cleansed per active <name>Pill</name> by <num>{change}%</num>.',
      true,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: undefined,
        incandescent: 0.01,
        transcendent: 0.02,
      },
      (value: number) => Math.floor(value * 100),
    ),
  },
};
