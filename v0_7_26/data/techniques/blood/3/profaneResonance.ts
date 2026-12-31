import { bloodVfx } from '../../../vfx/techniques/blood';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/profaneResonance.png';
import { flag } from '../../../../util/flag';
import { bloodEcho } from '../bloodEcho';

export const profaneResonanceBuff: Buff = {
  vfx: [bloodVfx],
  name: 'Profane Resonance',
  icon: icon,
  canStack: false,
  buffType: 'Profane',
  stats: undefined,
  tooltip:
    'Each time you use a <name>Blood</name> technique, lose <num>3%</num> health as <name>True Damage</name>. For every <num>1%</num> of <name>True Damage</name> you deal to yourself, gain <num>1</num> stack of <name>Blood Echo</name>.',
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
          kind: 'buffSelf',
          buff: bloodEcho,
          amount: {
            value: 3,
            stat: undefined,
          },
        },
      ],
    },
    {
      trigger: 'takeDamage-true',
      effects: [
        {
          kind: 'buffSelf',
          buff: bloodEcho,
          amount: {
            value: 1,
            stat: undefined,
            eqn: `damagePercent`,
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

export const profaneResonance: Technique = {
  name: 'Profane Resonance',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  maxInstances: 1,
  tooltip: `Gain <name>${profaneResonanceBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneResonanceBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneResonanceBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneResonanceBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneResonanceBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
