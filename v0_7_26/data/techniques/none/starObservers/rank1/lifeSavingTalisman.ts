import { Technique } from '../../../../../types';
import { createHealingUpgradeMap } from '../../../mastery/createUpgradeMap';
import icon from '../../../../../assets/techniques/none/lifeSavingTalisman.png';

export const lifeSavingTalisman: Technique = {
  name: 'Life Saving Talisman',
  icon: icon,
  type: 'none',
  noneType: 'Star Observers',
  realm: 'meridianOpening',
  tooltip: `Gain {buffSelf.amount} of {buffSelf.buff}.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Life Saving Talisman',
        icon: icon,
        canStack: true,
        stats: undefined,
        maxStacks: 2,
        combatImage: {
          image: icon,
          position: 'formation',
        },
        tooltip: `Upon taking damage below <num>25%</num> health, gain {heal.amount} health and lose <num>1</num> stack. This only triggers on <name>Normal Damage</name>.`,
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage-normal',
            effects: [
              {
                kind: 'heal',
                condition: {
                  kind: 'condition',
                  condition: 'hp < maxhp * 0.25',
                },
                amount: {
                  value: 1.3,
                  stat: 'power',
                  upgradeKey: 'heal',
                },
              },
              {
                kind: 'add',
                condition: {
                  kind: 'condition',
                  condition: '(original_hp-damage) < maxhp * 0.25', // look at the health before the healing
                },
                amount: {
                  value: -1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 2,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    heal: createHealingUpgradeMap('heal', 'empowered'),
  },
};
