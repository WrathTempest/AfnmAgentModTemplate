import { Technique } from '../../../../../types';
import {
  createCostUpgradeMap,
  createPowerUpgradeMap,
  createUpgradeMapStepped,
} from '../../../mastery/createUpgradeMap';
import { flow } from '../../flow';
import iconAsset from '../../../../../assets/techniques/fist/DraconicVengeance.png';

export const draconicVengeance: Technique = {
  vfxPriority: 'featured',
  name: 'Draconic Vengeance',
  icon: iconAsset,
  type: 'fist',
  realm: `qiCondensation`,
  disableCrystalDrop: true,
  costs: [
    {
      buff: flow,
      amount: 12,
      upgradeKey: 'cost',
    },
  ],
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Draconic Wrath',
        icon: iconAsset,
        canStack: true,
        tooltip:
          'Each time you deal <name>Fist</name> damage, gain a stack. Removed at the end of the round.',
        stats: {
          damageBoost: {
            value: 5,
            stat: undefined,
            scaling: 'stacks',
            upgradeKey: 'boostAmount',
          },
        },
        stacks: 1,
        triggeredBuffEffects: [
          {
            trigger: 'damageHpOrBarrier-fist',
            effects: [
              {
                kind: 'add',
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        onRoundEffects: [
          {
            kind: 'negate',
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'damage',
      amount: {
        value: 7,
        stat: 'power',
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
    cost: createCostUpgradeMap('cost', 'empowered', flow.name, -4),
    boostAmount: createUpgradeMapStepped(
      'boostAmount',
      'incandescent',
      'Increase damage boost bonus by <num>{change}%</num>',
      1,
    ),
  },
};
