import { Buff, ClothingItem } from '../../../types';
import { getClothingDefense } from '../../../util/entityUtils';
import { getClothingCharisma } from '../../../util/getClothingCharisma';
import { harmonyStacksStep, harmonyStatUpgrade } from '../../../util/harmonyUpgradeHelpers';
import icon from '../../../assets/item/clothing/grudgePlate.png';
import shieldIcon from '../../../assets/blessing/regeneratingShield.png';

const grudgeBuff: Buff = {
  name: 'Conscious Construct',
  icon,
  tooltip: `Every time you take damage to your health, gain {buffSelf.amount} of {buffSelf.buff}.`,
  canStack: false,
  stats: undefined,
  triggeredBuffEffects: [
    {
      trigger: 'takeDamage',
      effects: [
        {
          kind: 'buffSelf',
          buff: {
            name: 'Protective Coating',
            icon: shieldIcon,
            canStack: true,
            stats: {
              barrierMitigation: {
                value: 2,
                stat: undefined,
                scaling: 'stacks',
                upgradeKey: 'coatingMitigation',
                max: {
                  value: 80,
                  stat: undefined,
                },
              },
            },
            onRoundEffects: [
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
            value: 1,
            stat: undefined,
            upgradeKey: 'coatingStacks',
          },
        },
      ],
    },
  ],
  stacks: 1,
};

export const grudgePlate: ClothingItem = {
  kind: 'clothing',
  charisma: -getClothingCharisma('pillarCreation', 0.3),
  stats: {
    defense: getClothingDefense('pillarCreation', 2),
  },
  buffs: [
    {
      buff: grudgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Grudge Plate',
  description:
    'Beasts across the land have rarely had the opportunity to be blessed with a high density influx of qither, and to this day it is unknown when or how this phenomena occurs. Those beasts can gather and condense qither seemingly effortlessly, and at an efficiency that puts cultivators to shame. They become immediate targets as their bodies are treasures for those skilled in the art of crafting. This plate is a result of fusing their bones and scales with a simple control construct. The aesthetics of the designer were quite narrow, leaving it with quite the fierce look. Wearers of this piece will have trouble making many friends, but it seems that was ignored for the goal of having a final life saving treasure in times of need, as when the user is injured it utilizes its pool of qither to improve the effectiveness of their barriers.',
  icon,
  stacks: 1,
  rarity: 'empowered',
  realm: 'pillarCreation',
};

export const grudgePlatePlus: ClothingItem = {
  kind: 'clothing',
  charisma: -getClothingCharisma('pillarCreation', 0.4),
  stats: {
    defense: getClothingDefense('pillarCreation', 2.5),
  },
  buffs: [
    {
      buff: grudgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Grudge Plate+',
  description:
    'Beasts across the land have rarely had the opportunity to be blessed with a high density influx of qither, and to this day it is unknown when or how this phenomena occurs. Those beasts can gather and condense qither seemingly effortlessly, and at an efficiency that puts cultivators to shame. They become immediate targets as their bodies are treasures for those skilled in the art of crafting. This plate is a result of fusing their bones and scales with a simple control construct. The aesthetics of the designer were quite narrow, leaving it with quite the fierce look. Wearers of this piece will have trouble making many friends, but it seems that was ignored for the goal of having a final life saving treasure in times of need, as when the user is injured it utilizes its pool of qither to improve the effectiveness of their barriers.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'pillarCreation',
};

export const grudgePlateS: ClothingItem = {
  kind: 'clothing',
  charisma: -getClothingCharisma('pillarCreation', 0.5),
  stats: {
    defense: getClothingDefense('pillarCreation', 3),
  },
  buffs: [
    {
      buff: grudgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Grudge Plate S',
  description:
    'Beasts across the land have rarely had the opportunity to be blessed with a high density influx of qither, and to this day it is unknown when or how this phenomena occurs. Those beasts can gather and condense qither seemingly effortlessly, and at an efficiency that puts cultivators to shame. They become immediate targets as their bodies are treasures for those skilled in the art of crafting. This plate is a result of fusing their bones and scales with a simple control construct. The aesthetics of the designer were quite narrow, leaving it with quite the fierce look. Wearers of this piece will have trouble making many friends, but it seems that was ignored for the goal of having a final life saving treasure in times of need, as when the user is injured it utilizes its pool of qither to improve the effectiveness of their barriers.',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'pillarCreation',
  upgradeHarmonies: {
    inscription: harmonyStatUpgrade('stats_defense', 'Armour'),
    forge: harmonyStacksStep('coatingStacks', 'Protective Coating', 13),
    resonance: harmonyStatUpgrade('coatingMitigation', 'Barrier Effectiveness', {
        percent: 10,
      }),
  },
};

export const grudgePlateUVI: ClothingItem = {
  kind: 'clothing',
  charisma: -getClothingCharisma('lifeFlourishing', 0.5),
  stats: {
    defense: getClothingDefense('lifeFlourishing', 3),
  },
  buffs: [
    {
      buff: grudgeBuff,
      buffStacks: {
        value: 1,
        stat: undefined,
      },
    },
  ],
  name: 'Grudge Plate U (VI)',
  description:
    'Beasts across the land have rarely had the opportunity to be blessed with a high density influx of qither, and to this day it is unknown when or how this phenomena occurs. Those beasts can gather and condense qither seemingly effortlessly, and at an efficiency that puts cultivators to shame. They become immediate targets as their bodies are treasures for those skilled in the art of crafting. This plate is a result of fusing their bones and scales with a simple control construct. The aesthetics of the designer were quite narrow, leaving it with quite the fierce look. Wearers of this piece will have trouble making many friends, but it seems that was ignored for the goal of having a final life saving treasure in times of need, as when the user is injured it utilizes its pool of qither to improve the effectiveness of their barriers.',
  icon,
  stacks: 1,
  rarity: 'resplendent',
  realm: 'lifeFlourishing',
  upgradedFrom: grudgePlateS,
  upgradeHarmonies: grudgePlateS.upgradeHarmonies,
};

export const grudgePlates = [grudgePlate, grudgePlatePlus, grudgePlateS, grudgePlateUVI];
