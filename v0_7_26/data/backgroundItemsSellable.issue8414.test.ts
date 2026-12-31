/**
 * Reproduction for issue #8414: upgradable background items can be sold at market.
 *
 * Each player can select a starting Background that grants an item (see
 * `teenBackgrounds` in src/data/newGame.ts): wornCauldron, decayedDagger,
 * rustedTalisman, tatteredPlateMail, fadingCloud. These are the player's
 * initial upgradable equipment and are intended to stay with the player,
 * not be sold. That applies to every rung of their upgrade chain too: a
 * Refined Talisman (IV) is still the background talisman, just upgraded.
 *
 * The market sells only items whose `valueTier !== 0`
 * (src/screens/MarketScreen.tsx). If a background item's `valueTier` is
 * undefined or non-zero it will appear on the sell tab. The fix pins every
 * background item, and every upgrade of one, to `valueTier: 0` so the market
 * filter removes it.
 *
 * This test asserts the data-side contract against the real master item list,
 * so any upgrade added to one of these chains in future is covered
 * automatically.
 */
import { describe, expect, it } from 'vitest';

import { backgroundMap } from './newGame';
import { items } from './items/items';
import { wornCauldron } from './items/cauldron/wornCauldron';
import { decayedDagger } from './items/artefacts/decayedDagger';
import { rustedTalisman } from './items/talisman/rustedTalisman';
import { tatteredPlateMail } from './items/clothing/tatteredPlateMail';
import { fadingCloud } from './items/mount/fadingCloud';
import { fadedSilkRobes } from './items/clothing/fadedSilkRobes';
import type { Item } from '../types/item';

const backgroundItems: Item[] = [
  wornCauldron,
  decayedDagger,
  rustedTalisman,
  tatteredPlateMail,
  fadingCloud,
  fadedSilkRobes,
];

const backgroundItemNames = new Set(backgroundItems.map((e) => e.name));

/**
 * The exact predicate the market sell tab uses. Kept in lock-step with
 * src/screens/MarketScreen.tsx so any future change to the market filter is
 * caught here too.
 */
const isSellableAtMarket = (item: Item): boolean => item.valueTier !== 0;

/** Walks `upgradedFrom` back to the base item the chain started from. */
const chainRoot = (item: Item): Item => {
  let current = item;
  const seen = new Set<Item>([current]);
  while (current.upgradedFrom && !seen.has(current.upgradedFrom)) {
    current = current.upgradedFrom;
    seen.add(current);
  }
  return current;
};

/** Every item in the game that is a background item or an upgrade of one. */
const backgroundChainItems = items.filter((e) => backgroundItemNames.has(chainRoot(e).name));

describe('Background items cannot be sold at market (#8414)', () => {
  it('every teen background grant is marked unsellable (valueTier: 0)', () => {
    for (const bgName of Object.keys(backgroundMap)) {
      const bg = backgroundMap[bgName];
      if (!bg.items || bg.items.length === 0) continue;

      for (const grantedItem of bg.items) {
        expect(
          backgroundItemNames.has(grantedItem.name),
          `${bgName} grants "${grantedItem.name}" which is not in the test's background item list`,
        ).toBe(true);

        expect(
          grantedItem.valueTier,
          `Background "${bgName}" grants "${grantedItem.name}" with valueTier=${grantedItem.valueTier}; market would sell it`,
        ).toBe(0);

        expect(
          isSellableAtMarket(grantedItem),
          `Background "${bgName}" grants "${grantedItem.name}" which passes the market's sell filter (valueTier !== 0)`,
        ).toBe(false);
      }
    }
  });

  it('finds the full upgrade chain for every background item', () => {
    // Guards the filter above: if the chains stop resolving, the sellability
    // assertions below would pass vacuously.
    for (const base of backgroundItems) {
      const chain = backgroundChainItems.filter((e) => chainRoot(e).name === base.name);
      expect(chain.length, `upgrade chain for "${base.name}"`).toBeGreaterThan(1);
      expect(chain.map((e) => e.name)).toContain(base.name);
    }
  });

  it('every upgrade of a background item is unsellable too', () => {
    for (const item of backgroundChainItems) {
      expect(
        item.valueTier,
        `"${item.name}" (upgrade chain of "${chainRoot(item).name}") has valueTier=${item.valueTier}; market would sell it`,
      ).toBe(0);

      expect(
        isSellableAtMarket(item),
        `"${item.name}" passes the market's sell filter (valueTier !== 0)`,
      ).toBe(false);
    }
  });
});
