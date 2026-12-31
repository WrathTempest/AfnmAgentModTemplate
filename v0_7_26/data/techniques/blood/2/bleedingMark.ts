import { Technique } from '../../../../types';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import { bloodCorruption } from '../blood';
import iconAsset from '../../../../assets/techniques/blood/BleedingMark.png';

export const bleedingMark: Technique = {
  name: 'Bleeding Mark',
  icon: iconAsset,
  type: 'blood',
  realm: 'meridianOpening',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Bleeding Mark',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'If losing health to <name>True Damage</name> reduces you to under <num>15%</num> health, consume a stack to heal <num>{heal.amount.value}%</num> health.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage-true',
            effects: [
              {
                kind: 'heal',
                condition: {
                  kind: 'condition',
                  // Mirrors the consume condition below so a listener that healed the holder above 15% before this mark fired cannot strip the heal without restoring HP (issue #9545).
                  condition: '(original_hp-damage) < maxhp * 0.15',
                },
                amount: {
                  value: 30,
                  stat: undefined,
                  eqn: '0.01 * maxhp',
                  upgradeKey: 'heal',
                },
              },
              {
                kind: 'add',
                condition: {
                  kind: 'condition',
                  condition: '(original_hp-damage) < maxhp * 0.15', // look at the health before the healing
                },
                amount: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'buffSelf',
      buff: bloodCorruption,
      amount: {
        value: 6,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createUpgradeMapStepped(
      'heal',
      'empowered',
      'Increase healing by <num>{change}%</num>',
      20,
      false,
    ),
  },
};
