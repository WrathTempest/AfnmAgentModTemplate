import { ClothingItem } from '../../../types';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { blossomHalveFlag, witheringBlossom } from '../../techniques/blossom/blossom';

import icon from '../../../assets/item/clothing/divinePlumageRaiment.png';

export const divinePlumageRaiment: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 8,
    critchance: 4,
  },
  name: 'Divine Plumage Raiment',
  description:
    'There are two camps to those who follow the path of blossom. One believes in continual deadly growth without end, the other believes in the cycle of death, rot, and rebirth. This raiment is a symbol of the latter, empowering itself by the energy of decay and growing ever stronger because of it.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Divine Plumage Raiment',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time blossoms halve, gain {buffSelf.amount} of <name>Withering Blossom</name>.',
        triggeredBuffEffects: [
          {
            trigger: blossomHalveFlag,
            effects: [
              {
                kind: 'buffSelf',
                buff: witheringBlossom,
                amount: {
                  value: 2,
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

export const divinePlumageRaimentPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.8),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 10,
    critchance: 5,
  },
  name: 'Divine Plumage Raiment+',
  description:
    'There are two camps to those who follow the path of blossom. One believes in continual deadly growth without end, the other believes in the cycle of death, rot, and rebirth. This raiment is a symbol of the latter, empowering itself by the energy of decay and growing ever stronger because of it.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
  buffs: [
    {
      buff: {
        name: 'Divine Plumage Raiment',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time blossoms halve, gain {buffSelf.amount} of <name>Withering Blossom</name>.',
        triggeredBuffEffects: [
          {
            trigger: blossomHalveFlag,
            effects: [
              {
                kind: 'buffSelf',
                buff: witheringBlossom,
                amount: {
                  value: 3,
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

export const divinePlumageRaimentS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 2.1),
  stats: {
    defense: getClothingDefense('pillarCreation', 0.5),
    barrierMitigation: 12,
    critchance: 6,
  },
  name: 'Divine Plumage Raiment S',
  description:
    'There are two camps to those who follow the path of blossom. One believes in continual deadly growth without end, the other believes in the cycle of death, rot, and rebirth. This raiment is a symbol of the latter, empowering itself by the energy of decay and growing ever stronger because of it.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStacksStep('blossomStacks', witheringBlossom.name, 5),
    alchemical: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_barrierMitigation', 'Barrier Effectiveness'),
    inscription: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
  buffs: [
    {
      buff: {
        name: 'Divine Plumage Raiment S',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time blossoms halve, gain {buffSelf.amount} of <name>Withering Blossom</name>.',
        triggeredBuffEffects: [
          {
            trigger: blossomHalveFlag,
            effects: [
              {
                kind: 'buffSelf',
                buff: witheringBlossom,
                amount: {
                  value: 4,
                  stat: undefined,
                  upgradeKey: 'blossomStacks',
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

export const divinePlumageRaimentUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 2.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    barrierMitigation: 16,
    critchance: 8,
  },
  name: 'Divine Plumage Raiment U (VI)',
  description:
    'There are two camps to those who follow the path of blossom. One believes in continual deadly growth without end, the other believes in the cycle of death, rot, and rebirth. This raiment is a symbol of the latter, empowering itself by the energy of decay and growing ever stronger because of it.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: divinePlumageRaimentS,
  upgradeHarmonies: divinePlumageRaimentS.upgradeHarmonies,
  buffs: [
    {
      buff: {
        name: 'Divine Plumage Raiment U (VI)',
        icon,
        canStack: false,
        stats: undefined,
        tooltip:
          'Each time blossoms halve, gain {buffSelf.amount} of <name>Withering Blossom</name>.',
        triggeredBuffEffects: [
          {
            trigger: blossomHalveFlag,
            effects: [
              {
                kind: 'buffSelf',
                buff: witheringBlossom,
                amount: {
                  value: 5,
                  stat: undefined,
                  upgradeKey: 'blossomStacks',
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

export const divinePlumageRaiments = [
  divinePlumageRaiment,
  divinePlumageRaimentPlus,
  divinePlumageRaimentS,
  divinePlumageRaimentUVI,
];
