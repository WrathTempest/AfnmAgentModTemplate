import { Technique } from '../../../../types';
import { createUpgradeMapStepped } from '../../mastery/createUpgradeMap';
import iconAsset from '../../../../assets/techniques/blood/ResurrectionMark.png';

export const resurrectionMark: Technique = {
  vfxPriority: 'featured',
  name: 'Resurrection Mark',
  icon: iconAsset,
  type: 'blood',
  realm: 'meridianOpening',
  disableCrystalDrop: true,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.4,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Resurrection Mark',
        icon: iconAsset,
        canStack: true,
        stats: undefined,
        stacks: 1,
        tooltip:
          'If losing health to <name>True Damage</name> reduces you to <num>0%</num> health or below, consume a stack to heal <num>{heal.amount.value}%</num> health.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage-true',
            effects: [
              {
                kind: 'heal',
                condition: {
                  kind: 'condition',
                  condition: '(original_hp-damage) <= 0',
                },
                amount: {
                  value: 40,
                  stat: undefined,
                  eqn: '0.01 * maxhp',
                  upgradeKey: 'heal',
                },
              },
              {
                kind: 'add',
                condition: {
                  kind: 'condition',
                  condition: '(original_hp-damage) <= 0',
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
