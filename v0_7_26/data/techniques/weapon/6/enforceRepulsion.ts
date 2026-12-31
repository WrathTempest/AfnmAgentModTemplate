import { Technique } from '../../../../types';
import { magnetizedMetal } from '../weapon';

import icon from '../../../../assets/techniques/weapon/EnforceRepulsion.png';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

export const enforcedRepulsionName = 'Enforced Repulsion';

export const enforceRepulsion: Technique = {
  name: 'Enforce Repulsion',
  icon: icon,
  type: 'weapon',
  realm: 'lifeFlourishing',
  costs: [
    {
      buff: magnetizedMetal,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: enforcedRepulsionName,
        icon: icon,
        canStack: true,
        stats: {
          barrierMitigation: {
            value: 2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 30,
              stat: undefined,
              upgradeKey: 'barrierMitigation',
            },
          },
          barrierBoost: {
            value: 2,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 30,
              stat: undefined,
              upgradeKey: 'barrierBoost',
            },
          },
        },
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    barrierMitigation: createUpgradeMapSimple(
      'barrierMitigation',
      'empowered',
      `Increase barrier effectiveness cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: 6,
        resplendent: 9,
        incandescent: 12,
        transcendent: 15,
      },
      (value: number) => value,
    ),
    barrierBoost: createUpgradeMapSimple(
      'barrierBoost',
      'resplendent',
      `Increase barrier boost cap by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: undefined,
        empowered: undefined,
        resplendent: 6,
        incandescent: 9,
        transcendent: 12,
      },
      (value: number) => value,
    ),
  },
};
