import { TalismanItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

import icon from '../../../assets/item/talisman/compressedArmourTalisman.png';

export const compressedArmourTalisman: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Compressed Armour Talisman',
        icon,
        maxStacks: 5,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Armour',
              icon,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 15 * 5,
                    stat: undefined,
                  },
                },
                barrierMitigation: {
                  value: 1,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 5,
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
              cantUpgrade: true,
            },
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
  name: 'Compressed Armour Talisman',
  description:
    'Energised by the compressed energy of the materials that lie deep in the crushing pressures of the Shugou Chasm, this talisman makes the wearers skin pulse as hard as the beasts the roam those terrible depths.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const compressedArmourTalismanPlus: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Compressed Armour Talisman+',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Armour',
              icon,
              maxStacks: 6,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 15 * 6,
                    stat: undefined,
                  },
                },
                barrierMitigation: {
                  value: 2,
                  stat: undefined,
                  scaling: 'stacks',
                  max: {
                    value: 12,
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
              cantUpgrade: true,
            },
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
  name: 'Compressed Armour Talisman+',
  description:
    'Energised by the compressed energy of the materials that lie deep in the crushing pressures of the Shugou Chasm, this talisman makes the wearers skin pulse as hard as the beasts the roam those terrible depths.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const compressedArmourTalismanS: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Compressed Armour Talisman S',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Armour',
              icon,
              canStack: true,
              maxStacks: 7,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  upgradeKey: 'protection',
                  max: {
                    value: 15 * 7,
                    stat: undefined,
                    upgradeKey: 'protection',
                  },
                },
                barrierMitigation: {
                  value: 3,
                  stat: undefined,
                  scaling: 'stacks',
                  upgradeKey: 'barrierMit',
                  max: {
                    value: 3 * 7,
                    stat: undefined,
                    upgradeKey: 'barrierMit',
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
              cantUpgrade: true,
            },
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
  name: 'Compressed Armour Talisman S',
  description:
    'Energised by the compressed energy of the materials that lie deep in the crushing pressures of the Shugou Chasm, this talisman makes the wearers skin pulse as hard as the beasts the roam those terrible depths.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    eccentricDecree: harmonyStatUpgrade('protection', 'Protection', {
        tooltip: 'Increase <name>Protection</name> gained per stack by <num>{change}%</num>',
      }),
    forge: harmonyStatUpgrade('barrierMit', 'Barrier Effectiveness', {
        tooltip:
          'Increase <name>Barrier Effectiveness</name> gained per stack by <num>{change}%</num>',
      }),
  },
};

export const compressedArmourTalismanUVI: TalismanItem = {
  kind: 'talisman',
  buffs: [
    {
      buff: {
        name: 'Compressed Armour Talisman U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        onRoundStartEffects: [
          {
            kind: 'buffSelf',
            buff: {
              name: 'Compressed Armour',
              icon,
              maxStacks: 8,
              canStack: true,
              stats: {
                protection: {
                  value: 15,
                  stat: undefined,
                  scaling: 'stacks',
                  upgradeKey: 'protection',
                  max: {
                    value: 15 * 8,
                    stat: undefined,
                    upgradeKey: 'protection',
                  },
                },
                barrierMitigation: {
                  value: 4,
                  stat: undefined,
                  scaling: 'stacks',
                  upgradeKey: 'barrierMit',
                  max: {
                    value: 4 * 8,
                    stat: undefined,
                    upgradeKey: 'barrierMit',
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
              value: 8,
              stat: undefined,
              cantUpgrade: true,
            },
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
  name: 'Compressed Armour Talisman U (VI)',
  description:
    'Energised by the compressed energy of the materials that lie deep in the crushing pressures of the Shugou Chasm, this talisman makes the wearers skin pulse as hard as the beasts the roam those terrible depths.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: compressedArmourTalismanS,
  upgradeHarmonies: compressedArmourTalismanS.upgradeHarmonies,
};

export const compressedArmourTalismans = [
  compressedArmourTalisman,
  compressedArmourTalismanPlus,
  compressedArmourTalismanS,
  compressedArmourTalismanUVI,
];
