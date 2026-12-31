import {
  ClothingEnchantment,
  CraftingEquipmentEnchantment,
  EnchantmentMap,
  rarities,
  realms,
} from '../../../types';
import { createEnchantmentMap } from '../../../util/createEnchantmentMap';

const basePillRecoveryEnchants = <T extends 'clothing' | 'cauldron'>(itemKind: T) =>
  realms.flatMap(
    (realm) =>
      rarities.map((rarity) => ({
        kind: `pillRecovery_${itemKind}_${realm}_${rarity}`,
        realm,
        rarity,
        itemKind,
        name: 'Pill Recovery',
      })),
  );

// itemEffectiveness scales per-realm and per-rarity so high-tier Pill Recovery is meaningfully stronger.
const itemEffectivenessFor = (realmIndex: number, rarityIndex: number): number =>
  Math.floor((realmIndex - 2) * 3 + rarityIndex * 3);

export const pillRecoveryEnchants: ClothingEnchantment[] = basePillRecoveryEnchants(
  'clothing',
).map((e) => ({
  ...e,
  combatStats: {
    pillReplication: 1,
    itemEffectiveness: itemEffectivenessFor(realms.indexOf(e.realm), rarities.indexOf(e.rarity)),
  },
}));

export const pillRecoveryCauldronEnchants: CraftingEquipmentEnchantment[] =
  basePillRecoveryEnchants('cauldron').map((e) => ({
    ...e,
    stats: {
      pillReplication: 1,
      itemEffectiveness: itemEffectivenessFor(realms.indexOf(e.realm), rarities.indexOf(e.rarity)),
    },
  }));

export const pillRecoveryEnchantsMap: EnchantmentMap<ClothingEnchantment> =
  createEnchantmentMap(pillRecoveryEnchants);

export const pillRecoveryCauldronEnchantsMap: EnchantmentMap<CraftingEquipmentEnchantment> =
  createEnchantmentMap(pillRecoveryCauldronEnchants);