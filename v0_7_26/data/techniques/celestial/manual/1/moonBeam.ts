import { Technique } from '../../../../../types';
import icon from '../../../../../assets/techniques/celestial/moonBeam.png';
import { createPowerUpgradeMap, createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';
import { sunlight, moonlight, celestialRotation } from '../../celestial';

export const moonBeam: Technique = {
  name: 'Moon Beam',
  icon: icon,
  type: 'celestial',
  realm: 'bodyForging',
  disableCrystalDrop: true,
  requirements: [
    {
      buff: moonlight,
      amount: 1,
    },
  ],
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 1.75,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
    {
      kind: 'buffTarget',
      buff: {
        name: 'Moon Ruptured',
        icon: icon,
        canStack: true,
        stats: {
          vulnerability: {
            value: 15,
            stat: undefined,
          },
        },
        stacks: 1,
        afterTechniqueEffects: [
          {
            kind: 'damageSelf',
            amount: {
              value: 0.2,
              stat: 'power',
              upgradeKey: 'power',
            },
            damageType: 'disruption',
          },
        ],
        onRoundEffects: [
          {
            kind: 'add',
            amount: {
              value: -1,
              stat: undefined,
            },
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
    basePower: createPowerUpgradeMap('power', 'empowered'),
    stacks: createStacksUpgradeMap('stacks', 'empowered', 'Moon Ruptured', 1),
  },
};
