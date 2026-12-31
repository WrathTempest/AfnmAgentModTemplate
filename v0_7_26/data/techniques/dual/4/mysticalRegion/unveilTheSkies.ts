import { Technique } from '../../../../../types';
import { flag } from '../../../../../util/flag';
import { moonlight, sunlight } from '../../../celestial/celestial';
import { aspectType } from '../../../cloud/cloud';
import { createMaxIncreaseUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/dual/unveilTheSkies.png';

export const unveilTheSkies: Technique = {
  name: 'Unveil the Skies',
  icon: icon,
  type: ['celestial', 'cloud'],
  realm: 'coreFormation',
  tooltip:
    'Gain <num>1</num> stack of <name>Moonlight</name> and <name>Sunlight</name> for every <num>20</num> stacks of any <name>Storm Aspect</name> (Up to a maximum of {max}).',
  maxInstances: 1,
  effects: [
    {
      kind: 'buffSelf',
      buff: moonlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(aspectType)} / 20)`,
        max: {
          value: 10,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
    {
      kind: 'buffSelf',
      buff: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        eqn: `floor(${flag(aspectType)} / 20)`,
        max: {
          value: 10,
          stat: undefined,
          upgradeKey: 'maxStacks',
        },
      },
    },
  ],
  upgradeMasteries: {
    maxStacks: createMaxIncreaseUpgradeMap(
      'maxStacks',
      'empowered',
      [moonlight.name, sunlight.name],
      3,
    ),
  },
};
