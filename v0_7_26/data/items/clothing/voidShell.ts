import { ClothingItem } from '../../../types/item';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/clothing/voidShell.png';

export const voidShell: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.8),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2.0),
    barrierMitigation: 5,
  },
  buffs: [
    {
      buff: {
        name: 'Void Shell',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Shell',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 10,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 10 * 5,
                    stat: undefined,
                  },
                },
                barrierMitigation: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 2 * 5,
                    stat: undefined,
                  },
                },
              },
              afterTechniqueEffects: [
                {
                  kind: 'add',
                  amount: {
                    value: -1,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 5,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Shell',
  description:
    "Armour shaped from the densest materials drawn out of the Shugou Chasm's deepest passages. Each piece is layered under crushing pressure during forging, and that compression is never fully released. It takes a smith who has spent years working chasm ore to produce finished plate that holds together at all.",
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const voidShellPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2.2),
    barrierMitigation: 9,
  },
  buffs: [
    {
      buff: {
        name: 'Void Shell+',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Shell',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 10,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 10 * 6,
                    stat: undefined,
                  },
                },
                barrierMitigation: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 2 * 6,
                    stat: undefined,
                  },
                },
              },
              afterTechniqueEffects: [
                {
                  kind: 'add',
                  amount: {
                    value: -1,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 6,
              stat: undefined,
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Shell+',
  description:
    "Armour shaped from the densest materials drawn out of the Shugou Chasm's deepest passages. Each piece is layered under crushing pressure during forging, and that compression is never fully released. It takes a smith who has spent years working chasm ore to produce finished plate that holds together at all.",
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const voidShellS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 2.4),
    barrierMitigation: 13,
  },
  buffs: [
    {
      buff: {
        name: 'Void Shell S',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Shell',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 10,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 10 * 7,
                    stat: undefined,
                  },
                },
                barrierMitigation: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 2 * 7,
                    stat: undefined,
                  },
                },
              },
              afterTechniqueEffects: [
                {
                  kind: 'add',
                  amount: {
                    value: -1,
                    stat: undefined,
                  },
                },
              ],
              stacks: 1,
            },
            amount: {
              value: 7,
              stat: undefined,
              upgradeKey: 'compressedShellStacks',
            },
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Void Shell S',
  description:
    "Armour shaped from the densest materials drawn out of the Shugou Chasm's deepest passages. Each piece is layered under crushing pressure during forging, and that compression is never fully released. It takes a smith who has spent years working chasm ore to produce finished plate that holds together at all.",
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    alchemical: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStacksStep('compressedShellStacks', 'Compressed Shell', 3),
  },
};

export const voidShells = [voidShell, voidShellPlus, voidShellS];
