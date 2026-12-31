import { getFlatHealth } from '../../../util/battleLengthToTTK';
import { ClothingItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { qiVial } from '../../techniques/none/immortalFang/qiVial';

import icon from '../../../assets/item/clothing/vialChargedCuirass.png';

export const vialChargedCuirassIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.6),
  stats: {
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Late') * 0.6),
    barrierMitigation: 5,
    defense: getClothingDefense('coreFormation', 0.5),
  },
  name: 'Vial-Charged Cuirass (IV)',
  description:
    'This set of armour contains complex formations that ignite with power when the potent qi of a qi vial touches them. Though not officially endorsed by the Immortal Fang Society due to its disregard of defensive properties, it remains a popular option for those who fight Realmbreakers. After all, the best defense is a devastating offense.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'coreFormation',
  buffs: [
    {
      buff: {
        name: 'Vial-Charged Cuirass (IV)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you spend <name>Qi Vials</name>, gain <num>1</num> stack of <name>Vial Empowerment</name>.',
        triggeredBuffEffects: [
          {
            trigger: `spend.${qiVial.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Vial Empowerment',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.15,
                      stat: 'power',
                      scaling: 'stacks',
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const vialChargedCuirassPlusIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.8),
  stats: {
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Late') * 1.2),
    barrierMitigation: 7,
    defense: getClothingDefense('coreFormation', 0.65),
  },
  name: 'Vial-Charged Cuirass+ (IV)',
  description:
    'This set of armour contains complex formations that ignite with power when the potent qi of a qi vial touches them. Though not officially endorsed by the Immortal Fang Society due to its disregard of defensive properties, it remains a popular option for those who fight Realmbreakers. After all, the best defense is a devastating offense.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'coreFormation',
  buffs: [
    {
      buff: {
        name: 'Vial-Charged Cuirass+ (IV)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you spend <name>Qi Vials</name>, gain <num>1</num> stack of <name>Vial Empowerment+</name>.',
        triggeredBuffEffects: [
          {
            trigger: `spend.${qiVial.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Vial Empowerment+',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.17,
                      stat: 'power',
                      scaling: 'stacks',
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const vialChargedCuirassSIV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('coreFormation', 0.9),
  stats: {
    maxbarrier: Math.floor(getFlatHealth('coreFormation', 'Late') * 1.8),
    barrierMitigation: 10,
    defense: getClothingDefense('coreFormation', 0.8),
  },
  name: 'Vial-Charged Cuirass S (IV)',
  description:
    'This set of armour contains complex formations that ignite with power when the potent qi of a qi vial touches them. Though not officially endorsed by the Immortal Fang Society due to its disregard of defensive properties, it remains a popular option for those who fight Realmbreakers. After all, the best defense is a devastating offense.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  buffs: [
    {
      buff: {
        name: 'Vial-Charged Cuirass S (IV)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you spend <name>Qi Vials</name>, gain {buffSelf.amount} of <name>Vial Empowerment S</name>.',
        triggeredBuffEffects: [
          {
            trigger: `spend.${qiVial.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Vial Empowerment S',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.2,
                      stat: 'power',
                      scaling: 'stacks',
                      upgradeKey: 'powerValue',
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  upgradeKey: 'stacks',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  upgradeHarmonies: {
    forge: harmonyStacksStep('stacks', "Vial Empowerment S's", 13),
    inscription: harmonyStatUpgrade('powerValue', "Vial Empowerment S's Power", { percent: 10 }),
    alchemical: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    resonance: harmonyStatUpgrade('stats_defense', 'Armour'),
  },
};

export const vialChargedCuirassUV: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 0.9),
  stats: {
    maxbarrier: Math.floor(getFlatHealth('pillarCreation', 'Late') * 1.8),
    barrierMitigation: 10,
    defense: getClothingDefense('pillarCreation', 0.8),
  },
  name: 'Vial-Charged Cuirass U (V)',
  description:
    'This set of armour contains complex formations that ignite with power when the potent qi of a qi vial touches them. Though not officially endorsed by the Immortal Fang Society due to its disregard of defensive properties, it remains a popular option for those who fight Realmbreakers. After all, the best defense is a devastating offense.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  upgradedFrom: vialChargedCuirassSIV,
  upgradeHarmonies: vialChargedCuirassSIV.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: 'Vial-Charged Cuirass U (V)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time you spend <name>Qi Vials</name>, gain <num>1</num> stack of <name>Vial Empowerment S</name>.',
        triggeredBuffEffects: [
          {
            trigger: `spend.${qiVial.name}`,
            effects: [
              {
                kind: 'buffSelf',
                buff: {
                  name: 'Vial Empowerment S (V)',
                  icon,
                  canStack: true,
                  stats: {
                    power: {
                      value: 0.2,
                      stat: 'power',
                      scaling: 'stacks',
                      upgradeKey: 'powerValue',
                    },
                  },
                  onRoundEffects: [
                    {
                      kind: 'negate',
                    },
                  ],
                  stacks: 1,
                },
                amount: {
                  value: 1,
                  stat: undefined,
                  upgradeKey: 'stacks',
                },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
};

export const vialChargedCuirasses = [
  vialChargedCuirassIV,
  vialChargedCuirassPlusIV,
  vialChargedCuirassSIV,
  vialChargedCuirassUV,
];
