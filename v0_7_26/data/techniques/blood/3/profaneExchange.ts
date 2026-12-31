import { bloodVfx } from '../../../vfx/techniques/blood';
import { Buff } from '../../../../types/buff';
import { Technique } from '../../../../types/technique';
import { bloodCorruption } from '../blood';

import icon from '../../../../assets/techniques/blood/profaneExchange.png';
import { flag } from '../../../../util/flag';

export const profaneExchangeBuff: Buff = {
  vfx: [bloodVfx],
  name: 'Profane Exchange',
  icon: icon,
  canStack: false,
  buffType: 'Profane',
  stats: undefined,
  tooltip:
    'You no longer gain {buff}. Instead, lose <num>3%</num> health as <name>True Damage</name> per stack you would have gained.',
  interceptBuffEffects: [
    {
      buff: bloodCorruption,
      effects: [
        {
          kind: 'damageSelf',
          amount: {
            value: 0.03,
            stat: 'maxhp',
            eqn: 'intercepted',
          },
          damageType: 'true',
        },
      ],
      blockAmount: { value: 1, stat: undefined, eqn: 'incoming' },
    },
  ],
  stacks: 1,
  priority: 1,
  combatImage: {
    position: 'halo',
    image: icon,
  },
};

export const profaneExchange: Technique = {
  name: 'Profane Exchange',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  maxInstances: 1,
  tooltip: `Gain <name>${profaneExchangeBuff.name}</name>. Use this technique again to remove.`,
  effects: [
    {
      kind: 'buffSelf',
      buff: profaneExchangeBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneExchangeBuff.name)} == 0`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
    {
      kind: 'consumeSelf',
      buff: profaneExchangeBuff,
      condition: {
        kind: 'condition',
        condition: `original_${flag(profaneExchangeBuff.name)} == 1`,
      },
      amount: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};
