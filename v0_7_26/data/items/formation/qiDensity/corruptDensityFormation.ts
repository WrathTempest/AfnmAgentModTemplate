import { QiDensityFormationItem } from '../../../../types';
import { getRealmQi } from '../../../../util/getMaxQi';
import { getNumericReward } from '../../../../util/getNumericReward';
import icon from '../../../../assets/item/formation/corruptDensityFormation.png';
import { shadowSickness } from '../../../mine/shadowSickness';
import { yinyingGlobule } from '../../material/yinyingGlobule';

export const corruptDensityFormation: QiDensityFormationItem = {
  kind: 'formation',
  subkind: 'qiDensity',
  qi: Math.ceil(getRealmQi('coreFormation', 'Late') / 85),
  moneyCost: getNumericReward(130, 'coreFormation', 'Late'),
  buffs: [
    {
      name: 'Corrupted Qi (IV)',
      displayName: 'Corrupted Qi (IV)',
      icon,
      canStack: true,
      stats: {},
      onCombatStartEffects: [
        {
          kind: 'buffSelf',
          buff: shadowSickness,
          amount: {
            value: 2,
            stat: undefined,
          },
        },
      ],
      stacks: 3,
      stacksAreDays: true,
    },
  ],
  name: `Corrupt Density Formation`,
  description: `Setting this formation with a filtered <name>${yinyingGlobule.name}</name> and copious amounts of spirit stones, the supplied qi will be a dark and corrupted variant. This formation's exact purpose is unknown, but its infecting qi is a powerful stimulant if used correctly. However, the trade off is dangerous, and in some places as such, prohibited.`,
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  valueTier: 2,
};

export const overwhelmingCorruptDensityFormation: QiDensityFormationItem = {
  kind: 'formation',
  subkind: 'qiDensity',
  qi: Math.ceil(getRealmQi('coreFormation', 'Late') / 95),
  moneyCost: getNumericReward(150, 'coreFormation', 'Late'),
  buffs: [
    {
      name: 'Corrupted Qi (IV)',
      displayName: 'Corrupted Qi (IV)',
      icon,
      canStack: true,
      stats: {},
      onCombatStartEffects: [
        {
          kind: 'buffSelf',
          buff: shadowSickness,
          amount: {
            value: 4,
            stat: undefined,
          },
        },
      ],
      stacks: 3,
      stacksAreDays: true,
    },
  ],
  name: `Overwhelming Corrupt Density Formation`,
  description: `Very precisely setting  of this formation with a filtered <name>${yinyingGlobule.name}</name> and copious amounts of spirit stones forces the supplied qi to become dark and corrupted. This formation's exact purpose is unknown, but its infecting qi is a powerful stimulant if used correctly. However, the trade off is dangerous, and in some places as such, prohibited.`,
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  valueTier: 2,
};

export const corruptDensityFormations = [
  corruptDensityFormation,
  overwhelmingCorruptDensityFormation,
];
