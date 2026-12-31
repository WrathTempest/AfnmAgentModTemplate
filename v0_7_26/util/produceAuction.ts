import Prando from 'prando';
import {
  auctionCharactersByRealm,
  resolveCompanionAuctionCharacters,
  resolveSectAuctionCharacters,
} from '../data/auction/characters/characters';
import { auctionItemPool } from '../data/auction/itemPool';
import { enchantments } from '../data/enchantment/enchantments';
import { sixfoldRecastingPill } from '../data/items/pills/consumablePills/sixfoldRecastingPill';
import { harmonyConfigs } from '../harmony';
import {
  Auction,
  AuctionCharacter,
  AuctionCharacterData,
  AuctionItem,
  AuctionItemDef,
} from '../types/auction';
import { RecipeHarmonyType } from '../types/crafting';
import { Enchantment, ItemKind, TechniqueCrystalItem } from '../types/item';
import { rarities } from '../types/rarity';
import { Realm, realms } from '../types/realm';
import { getItemCost } from './getItemCost';
import { getNumericReward } from './getNumericReward';
import { evalExp } from './evalExpNoFloor';
import { itemFlag } from './flag';
import type { SectState } from '../types/sect';

/** Item kinds the auction styles into "perfect versions" by stamping a random
 *  harmony + realm-derived quality on top of the rolled enchantment. Matches
 *  the kinds the harmony stat table covers, so the augment actually grants
 *  something for these items. */
const AUCTION_PERFECT_KINDS = new Set<ItemKind>([
  'clothing',
  'talisman',
  'artefact',
  'cauldron',
  'mount',
]);

const AUCTION_PERFECT_QUALITY_CAP = 9;
/** Chance an eligible equipment listing is upgraded into a harmony-bearing
 *  "perfect version". Keeps them a rare treat rather than guaranteed on every
 *  piece of gear. */
const AUCTION_PERFECT_CHANCE = 0.3;
const RECASTING_PILL_CHANCE = 0.03;
const harmonyTypes = Object.keys(harmonyConfigs) as RecipeHarmonyType[];

const stacksMap: Record<ItemKind, { min: number; max: number }> = {
  battle_treasure: { min: 1, max: 1 },
  clothing: {
    min: 1,
    max: 1,
  },
  talisman: {
    min: 1,
    max: 1,
  },
  artefact: {
    min: 1,
    max: 1,
  },
  mount: {
    min: 1,
    max: 1,
  },
  cauldron: {
    min: 1,
    max: 1,
  },
  flame: {
    min: 1,
    max: 1,
  },
  fruit: {
    min: 1,
    max: 5,
  },
  elixir: {
    min: 1,
    max: 8,
  },
  recipe: {
    min: 1,
    max: 1,
  },
  technique: {
    min: 1,
    max: 3,
  },
  action: {
    min: 1,
    max: 1,
  },
  transport_seal: {
    min: 1,
    max: 5,
  },
  enchantment: {
    min: 1,
    max: 1,
  },
  pill: {
    min: 2,
    max: 8,
  },
  recuperation: {
    min: 2,
    max: 8,
  },
  formation: {
    min: 1,
    max: 1,
  },
  breakthrough: {
    min: 1,
    max: 1,
  },
  material: {
    min: 1,
    max: 5,
  },
  flare: {
    min: 10,
    max: 100,
  },
  mystical_key: {
    min: 1,
    max: 3,
  },
  condensation_art: {
    min: 1,
    max: 1,
  },
  treasure: {
    min: 1,
    max: 1,
  },
  pillar_shard: {
    min: 1,
    max: 1,
  },
  trophy: {
    min: 1,
    max: 1,
  },
  blueprint: {
    min: 1,
    max: 1,
  },
  concoction: {
    min: 2,
    max: 8,
  },
  consumable: {
    min: 4,
    max: 9,
  },
  token: {
    min: 2,
    max: 8,
  },

  attunement_gem: {
    min: 2,
    max: 8,
  },
  misc: {
    min: 2,
    max: 8,
  },
  upgrade: {
    min: 1,
    max: 1,
  },
  reagent: {
    min: 2,
    max: 5,
  },
  life_essence: {
    min: 1,
    max: 1,
  },
  device: {
    min: 1,
    max: 1,
  },
  ore_extractor: {
    min: 1,
    max: 1,
  },
  manual: {
    min: 1,
    max: 1,
  },
  pillar_pattern: {
    min: 1,
    max: 1,
  },
  local_map: {
    min: 1,
    max: 1,
  },
};

