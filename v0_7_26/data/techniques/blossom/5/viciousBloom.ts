import { viciousBloomVfx } from '../../../vfx/signatures/vicious-bloom';
import { Technique } from '../../../../types/technique';

import icon from '../../../../assets/techniques/blossom/viciousBloom.png';
import {
  blossomFlag,
  fragrantBlossom,
  razorBlossom,
  ironBlossom,
  radiantBlossom,
  toxicBlossom,
  witheringBlossom,
  sovereignBlossom,
} from '../blossom';
import { createDamageUpgradeMap } from '../../mastery/createUpgradeMap';
import { flag } from '../../../../util/flag';

const at90Checks = [
  razorBlossom,
  ironBlossom,
  radiantBlossom,
  toxicBlossom,
  witheringBlossom,
  sovereignBlossom,
  fragrantBlossom,
]
  .map((b) => `(${flag(b.name)} >= 90)`)
  .join(' + ');

const viciousBloomBonus = `1 + (${at90Checks}) * 0.5`;

export const viciousBloom: Technique = {
  vfx: [viciousBloomVfx],
  name: 'Vicious Bloom',
  icon: icon,
  type: 'blossom',
  realm: 'pillarCreation',
  tooltip: `Deal {damage.amount} damage for each <name>Blossom</name> you have. For each <name>Blossom</name> type at <num>90</num> stacks, increase this by <num>50%</num>.`,
  effects: [
    {
      kind: 'damage',
      amount: {
        value: 0.05,
        stat: 'power',
        scaling: blossomFlag,
        eqn: viciousBloomBonus,
        upgradeKey: 'power',
      },
    },
  ],
  upgradeMasteries: {
    power: createDamageUpgradeMap('power', 'empowered'),
  },
};
