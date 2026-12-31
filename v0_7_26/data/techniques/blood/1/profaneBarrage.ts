import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/ProfaneBarrage.png';
import { flag } from '../../../../util/flag';
import { createPowerUpgradeMap } from '../../mastery/createUpgradeMap';

export const profaneBarrageBuff: Buff = {
  name: 'Profane Barrage',
  icon: icon,
  canStack: false,
  buffType: 'Profane',
  type: 'blood',
  stats: undefined,
  tooltip:
    'Each time you use a <name>Blood</name> technique, lose <num>3%</num> health as <name>True Damage</name> and deal {damage.amount} damage.',
  triggeredBuffEffects: [
    {
      trigger: 'use.blood',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.03,
            stat: 'maxhp',
          },
          damageType: 'true',
        },
        {
          kind: 'damage',
          amount: {
            value: 0.3,
            stat: 'power',
            upgradeKey: 'power',
          },
        },
      ],
    },
  ],
  stacks: 1,
  priority: 1,
  combatImage: {
    position: 'halo',
    image: icon,
  },
};

export const profaneBarrage: Technique = {
  name: 'Profane Barrage',
  icon: icon,
  type: 'blood',
  realm: 'bodyForging',
  maxInstances: 1,
  tooltip: `Gain <name>${profaneBarrageBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneBarrageBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneBarrageBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneBarrageBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneBarrageBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    power: createPowerUpgradeMap('power', 'empowered'),
  },
};
