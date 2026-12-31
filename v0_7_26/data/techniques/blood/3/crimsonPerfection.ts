import { Technique } from '../../../../types/technique';
import { bloodCorruption, bloodReservoir } from '../blood';

import icon from '../../../../assets/techniques/blood/crimsonPerfection.png';

export const crimsonPerfection: Technique = {
  name: 'Crimson Perfection',
  icon: icon,
  type: 'blood',
  realm: 'qiCondensation',
  tooltip: `For each <name>Blood Corruption</name> you have, lose <num>1%</num> health as <name>True Damage</name> and gain {buffSelf.amount} of {buffSelf.buff}.`,
  effects: [
    {
      kind: 'damageSelf',
      amount: {
        value: 0.01,
        stat: 'maxhp',
        scaling: bloodCorruption.name,
      },
      damageType: 'true',
    },
    {
      kind: 'buffSelf',
      buff: bloodReservoir,
      amount: {
        value: 2,
        stat: undefined,
        scaling: bloodCorruption.name,
      },
    },
  ],
};
