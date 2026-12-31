import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/corruptRepulsion.png';
import { bloodCorruption, bloodReinforcement } from '../blood';
import {
  createPowerUpgradeMap,
  createStacksUpgradeMap,
  createUpgradeMapStepped,
} from '../../mastery/createUpgradeMap';

export const corruptedRepulsion: Technique = {
  name: 'Corrupted Repulsion',
  icon,
  type: 'blood',
  realm: 'coreFormation',
  stanceRestriction: 'opener',
  requirements: [
    {
      buff: bloodCorruption,
      amount: 20,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Corrupted Repulsion',
        icon,
        canStack: false,
        stats: {
          maxbarrier: {
            value: 0.3,
            stat: 'maxbarrier',
            upgradeKey: 'maxbarrier',
          },
          barrierMitigation: {
            value: 15,
            stat: undefined,
            upgradeKey: 'barrierMit',
          },
        },
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'barrier',
      amount: {
        value: 2.2,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodReinforcement,
      amount: {
        value: 4,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', bloodReinforcement.name, 2),
    barrierMit: createUpgradeMapStepped(
      'barrierMit',
      'resplendent',
      'Increase barrier effectiveness by <num>{change}%</num>',
      7,
    ),
    maxbarrier: createUpgradeMapStepped(
      'maxbarrier',
      'resplendent',
      'Increase max barrier by <num>{change}%</num>',
      0.15,
      false,
      (change) => Math.floor(change * 100),
    ),
  },
};
