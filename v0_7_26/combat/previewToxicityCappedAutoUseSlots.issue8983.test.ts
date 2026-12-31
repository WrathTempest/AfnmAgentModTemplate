/**
 * Regression test for the preview hook that powers issue #8983:
 *   "Negative Toxicity breaks all auto-use items"
 *
 * `consumeAutoUseItems` was fixed to `continue` past a toxicity-capped pill
 * instead of aborting the loop. The combat preview under the player's
 * artefact stance row (`AutoUseItemsBar`) now needs a side-effect-free
 * preview helper so it can mark capped slots distinctly without mutating
 * combat state on every render. This test pins the helper so the preview's
 * "will not fire" flag (the dashed red outline + tooltip) tracks the same
 * toxicity-cap rule the consumption loop enforces.
 */
import { describe, it, expect, vi } from 'vitest';
import type { CombatEntity, AutoUseItem } from '../types/entity';
import type { CombatPillItem, Item, ItemDesc } from '../types/item';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics } from '../types/stat';

interface TestItems {
  toxicityPill: Item;
  zeroToxPill: Item;
}

const { TEST_ITEMS } = vi.hoisted<{ TEST_ITEMS: TestItems }>(() => {
  const toxicityPill = {
    name: 'Toxicity Pill',
    kind: 'pill',
    pillKind: 'combat',
    realm: 'mundane',
    rarity: 'mundane',
    toxicity: 50,
    effects: [],
  } as unknown as Item;

  const zeroToxPill = {
    name: 'Clean Pill',
    kind: 'pill',
    pillKind: 'combat',
    realm: 'mundane',
    rarity: 'mundane',
    toxicity: 0,
    effects: [],
  } as unknown as Item;

  return { TEST_ITEMS: { toxicityPill, zeroToxPill } };
});

vi.mock('../util/getFullItem', () => ({
  getFullItem: (desc: { name?: string } | undefined): Item | undefined => {
    if (desc?.name === TEST_ITEMS.toxicityPill.name) return TEST_ITEMS.toxicityPill;
    if (desc?.name === TEST_ITEMS.zeroToxPill.name) return TEST_ITEMS.zeroToxPill;
    return undefined;
  },
}));

import { previewToxicityCappedAutoUseSlots } from './consumeAutoUseItems';
import { AvailableAutoUseSlot } from './getAvailableAutoUseItems';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (
  toxicity: number,
  maxtoxicity: number,
  resistance: number,
  realm: CombatEntity['realm'] = 'mundane',
): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm,
    realmProgress: 'Early',
    stats: {
      ...zeroStats(),
      hp: 100,
      maxhp: 100,
      toxicity,
      maxtoxicity,
      resistance,
    },
    stance: { name: 'test', techniques: [] },
    stanceRotationIndex: 0,
    stanceRotation: [],
    usedOverrides: [],
    usedPills: [],
    buffs: [],
    artefacts: [],
    messages: [],
    animations: [],
  }) as unknown as CombatEntity;

const inv = (entries: [string, number][]): ItemDesc[] =>
  entries.map(([name, stacks]) => ({ name, stacks }) as ItemDesc);

const slot = (item: string, rowIndex: number): AvailableAutoUseSlot => ({
  slot: { item } as AutoUseItem,
  rowIndex,
});

describe('previewToxicityCappedAutoUseSlots - preview hook (issue #8983)', () => {
  it('returns the capped pill and only the capped pill when current toxicity is at the cap', () => {
    // Both pills in stock; -546 toxicity with -546 cap puts the toxicity pill
    // over the cap and the clean pill within it. The preview must surface
    // only row 0.
    const entity = makeEntity(-546, -546, 0);
    const inventory = inv([
      ['Toxicity Pill', 1],
      ['Clean Pill', 1],
    ]);
    const available = [slot('Toxicity Pill', 0), slot('Clean Pill', 1)];

    const capped = previewToxicityCappedAutoUseSlots(
      available,
      inventory,
      entity.realm,
      1 - entity.stats.resistance / 100,
      entity.stats.toxicity,
      entity.stats.maxtoxicity,
    );

    expect(capped).toEqual([0]);
  });

  it('returns an empty list when no slot would trip the cap', () => {
    const entity = makeEntity(0, 100, 0);
    const inventory = inv([
      ['Toxicity Pill', 1],
      ['Clean Pill', 1],
    ]);
    const available = [slot('Toxicity Pill', 0), slot('Clean Pill', 1)];

    const capped = previewToxicityCappedAutoUseSlots(
      available,
      inventory,
      entity.realm,
      1 - entity.stats.resistance / 100,
      entity.stats.toxicity,
      entity.stats.maxtoxicity,
    );

    expect(capped).toEqual([]);
  });

  it('propagates toxicity across slots so non-toxicity items after a capped pill still fire', () => {
    // The clean pill has toxicity 0, so it does not increment simulated
    // toxicity. With the cap fully met at the start the helper returns just
    // the toxicity pill, leaving the clean pill unmarked.
    const entity = makeEntity(0, 0, 0);
    const inventory = inv([
      ['Toxicity Pill', 1],
      ['Clean Pill', 1],
    ]);
    const available = [slot('Toxicity Pill', 0), slot('Clean Pill', 1)];

    const capped = previewToxicityCappedAutoUseSlots(
      available,
      inventory,
      entity.realm,
      1 - entity.stats.resistance / 100,
      entity.stats.toxicity,
      entity.stats.maxtoxicity,
    );

    expect(capped).toEqual([0]);
  });
});
