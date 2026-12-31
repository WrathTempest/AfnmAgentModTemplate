import type { Item } from '../../types/item';
import { Realm, realms } from '../../types/realm';

export type ShopMode = 'buy' | 'sell' | 'deposit' | 'withdraw';

export interface ShopItemEntry {
  item: Item;
  reputation: number;
  valueModifier: number;
}

/**
 * Filters out items the player already knows from the buy list.
 *
 * In buy mode, items the player already possesses (recipes they've learned,
 * crafting actions they've unlocked, combat techniques they've mastered,
 * condensation arts they've selected, ...) are filtered out so the player
 * isn't asked to re-buy something they already have. Other modes pass
 * items through unchanged.
 *
 * Condensation arts have a second gating rule: they only matter during the
 * qiCondensation / coreFormation breakthrough phases. Once the player has
 * progressed past coreFormation, every condensation art is filtered out
 * because the player can no longer benefit from choosing one. Condensation
 * arts are stored on `state.breakthrough.qiCondensation.art` as an
 * `ItemDesc` (with just the name), so the helper takes the player's current
 * realm plus a pre-resolved set of art names the player has already picked.
 *
 * Exported for testability: see
 * `ShopComponent.filterKnownShopItems.issue8195.test.ts`,
 * `ShopComponent.filterKnownShopItems.issue8570.test.ts`, and
 * `ShopComponent.filterKnownShopItems.issue8628.test.ts`.
 */
export const filterKnownShopItems = (
  items: ShopItemEntry[],
  mode: ShopMode,
  playerRealm: Realm,
  knownRecipeNames: Set<string>,
  knownCraftingTechniqueNames: Set<string>,
  knownTechniqueNames: Set<string>,
  knownArtNames: Set<string>,
  knownManualNames?: ReadonlySet<string>,
): ShopItemEntry[] => {
  if (mode !== 'buy') {
    return items;
  }
  // Condensation arts only matter at qiCondensation and coreFormation. Any
  // realm index strictly above coreFormation means the player has already
  // moved past the phases where an art can be selected, so the art is no
  // longer useful and must not appear in shops.
  const playerRealmIdx = realms.indexOf(playerRealm);
  const coreFormationIdx = realms.indexOf('coreFormation');
  const isAboveCoreFormation = playerRealmIdx > coreFormationIdx;

  return items.filter((entry) => {
    if (entry.item.kind === 'manual' && knownManualNames?.has(entry.item.name)) {
      return false;
    }
    if (entry.item.kind === 'recipe' && knownRecipeNames.has(entry.item.name)) {
      return false;
    }
    if (entry.item.kind === 'action' && knownCraftingTechniqueNames.has(entry.item.name)) {
      return false;
    }
    if (
      entry.item.kind === 'technique' &&
      entry.item.subKind === 'technique' &&
      knownTechniqueNames.has(entry.item.name)
    ) {
      return false;
    }
    if (entry.item.kind === 'condensation_art') {
      if (isAboveCoreFormation) {
        return false;
      }
      if (knownArtNames.has(entry.item.name)) {
        return false;
      }
    }
    return true;
  });
};
