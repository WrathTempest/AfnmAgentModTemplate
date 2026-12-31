/**
 * Regression test for issue #8983:
 *   "Negative Toxicity breaks all auto-use items"
 *
 * Repro: with the player at negative toxicity, slotting a combat pill that
 * would push toxicity past `maxToxicity` BEFORE any non-toxicity item causes
 * the whole auto-use loop to skip every later slot. The original `break` in
 * `CombatActionBar.executeStance` was the culprit. The fix lifts the loop into
 * `consumeAutoUseItems` and changes that `break` into a `continue`, so a
 * toxicity-capped pill is just skipped instead of aborting the whole round.
 *
 * The test mocks `getFullItem` (and the `combatActions` consumption helpers
 * are no-ops for this loop; only the bookkeeping state matters here) and
 * drives `consumeAutoUseItems` directly so we can pin the per-slot outcomes
 * without spinning up a real combat. It runs under the default `node`
 * environment, matching `getAvailableAutoUseItems.test.ts`.
 */
import { describe, it, expect, vi } from 'vitest';
import type { CombatEntity, AutoUseItem } from '../types/entity';
import type { CombatPillItem, Item, ItemDesc } from '../types/item';
import type { CurrentCombatState } from '../types/combat';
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

import { consumeAutoUseItems } from './consumeAutoUseItems';
import { AvailableAutoUseSlot } from './getAvailableAutoUseItems';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (toxicity: number, maxToxicity: number): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100, maxhp: 100, toxicity, maxtoxicity: maxToxicity },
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

const makeState = (player: CombatEntity): CurrentCombatState =>
  ({
    playerState: player,
    enemyState: makeEntity(0, 0),
    enemies: [],
    foughtEnemies: [],
    loot: [],
    kills: [],
    combatLog: [],
    lootBurstQueue: [],
    precalculatedLoot: [],
    stanceTracking: {},
    partyStanceTracking: {},
    pillTracking: {},
    autoUseRowTracking: {},
    playerEffectTracking: {},
    enemyEffectTracking: {},
    gameFlags: {},
    roundNum: 0,
    consumedPills: 0,
    qi: 0,
    inventoryItems: [],
    lootBurstTriggered: false,
    currentPhase: 0,
    phaseTransitioning: false,
    allPhases: [],
    permanentStatChanges: {},
  }) as unknown as CurrentCombatState;

const inv = (entries: [string, number][]): ItemDesc[] =>
  entries.map(([name, stacks]) => ({ name, stacks }) as ItemDesc);

const slot = (item: string, rowIndex: number): AvailableAutoUseSlot => ({
  slot: { item } as AutoUseItem,
  rowIndex,
});

describe('consumeAutoUseItems - toxicity cap (issue #8983)', () => {
  it('skips the toxicity-capped pill and still consumes a later non-toxicity pill when current toxicity is negative', () => {
    // Player has -546 toxicity with a max of -546. The Toxicity Pill adds
    // 50. -546 + 50 = -496, which is > -546, so the cap is exceeded. The
    // Toxicity Pill must be skipped. The Clean Pill (toxicity 0) must
    // still be consumed.
    const state = makeState(makeEntity(-546, -546));
    const inventory = inv([
      ['Toxicity Pill', 1],
      ['Clean Pill', 1],
    ]);
    const available = [slot('Toxicity Pill', 0), slot('Clean Pill', 1)];

    const result = consumeAutoUseItems(state, available, inventory, 'mundane', 1, -546, 3);

    expect(result.consumedSlots).toEqual([1]);
    expect(result.state.autoUseRowTracking[1]).toBe(1);
    // Row 0 (toxicity pill) was skipped, so its tracking is never written.
    expect(result.state.autoUseRowTracking[0]).toBeUndefined();
  });

  it('still consumes a non-toxicity pill placed before the toxicity-capped pill', () => {
    // With the original `break` this case still happened to work because
    // the loop runs in `available` order: slot 0 (Clean Pill) fires, then
    // the Toxicity Pill aborts. The fix keeps that behaviour: the leading
    // non-toxicity pill is still consumed and the trailing one is still
    // skipped, with the loop continuing past it.
    const state = makeState(makeEntity(-546, -546));
    const inventory = inv([
      ['Clean Pill', 1],
      ['Toxicity Pill', 1],
    ]);
    const available = [slot('Clean Pill', 0), slot('Toxicity Pill', 1)];

    const result = consumeAutoUseItems(state, available, inventory, 'mundane', 1, -546, 3);

    expect(result.consumedSlots).toEqual([0]);
    expect(result.state.autoUseRowTracking[0]).toBe(1);
    expect(result.state.autoUseRowTracking[1]).toBeUndefined();
  });

  it('consumes a non-toxicity pill even when max toxicity is zero (fully capped)', () => {
    // Edge case: max toxicity is 0 and the player is at 0. The Toxicity
    // Pill cannot fit at all. The Clean Pill still has to fire.
    const state = makeState(makeEntity(0, 0));
    const inventory = inv([
      ['Toxicity Pill', 1],
      ['Clean Pill', 1],
    ]);
    const available = [slot('Toxicity Pill', 0), slot('Clean Pill', 1)];

    const result = consumeAutoUseItems(state, available, inventory, 'mundane', 1, 0, 3);

    expect(result.consumedSlots).toEqual([1]);
    expect(result.state.autoUseRowTracking[1]).toBe(1);
    expect(result.state.autoUseRowTracking[0]).toBeUndefined();
  });
});
