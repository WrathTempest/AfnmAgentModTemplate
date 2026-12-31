import { Buff, Technique } from '../../../../../types';
import { createStacksUpgradeMap } from '../../../mastery/createUpgradeMap';

import icon from '../../../../../assets/techniques/none/DevouringShadow.png';

// Engine. The shadow in you feeds on every wound. Because Shadow Sickness corrodes
// you after each technique, your own bleed keeps Devour climbing without an enemy
// ever touching you, and each mouthful is spat back at the foe. Capped, so no runaway.
const devour: Buff = {
  name: 'Devour',
  icon,
  canStack: true,
  stats: {
    power: {
      value: 0.05,
      stat: 'power',
      scaling: 'stacks',
    },
  },
  onRoundEffects: [
    {
      kind: 'multiply',
      amount: {
        value: -0.5,
        stat: undefined,
      },
    },
  ],
  stacks: 1,
};

export const devouringShadow: Technique = {
  name: 'Devouring Shadow',
  icon,
  type: 'none',
  noneType: 'Shadow',
  realm: 'lifeFlourishing',
  effects: [
    {
      kind: 'buffSelf',
      buff: {
        name: 'Devouring Shadow',
        icon,
        canStack: true,
        stats: undefined,
        tooltip: `Each time you take damage to your health, gain {buffSelf.amount} of {buffSelf.buff} and deal {triggered.damage.amount} corrupt damage. At the end of each round lose a stack.`,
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
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffSelf',
                buff: devour,
                amount: { value: 1, stat: undefined },
              },
              {
                kind: 'damage',
                amount: { value: 0.05, stat: 'power' },
                damageType: 'corrupt',
              },
            ],
          },
        ],
        stacks: 1,
      },
      amount: {
        value: 3,
        stat: undefined,
        upgradeKey: 'stacks',
      },
    },
  ],
  upgradeMasteries: {
    stacks: createStacksUpgradeMap('stacks', 'incandescent', 'Devouring Shadow', 1),
  },
};
