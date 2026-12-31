import { bloodVfx } from '../../../vfx/techniques/blood';
import { Buff, Technique } from '../../../../types';
import { flag } from '../../../../util/flag';
import { createUpgradeMapSimple } from '../../mastery/createUpgradeMap';

import icon from '../../../../assets/techniques/blood/ProfaneEnhancement.png';

export const profaneEnhancementBuff: Buff = {
  vfx: [bloodVfx],
  name: 'Profane Enhancement',
  icon: icon,
  canStack: false,
  buffType: 'Profane',
  stats: {
    bloodBoost: {
      value: 50,
      stat: undefined,
      upgradeKey: 'boost',
    },
  },
  tooltip:
    'Each time you use a <name>Blood</name> technique, lose <num>9%</num> health as <name>True Damage</name>.',
  triggeredBuffEffects: [
    {
      trigger: 'use.blood',
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.09,
            stat: 'maxhp',
          },
          damageType: 'true',
        },
      ],
    },
  ],
  stacks: 1,
  priority: 1,
  combatImage: {
    position: 'floating',
    image: icon,
    entrance: 'grow',
  },
};

export const profaneEnhancement: Technique = {
  name: 'Profane Enhancement',
  icon: icon,
  type: 'blood',
  realm: 'lifeFlourishing',
  maxInstances: 1,
  tooltip: `Gain <name>${profaneEnhancementBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneEnhancementBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneEnhancementBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneEnhancementBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneEnhancementBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeMasteries: {
    boost: createUpgradeMapSimple(
      'boost',
      'empowered',
      `Increase boost by <num>{change}%</num>.`,
      false,
      {
        mundane: undefined,
        qitouched: 5,
        empowered: 10,
        resplendent: 15,
        incandescent: 20,
        transcendent: 25,
      },
      (value: number) => value,
    ),
  },
};
