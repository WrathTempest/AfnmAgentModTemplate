import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { followerFlag } from '../../../../characters/followerFlag';
import { createUpgradeMapSimple } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/linkCombo.png';

export const linkCombo: Technique = {
  name: 'Link Combo',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'qiCondensation',
  tooltip: `If you entered combat with a follower, gain {buffSelf.buff}.`,
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      condition: {
        kind: 'condition',
        condition: `${flag(followerFlag)} != 0`,
      },
      buff: {
        name: 'Link Combo',
        icon: icon,
        canStack: false,
        tooltip: ``,
        stats: {
          power: {
            value: 0.05,
            stat: 'power',
            upgradeKey: 'power',
          },
          barrierMitigation: {
            value: 5,
            stat: undefined,
            upgradeKey: 'barrierMitigation',
          },
          protection: {
            value: 5,
            stat: undefined,
            upgradeKey: 'protection',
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
    power: createUpgradeMapSimple(
      'power',
      'empowered',
      `Increase power gained by <num>{change}%</num>.`,
      false,
      {
        mundane: 0.01,
        qitouched: 0.02,
        empowered: 0.03,
        resplendent: 0.04,
        incandescent: 0.05,
        transcendent: 0.06,
      },
      (value: number) => Math.floor(value * 100),
    ),
    barrierMitigation: createUpgradeMapSimple(
      'barrierMitigation',
      'empowered',
      `Increase barrier mitigation gained by <num>{change}%</num>.`,
      false,
      {
        mundane: 1,
        qitouched: 2,
        empowered: 3,
        resplendent: 4,
        incandescent: 5,
        transcendent: 6,
      },
      (value: number) => value,
    ),
    protection: createUpgradeMapSimple(
      'protection',
      'empowered',
      `Increase protection gained by <num>{change}</num>.`,
      false,
      {
        mundane: 1,
        qitouched: 2,
        empowered: 3,
        resplendent: 4,
        incandescent: 5,
        transcendent: 6,
      },
      (value: number) => value,
    ),
  },
};
