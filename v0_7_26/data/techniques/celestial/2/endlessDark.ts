import { Technique } from '../../../../types';
import { moonlight, sunlight, celestialRotation } from '../celestial';
import endlessDarkIconAsset from '../../../../assets/techniques/celestial/EndlessDark.png';
import { createStacksUpgradeMap } from '../../mastery/createUpgradeMap';

export const endlessDark: Technique = {
  name: 'Endless Dark',
  icon: endlessDarkIconAsset,
  type: 'celestial',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Endless Dark',
        icon: endlessDarkIconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'When you gain <name>Moonlight</name>, gain <num>1</num> additional stack. At the end of each round lose a stack.',
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
          },
        ],
        triggeredBuffEffects: [
          {
            trigger: 'createBuff.' + moonlight.name,
            effects: [
              {
                kind: 'buffSelf',
                buff: moonlight,
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
    {
      kind: 'convertSelf',
      source: moonlight,
      target: sunlight,
      amount: {
        value: 1,
        stat: undefined,
        scaling: moonlight.name,
      },
      triggerKey: celestialRotation,
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Endless Dark', 1),
  },
};