const costMult: Record<ItemKind, number> = {
  battle_treasure: 1,
  clothing: 1,
  talisman: 1,
  artefact: 1,
  mount: 1,
  cauldron: 1,
  flame: 1,
  fruit: 1,
  elixir: 1,
  recipe: 1,
  technique: 4,
  action: 1,
  transport_seal: 1,
  enchantment: 1,
  pill: 1,
  recuperation: 1,
  formation: 1,
  breakthrough: 1,
  pillar_shard: 1,
  material: 1,
  flare: 1,
  mystical_key: 1,
  condensation_art: 1,
  blueprint: 1,
  trophy: 1,
  treasure: 1,
  concoction: 1,
  consumable: 1,
  token: 1,
  misc: 1,
  attunement_gem: 1,
  upgrade: 1,
  reagent: 1,
  life_essence: 1,
  device: 1,
  ore_extractor: 1,
  manual: 4,
  pillar_pattern: 1,
  local_map: 1,
};

export const produceAuction = (
  realm: Realm,
  flags: Record<string, number>,
  heldPatterns: Set<string> = new Set(),
  knownTechniques: Set<string> = new Set(),
  knownCraftingTechniques: Set<string> = new Set(),
  sectState?: SectState,
): Auction => {
  realm = realms.indexOf(realm) < realms.indexOf('qiCondensation') ? 'qiCondensation' : realm;

  const rng = new Prando();

  const selectedCharacters: AuctionCharacter[] = [];

  // Use realm-specific base pool, falling back to qiCondensation for lower realms
  const basePool = auctionCharactersByRealm[realm] ?? auctionCharactersByRealm['qiCondensation']!;

  // Companions whose unlock condition is met, with relationship-aware dialogue
  const companions = resolveCompanionAuctionCharacters(realm, flags);
  const sectCharacters = resolveSectAuctionCharacters(realm, sectState, rng);

  const allCharacters = [...basePool, ...companions, ...sectCharacters].filter(
    (c) => !c.condition || evalExp(c.condition, flags),
  );

  while (selectedCharacters.length < 6 && allCharacters.length > 0) {
    const characters = allCharacters.splice(rng.nextInt(0, allCharacters.length - 1), 1);
    selectedCharacters.push(...characters);
  }

  const characterData: AuctionCharacterData[] = selectedCharacters.map(
    (e): AuctionCharacterData => {
      const funds = Math.floor(
        getNumericReward(10000, realm, 'Early') * rng.next(e.funds.min, e.funds.max),
      );
      return {
        character: e,
        startFunds: funds,
        remainingFunds: funds,
        bidDesirePenalty: 0,
        abilityDesirePenalty: 0,
      };
    },
  );

  const isCrystalFullyKnown = (item: TechniqueCrystalItem): boolean => {
    const allPrimary = item.techniques.every((t) => knownTechniques.has(t));
    const allFallback = item.fallbackTechniques.every((t) => knownTechniques.has(t));
    return allPrimary && allFallback;
  };

  const itemPool = auctionItemPool[realm].filter((e) => {
    if (!evalExp(e.condition, flags)) return false;
    if (rng.next(0, 1) > e.chance) return false;
    if (e.item.kind === 'recipe' && evalExp(`recipe_${itemFlag(e.item.name)}`, flags)) return false;
    if (e.item.kind === 'pillar_pattern' && heldPatterns.has(e.item.name)) return false;
    if (e.item.kind === 'action' && knownCraftingTechniques.has(e.item.technique)) return false;
    const crystal = e.item as TechniqueCrystalItem;
    if (
      e.item.kind === 'technique' &&
      crystal.subKind === 'crystal' &&
      isCrystalFullyKnown(crystal)
    )
      return false;
    return true;
  });

  // Roll separately so the chance doesn't depend on the size of the realm's pool.
  const bonusLots: Omit<AuctionItemDef, 'chance' | 'condition'>[] = [];
  if (
    realms.indexOf(realm) >= realms.indexOf(sixfoldRecastingPill.realm) &&
    rng.next() < RECASTING_PILL_CHANCE
  ) {
    bonusLots.push({
      item: sixfoldRecastingPill,
      countOverride: 1,
    });
  }
  let auctionItemCount = 15;

  const auctionitems: AuctionItem[] = [];
  while (auctionItemCount > 0 && (bonusLots.length || itemPool.length)) {
    const bonusLot = bonusLots.pop();
    const itemDef = bonusLot ?? itemPool.splice(rng.nextInt(0, itemPool.length - 1), 1)[0];
    const stacksRange = stacksMap[itemDef.item.kind];

    if (!stacksRange) {
      continue;
    }

    const item = { ...itemDef.item };

    item.stacks =
      itemDef.countOverride ??
      rng.nextInt(stacksRange.min, stacksRange.max) * (itemDef.countMultiplier ?? 1);

    if (item.stacks === 1) {
      const validEnchantments = enchantments.filter(
        (e) => e.realm === realm && e.itemKind === item.kind && e.rarity !== 'transcendent',
      );
      if (validEnchantments.length > 0) {
        const weighted: Enchantment[] = [];
        for (const ench of validEnchantments) {
          const weight = rarities.length - rarities.indexOf(ench.rarity);
          for (let i = 0; i < weight; i++) {
            weighted.push(ench);
          }
        }

        const chosen = weighted[rng.nextInt(0, weighted.length - 1)];

        item.enchantment = chosen;
      }

      // Give equipment kinds the harmony stat table actually covers a chance to
      // become a "perfect version": a random harmony plus a rolled quality. The
      // star ceiling scales with the item's realm (one star per realm, capped at
      // 5) so higher-realm auctions stay in balance, but the quality is rolled
      // within that range rather than always maxed out.
      if (AUCTION_PERFECT_KINDS.has(item.kind) && rng.next(0, 1) < AUCTION_PERFECT_CHANCE) {
        const harmony = harmonyTypes[rng.nextInt(0, harmonyTypes.length - 1)];
        const itemRealm = item.realm !== 'any' ? item.realm : realm;
        const maxStars = Math.min(
          AUCTION_PERFECT_QUALITY_CAP,
          Math.max(1, realms.indexOf(itemRealm)),
        );
        const stars = rng.nextInt(1, maxStars);
        item.harmonyAugment = { type: harmony, quality: stars };
      }
    }

    const costMultiplier = itemDef.costMultiplier ?? (item.kind === 'recipe' ? 3 : 1);
    const cost = getItemCost(item) * costMult[item.kind] * costMultiplier;

    const actualcost = Math.ceil(cost * item.stacks);
    const startPrice = actualcost;
    const step = Math.ceil(actualcost * 0.2);

    auctionitems.push({
      item: {
        name: item.name,
        enchantment: item.enchantment,
        stacks: item.stacks,
        harmonyAugment: item.harmonyAugment,
      },
      fullPrice: actualcost,
      startPrice: startPrice,
      currentPrice: startPrice,
      step,
    });

    if (!bonusLot && item.realm === realm) {
      auctionItemCount--;
    }
  }

  auctionitems.sort((a, b) => a.fullPrice - b.fullPrice);

  const auction: Auction = {
    characters: characterData,
    items: auctionitems,
  };

  return auction;
};
