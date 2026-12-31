import { ClothingItem } from '../../../types/item';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { ironBlossom, razorBlossom } from '../../techniques/blossom/blossom';
import iconAsset from '../../../assets/item/clothing/ThornwrapBindings.png';

const description =
  'The Yanshi Yun campaigns brought Nine Mountain fist practitioners into contact with island flora unlike anything in the central lands. Thornbriar tangles dense enough to stall an advance, seed casings that shattered on impact and left cut patterns across exposed skin. What was stranger yet, however, were the ruins. Remains of ancient civilisations that built atop one another, all lost to the ravages of time. Ever since, the land has fascinated scholars, many of which lose their lives trying to catalogue the wonders in the deadly place.';

export const thornwrapBindings: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.9),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    critchance: 5,
    fistBoost: 15,
    blossomBoost: 15,
  },
  buffs: [
    {
      buff: {
        name: 'Thornwrap Bindings',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain <num>1</num> stack of <name>${razorBlossom.name}</name> and <num>1</num> stack of <name>${ironBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: razorBlossom,
                amount: { value: 1, stat: undefined },
              },
              {
                kind: 'buffSelf',
                buff: ironBlossom,
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Thornwrap Bindings',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const thornwrapBindingsPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.0),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    critchance: 6,
    fistBoost: 20,
    blossomBoost: 20,
  },
  buffs: [
    {
      buff: {
        name: 'Thornwrap Bindings+',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain <num>1</num> stack of <name>${razorBlossom.name}</name> and <num>1</num> stack of <name>${ironBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: razorBlossom,
                amount: { value: 1, stat: undefined },
              },
              {
                kind: 'buffSelf',
                buff: ironBlossom,
                amount: { value: 1, stat: undefined },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Thornwrap Bindings+',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const thornwrapBindingsS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 1.1),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.5),
    critchance: 7,
    fistBoost: 25,
    blossomBoost: 25,
  },
  buffs: [
    {
      buff: {
        name: 'Thornwrap Bindings S',
        icon: iconAsset,
        canStack: false,
        stats: undefined,
        tooltip: `Each time you use a <name>Fist</name> technique, gain {buffSelf.amount} of <name>${razorBlossom.name}</name> and {buffSelf.amount} of <name>${ironBlossom.name}</name>.`,
        triggeredBuffEffects: [
          {
            trigger: 'use.fist',
            effects: [
              {
                kind: 'buffSelf',
                buff: razorBlossom,
                amount: { value: 2, stat: undefined, upgradeKey: 'blossomStacks' },
              },
              {
                kind: 'buffSelf',
                buff: ironBlossom,
                amount: { value: 2, stat: undefined, upgradeKey: 'blossomStacks' },
              },
            ],
          },
        ],
        stacks: 1,
      },
      buffStacks: { value: 1, stat: undefined },
    },
  ],
  name: 'Thornwrap Bindings S',
  description,
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    resonance: harmonyStatUpgrade('stats_critchance', 'Crit Chance', { percent: 10 }),
    alchemical: harmonyStatUpgrade('stats_fistBoost', 'Fist Boost'),
    inscription: harmonyStatUpgrade('stats_blossomBoost', 'Blossom Boost'),
    enhancingEcho: harmonyStacksStep(
      'blossomStacks',
      [razorBlossom.name, ironBlossom.name],
      9,
    ),
    eccentricDecree: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const thornwrapBindingss = [thornwrapBindings, thornwrapBindingsPlus, thornwrapBindingsS];
