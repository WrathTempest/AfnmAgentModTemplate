import { ArtefactEnchantment, ClothingEnchantment, TalismanEnchantment } from '../../../types/item';
import { realms } from '../../../types/realm';
import { expectedPowerPerMuscle } from '../../../types/stat';
import { getScaledStat } from '../../../util/entityUtils';
import { shadowSickness } from '../../mine/shadowSickness';

export const abyssalFuryTalismanEnchantments: TalismanEnchantment[] = realms.map(
  (realm): TalismanEnchantment => ({
    kind: `abyssal_fury_talisman_${realm}`,
    realm: realm,
    rarity: 'incandescent',
    itemKind: 'talisman',
    name: 'Abyssal Fury',
    combatStats: {
      power: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.125),
    },
    buffs: [
      {
        buff: shadowSickness,
        buffStacks: {
          value: realms.indexOf(realm) - 2,
          stat: undefined,
        },
      },
    ],
  }),
);

export const abyssalFuryClothingEnchantments: ClothingEnchantment[] = realms.map(
  (realm): ClothingEnchantment => ({
    kind: `abyssal_fury_clothing_${realm}`,
    realm: realm,
    rarity: 'incandescent',
    itemKind: 'clothing',
    name: 'Abyssal Anger',
    combatStats: {
      power: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.125),
    },
    buffs: [
      {
        buff: shadowSickness,
        buffStacks: {
          value: realms.indexOf(realm) - 2,
          stat: undefined,
        },
      },
    ],
  }),
);

export const abyssalFuryArtefactEnchantments: ArtefactEnchantment[] = realms.map(
  (realm): ArtefactEnchantment => ({
    kind: `abyssal_fury_artefact_${realm}`,
    realm: realm,
    rarity: 'incandescent',
    itemKind: 'artefact',
    name: 'Abyssal Violence',
    combatStats: {
      power: Math.floor(getScaledStat(realm, 'Late', expectedPowerPerMuscle) * 0.125),
    },
    buffs: [
      {
        buff: shadowSickness,
        buffStacks: {
          value: realms.indexOf(realm) - 2,
          stat: undefined,
        },
      },
    ],
  }),
);

export const abyssalFuryEnchantments = [
  ...abyssalFuryTalismanEnchantments,
  ...abyssalFuryClothingEnchantments,
  ...abyssalFuryArtefactEnchantments,
];
