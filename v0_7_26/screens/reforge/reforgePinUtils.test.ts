import { describe, expect, it } from 'vitest';
import type { PinnedReforgeItem } from '../../types/reduxState';
import {
  isPinnedReforgeItemObsolete,
  shouldShowPinnedUpgradeRow,
  type ReforgePinCandidate,
} from './reforgePinUtils';

const reforgePin = (overrides: Partial<PinnedReforgeItem> = {}): PinnedReforgeItem => ({
  itemName: 'ancestralSarcophagus',
  quality: 1,
  harmony: undefined,
  enchantmentKind: undefined,
  enchantmentRarity: undefined,
  mode: 'reforge',
  ...overrides,
});

describe('shouldShowPinnedUpgradeRow', () => {
  it('keeps a reforge pin removable once its item has been fully reforged', () => {
    // The player pinned a reforge while the mount was 1-star, then reforged it up
    // to 4-star. The owned item no longer matches the pinned quality and has no
    // hidden potential left, so it must still show a (removable) row rather than
    // becoming an unremovable ghost.
    const pin = reforgePin({ quality: 1 });

    expect(shouldShowPinnedUpgradeRow(pin, {})).toBe(true);
  });

  it('keeps a reforge pin removable when no matching item is owned at all', () => {
    const pin = reforgePin({ quality: 1 });

    expect(shouldShowPinnedUpgradeRow(pin, {})).toBe(true);
  });

  it('hides an upgrade pin whose item has no upgrade target', () => {
    const pin = reforgePin({ mode: 'upgrade' });

    expect(shouldShowPinnedUpgradeRow(pin, {})).toBe(false);
  });

  it('shows an upgrade pin whose item has an upgrade target', () => {
    const pin = reforgePin({ mode: 'upgrade' });

    expect(shouldShowPinnedUpgradeRow(pin, { ancestralSarcophagus: {} })).toBe(true);
  });
});

describe('isPinnedReforgeItemObsolete', () => {
  it('marks a reforge pin obsolete once its item is reforged to the max', () => {
    // Pinned while 1-star, then reforged up to 4-star with no potential left.
    const pin = reforgePin({ quality: 1, harmony: 'forge' });
    const owned: ReforgePinCandidate[] = [
      { name: 'ancestralSarcophagus', harmonyAugment: { type: 'forge', quality: 4 }, hiddenPotential: 0 },
    ];

    expect(isPinnedReforgeItemObsolete(pin, owned, {})).toBe(true);
  });

  it('keeps a reforge pin whose item still has hidden potential to reforge', () => {
    const pin = reforgePin({ quality: 1, harmony: 'forge' });
    const owned: ReforgePinCandidate[] = [
      { name: 'ancestralSarcophagus', harmonyAugment: { type: 'forge', quality: 1 }, hiddenPotential: 2 },
    ];

    expect(isPinnedReforgeItemObsolete(pin, owned, {})).toBe(false);
  });

  it('keeps a reforge pin when no matching item is owned (pinned ahead of crafting)', () => {
    const pin = reforgePin({ quality: 1, harmony: undefined });

    expect(isPinnedReforgeItemObsolete(pin, [], {})).toBe(false);
  });

  it('does not mark a reforge pin obsolete from a different harmony variant', () => {
    const pin = reforgePin({ quality: 1, harmony: 'forge' });
    const owned: ReforgePinCandidate[] = [
      { name: 'ancestralSarcophagus', harmonyAugment: { type: 'alchemical', quality: 4 }, hiddenPotential: 0 },
    ];

    expect(isPinnedReforgeItemObsolete(pin, owned, {})).toBe(false);
  });

  it('marks an upgrade pin obsolete once its item has no upgrade target', () => {
    const pin = reforgePin({ mode: 'upgrade' });

    expect(isPinnedReforgeItemObsolete(pin, [], {})).toBe(true);
  });

  it('keeps an upgrade pin while its item still has an upgrade target', () => {
    const pin = reforgePin({ mode: 'upgrade' });

    expect(isPinnedReforgeItemObsolete(pin, [], { ancestralSarcophagus: {} })).toBe(false);
  });
});
