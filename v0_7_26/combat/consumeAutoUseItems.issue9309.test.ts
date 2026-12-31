/** Regression test for issue #9309: phantom 7th auto-use consumption past inventory. */
import { describe, it, expect, vi } from 'vitest';
import type { CombatEntity, AutoUseItem } from '../types/entity';
import type { Item, ItemDesc } from '../types/item';
import type { CurrentCombatState } from '../types/combat';
import type { CombatStatsMap } from '../types/stat';
import { combatStatistics } from '../types/stat';

interface TestItems {
  clusterBomb: Item;
}

const { TEST_ITEMS } = vi.hoisted<{ TEST_ITEMS: TestItems }>(() => {
  const clusterBomb = {
    name: 'Cluster Bomb',
    kind: 'concoction',
    realm: 'mundane',
    rarity: 'empowered',
    effects: [],
  } as unknown as Item;

  return { TEST_ITEMS: { clusterBomb } };
});

vi.mock('../util/getFullItem', () => ({
  getFullItem: (desc: { name?: string } | undefined): Item | undefined => {
    if (desc?.name === TEST_ITEMS.clusterBomb.name) return TEST_ITEMS.clusterBomb;
    return undefined;
  },
}));

import { consumeAutoUseItems } from './consumeAutoUseItems';
import { AvailableAutoUseSlot } from './getAvailableAutoUseItems';

const zeroStats = (): CombatStatsMap =>
  Object.fromEntries(combatStatistics.map((s) => [s, 0])) as CombatStatsMap;

const makeEntity = (): CombatEntity =>
  ({
    entityType: 'Player',
    image: '',
    realm: 'mundane',
    realmProgress: 'Early',
    stats: { ...zeroStats(), hp: 100, maxhp: 100, toxicity: 0, maxtoxicity: 100 },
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
    enemyState: makeEntity(),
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

describe('consumeAutoUseItems - phantom consumption past inventory (issue #9309)', () => {
  it('does NOT consume a slot when availableStacks has dropped to 0 mid-loop', () => {
    const state = makeState(makeEntity());
    const inventory = inv([['Cluster Bomb', 6]]);
    const available = [
      slot('Cluster Bomb', 0),
      slot('Cluster Bomb', 1),
      slot('Cluster Bomb', 2),
      slot('Cluster Bomb', 3),
      slot('Cluster Bomb', 4),
      slot('Cluster Bomb', 5),
      slot('Cluster Bomb', 6),
    ];

    const result = consumeAutoUseItems(state, available, inventory, 'mundane', 1, 100, 7);

    expect(result.consumedSlots).toEqual([0, 1, 2, 3, 4, 5]);
    const totalConsumed = Object.values(result.state.pillTracking).reduce(
      (sum, entry) => sum + entry.stacks,
      0,
    );
    expect(totalConsumed).toBe(6);
    for (let i = 0; i < 6; i++) {
      expect(result.state.autoUseRowTracking[i]).toBe(1);
    }
    expect(result.state.autoUseRowTracking[6]).toBeUndefined();
    expect(result.state.consumedPills).toBe(6);
  });
});
