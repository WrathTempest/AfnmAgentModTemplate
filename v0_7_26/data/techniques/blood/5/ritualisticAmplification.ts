import { Technique } from '../../../../types';
import { amplificationType, bloodCorruption, ritualType } from '../blood';

import icon from '../../../../assets/techniques/blood/RitualisticAmplification.png';

export const ritualisticAmplification: Technique = {
  vfxPriority: 'featured',
  name: 'Ritualistic Amplification',
  icon: icon,
  type: 'blood',
  realm: 'pillarCreation',
  maxInstances: 1,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.9,
        stat: 'maxhp',
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: {
        name: 'Ritualistic Amplification',
        icon: icon,
        canStack: false,
        buffType: amplificationType,
        statsTooltip: `Damage Boost: <num>+10%</num> per <name>unique</name> active Ritual type.
        <br/>
        Damage Resistance: <num>+10%</num> per <name>unique</name> active Ritual type.`,
        stats: {
          damageBoost: {
            value: 10,
            stat: undefined,
            scaling: 'unique_' + ritualType,
          },
          dr: {
            value: 10,
            stat: undefined,
            scaling: 'unique_' + ritualType,
          },
        },
        stacks: 1,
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
        value: 10,
        stat: undefined,
      },
    },
  ],
};
