import { getFlatHealth } from '../../../util/battleLengthToTTK';
import icon from '../../../assets/item/clothing/glacialMail.png';
import { ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';

export const glacialMail: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 2),
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.1),
  },
  name: 'Glacial Mail',
  description:
    'Warming formations inscribed on the inner lining of this armour are the only thing that prevent its wearer from a deadly frozen fate. It is said that long ago a jealous and jilted lover wore this to many of her encounters with unsuspecting suitors, eventually filling a palace with those frozen in the throes of agonizing passion.',
  buffs: [
    {
      buff: {
        name: 'Glacial Mail',
        icon: icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, give your enemy {buffTarget.amount} of <name>Creeping Cold</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffTarget',
                buff: {
                  name: 'Creeping Cold',
                  icon: icon,
                  canStack: true,
                  stats: {
                    weakness: {
                      value: 5,
                      stat: undefined,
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
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const glacialMailPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.5),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.8),
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.2),
  },
  name: 'Glacial Mail+',
  description:
    'Warming formations inscribed on the inner lining of this armour are the only thing that prevent its wearer from a deadly frozen fate. It is said that long ago a jealous and jilted lover wore this to many of her encounters with unsuspecting suitors, eventually filling a palace with those frozen in the throes of agonizing passion.',
  buffs: [
    {
      buff: {
        name: 'Glacial Mail+',
        icon: icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, give your enemy {buffTarget.amount} of <name>Creeping Cold+</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffTarget',
                buff: {
                  name: 'Creeping Cold+',
                  icon: icon,
                  canStack: true,
                  stats: {
                    weakness: {
                      value: 6,
                      stat: undefined,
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
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const glacialMailS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('pillarCreation', 1.7),
  stats: {
    defense: getClothingDefense('pillarCreation', 3.5),
    maxhp: Math.floor(getFlatHealth('pillarCreation', 'Early') * 0.3),
  },
  name: 'Glacial Mail S',
  description:
    'Warming formations inscribed on the inner lining of this armour are the only thing that prevent its wearer from a deadly frozen fate. It is said that long ago a jealous and jilted lover wore this to many of her encounters with unsuspecting suitors, eventually filling a palace with those frozen in the throes of agonizing passion.',
  buffs: [
    {
      buff: {
        name: 'Glacial Mail S',
        icon: icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, give your enemy {buffTarget.amount} of <name>Creeping Cold S</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffTarget',
                buff: {
                  name: 'Creeping Cold S',
                  icon: icon,
                  canStack: true,
                  stats: {
                    weakness: {
                      value: 7,
                      stat: undefined,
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
                  upgradeKey: 'coldStacks',
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    eccentricDecree: harmonyStatUpgrade('stats_maxhp', 'Max Health'),
    inscription: harmonyStatUpgrade('stats_charisma', 'Charisma'),
    resonance: harmonyStacksStep('coldStacks', 'Creeping Cold S', 13),
  },
};

export const glacialMailUVI: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.7),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 3.5),
    maxhp: Math.floor(getFlatHealth('lifeFlourishing', 'Early') * 0.3),
  },
  name: 'Glacial Mail U (VI)',
  description:
    'Warming formations inscribed on the inner lining of this armour are the only thing that prevent its wearer from a deadly frozen fate. It is said that long ago a jealous and jilted lover wore this to many of her encounters with unsuspecting suitors, eventually filling a palace with those frozen in the throes of agonizing passion.',
  buffs: [
    {
      buff: {
        name: 'Glacial Mail U (VI)',
        icon: icon,
        canStack: false,
        stats: undefined,
        stacks: 1,
        tooltip:
          'Every time you take damage to your health, give your enemy {buffTarget.amount} of <name>Creeping Cold U</name>.',
        triggeredBuffEffects: [
          {
            trigger: 'takeDamage',
            effects: [
              {
                kind: 'buffTarget',
                buff: {
                  name: 'Creeping Cold U',
                  icon: icon,
                  canStack: true,
                  stats: {
                    weakness: {
                      value: 6,
                      stat: undefined,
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
                  upgradeKey: 'coldStacks',
                },
              },
            ],
          },
        ],
      },
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  icon: icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: glacialMailS,
  upgradeHarmonies: glacialMailS.upgradeHarmonies,
};

export const glacialMails = [glacialMail, glacialMailPlus, glacialMailS, glacialMailUVI];
