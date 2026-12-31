import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blood/ProfaneVitality.png';
import { flag } from '../../../../util/flag';
import { bloodCorruption, bloodReservoir } from '../blood';

export const profaneVitalityBuff: Buff = {
  name: 'Profane Vitality',
  icon: icon,
  canStack: false,
  buffType: 'Profane',
  type: 'blood',
  statsTooltip: `Max Health: <num>+0.5%</num> per <name>Blood Reservoir</name>, up to <num>+500%</num>
  <br/>
  Max Health: <num>+5%</num> per <name>Blood Corruption</name>, up to <num>+500%</num>`,
  stats: {
    maxhp: {
      value: 1,
      stat: undefined,
      eqn: `maxhp * (min(5, ${flag(bloodReservoir.name)} * 0.005) + min(5, ${flag(bloodCorruption.name)} * 0.05))`,
    },
  },
  tooltip:
    'Each time you use a <name>Blood</name> technique, lose <num>3%</num> health as <name>True Damage</name>.',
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

export const profaneVitality: Technique = {
  name: 'Profane Vitality',
  icon: icon,
  type: 'blood',
  realm: 'meridianOpening',
  maxInstances: 1,
  tooltip: `Gain <name>${profaneVitalityBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneVitalityBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneVitalityBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneVitalityBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneVitalityBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
