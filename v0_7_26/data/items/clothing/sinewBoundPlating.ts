import { Buff, ClothingItem } from '../../../types';
import { harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { aspectType } from '../../techniques/cloud/cloud';
import iconAsset from '../../../assets/item/clothing/DragonSinewPlatingS.png';

const stormBoon: Buff = {
  name: 'Draconic Boon',
  icon: iconAsset,
  canStack: true,
  maxStacks: 50,
  stats: {
    damageBoost: { value: 1, stat: undefined, scaling: 'stacks' },
    barrierBoost: { value: 1, stat: undefined, scaling: 'stacks' },
    healingBoost: { value: 1, stat: undefined, scaling: 'stacks' },
  },
  onRoundEffects: [{ kind: 'multiply', amount: { value: -0.5, stat: undefined } }],
  stacks: 1,
};

const armorBuff: Buff = {
  name: "Storm's Boon",
  icon: iconAsset,
  canStack: false,
  stats: undefined,
  tooltip: `Each time you gain a stack of any <name>${aspectType}</name>, gain {intercept.buffSelf.amount} of <name>${stormBoon.name}</name>.`,
  interceptBuffEffects: [
    {
      buffType: aspectType,
      effects: [
        {
          kind: 'buffSelf',
          buff: stormBoon,
          amount: { value: 1, stat: undefined, eqn: 'intercepted' },
        },
      ],
    },
  ],
  stacks: 1,
};

export const sinewBoundPlating: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.55),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 0.8),
    cloudBoost: 15,
  },
  buffs: [{ buff: armorBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Dragon Sinew Plating',
  description:
    "The tempered connective sinew of dragon beasts sew together refined scale essence to create a plating blessed just a much as the dragon's themselves. During the reign of the Gian, the dragon beasts were hunted so viciously that their presence in Linghe nearly vanished. Time heals as wounds and their resurgence, albeit a mystery, has been noted by my researchers. With their return, many powerful lost artefacts may soon return to the world.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'empowered',
  realm: 'lifeFlourishing',
};

export const sinewBoundPlatingPlus: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.65),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1),
    cloudBoost: 25,
  },
  buffs: [{ buff: armorBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Dragon Sinew Plating+',
  description:
    "The tempered connective sinew of dragon beasts sew together refined scale essence to create a plating blessed just a much as the dragon's themselves. During the reign of the Gian, the dragon beasts were hunted so viciously that their presence in Linghe nearly vanished. Time heals as wounds and their resurgence, albeit a mystery, has been noted by my researchers. With their return, many powerful lost artefacts may soon return to the world.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
};

export const sinewBoundPlatingS: ClothingItem = {
  kind: 'clothing',
  charisma: getClothingCharisma('lifeFlourishing', 0.75),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 1.2),
    cloudBoost: 35,
  },
  buffs: [{ buff: armorBuff, buffStacks: { value: 1, stat: undefined } }],
  name: 'Dragon Sinew Plating S',
  description:
    "The tempered connective sinew of dragon beasts sew together refined scale essence to create a plating blessed just a much as the dragon's themselves. During the reign of the Gian, the dragon beasts were hunted so viciously that their presence in Linghe nearly vanished. Time heals as wounds and their resurgence, albeit a mystery, has been noted by my researchers. With their return, many powerful lost artefacts may soon return to the world.",
  icon: iconAsset,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'lifeFlourishing',
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('stats_defense', 'Armour'),
    alchemical: harmonyStatUpgrade('stats_cloudBoost', 'Cloud Boost'),
    enhancingEcho: harmonyStatUpgrade('stats_charisma', 'Charisma'),
  },
};

export const sinewBoundPlatings = [sinewBoundPlating, sinewBoundPlatingPlus, sinewBoundPlatingS];
