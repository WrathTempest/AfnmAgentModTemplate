import { describe, it, expect } from 'vitest';
import {
  getItemGridKey,
  computeGridLayout,
  getVisibleItems,
  calculateMaxSlots,
  assignItemsToSlots,
  CELL_WIDTH,
  CELL_HEIGHT,
  HEADER_HEIGHT,
  ITEMS_PER_ROW,
  ROW_PADDING,
  ItemLayoutEntry,
  SlotAssignment,
} from './inventoryGridLayout';
import { CraftingItem } from '../../../types/item';

// Minimal test fixture for CraftingItem
function makeItem(name: string, overrides: Partial<CraftingItem> = {}): CraftingItem {
  return {
    kind: 'material',
    name,
    description: 'A test item',
    icon: '',
    stacks: 1,
    rarity: 'mundane',
    realm: 'bodyForging',
    ...overrides,
  };
}

// Helper to create a minimal ItemLayoutEntry
function makeEntry(
  name: string,
  x: number,
  y: number,
  overrides: Partial<CraftingItem> = {},
): ItemLayoutEntry {
  const item = makeItem(name, overrides);
  return {
    itemKey: getItemGridKey(item),
    item,
    x,
    y,
  };
}

describe('getItemGridKey', () => {
  it('returns key with pipe-separated fields', () => {
    const item = makeItem('IronOre');
    expect(getItemGridKey(item)).toBe('IronOre||||0|0');
  });

  it('includes enchantment kind and rarity when present', () => {
    const item = makeItem('IronOre', {
      enchantment: { kind: 'powerEnchant', rarity: 'empowered' } as CraftingItem['enchantment'],
    });
    expect(getItemGridKey(item)).toBe('IronOre|powerEnchant|empowered||0|0');
  });

  it('includes harmony quality when set', () => {
    const item = makeItem('IronOre', { harmonyAugment: { type: 'forge', quality: 3 } });
    expect(getItemGridKey(item)).toBe('IronOre|||forge|3|0');
  });

  it('includes hiddenPotential when set', () => {
    const item = makeItem('IronOre', { hiddenPotential: 5 });
    expect(getItemGridKey(item)).toBe('IronOre||||0|5');
  });

  it('includes all fields together', () => {
    const item = makeItem('SilverOre', {
      enchantment: { kind: 'defenseEnchant', rarity: 'qitouched' } as CraftingItem['enchantment'],
      harmonyAugment: { type: 'forge', quality: 2 },
      hiddenPotential: 7,
    });
    expect(getItemGridKey(item)).toBe('SilverOre|defenseEnchant|qitouched|forge|2|7');
  });

  it('two items with same name but different quality have different keys', () => {
    const a = makeItem('IronOre', { harmonyAugment: { type: 'forge', quality: 0 } });
    const b = makeItem('IronOre', { harmonyAugment: { type: 'forge', quality: 1 } });
    expect(getItemGridKey(a)).not.toBe(getItemGridKey(b));
  });
});

describe('computeGridLayout', () => {
  it('returns empty layout for empty groups', () => {
    const result = computeGridLayout({ rows: [], groups: [] });
    expect(result.totalHeight).toBe(0);
    expect(result.items).toHaveLength(0);
    expect(result.headers).toHaveLength(0);
  });

  it('single group with one row places header then row', () => {
    const item = makeItem('IronOre');
    const result = computeGridLayout({
      rows: [[item]],
      groups: [{ realm: 'bodyForging', count: 1 }],
    });

    expect(result.headers).toHaveLength(1);
    expect(result.headers[0].realm).toBe('bodyForging');
    expect(result.headers[0].y).toBe(0);
    expect(result.headers[0].sectionHeight).toBe(HEADER_HEIGHT + 1 * CELL_HEIGHT);

    expect(result.items).toHaveLength(1);
    expect(result.items[0].y).toBe(HEADER_HEIGHT);
    expect(result.items[0].x).toBe(0);

    expect(result.totalHeight).toBe(HEADER_HEIGHT + CELL_HEIGHT);
  });

  it('single row with multiple items places items side by side', () => {
    const items = ['IronOre', 'SilverOre', 'GoldOre'].map((n) => makeItem(n));
    const result = computeGridLayout({
      rows: [items],
      groups: [{ realm: 'bodyForging', count: 1 }],
    });

    expect(result.items).toHaveLength(3);
    expect(result.items[0].x).toBe(0);
    expect(result.items[1].x).toBe(CELL_WIDTH);
    expect(result.items[2].x).toBe(CELL_WIDTH * 2);
    expect(result.items[0].y).toBe(HEADER_HEIGHT);
    expect(result.items[1].y).toBe(HEADER_HEIGHT);
    expect(result.items[2].y).toBe(HEADER_HEIGHT);
  });

  it('two groups stack vertically with correct y offsets', () => {
    const item1 = makeItem('IronOre');
    const item2 = makeItem('SilverOre');
    const result = computeGridLayout({
      rows: [[item1], [item2]],
      groups: [
        { realm: 'bodyForging', count: 1 },
        { realm: 'meridianOpening', count: 1 },
      ],
    });

    expect(result.headers).toHaveLength(2);
    expect(result.headers[0].y).toBe(0);
    expect(result.headers[1].y).toBe(HEADER_HEIGHT + CELL_HEIGHT);

    expect(result.items).toHaveLength(2);
    expect(result.items[0].y).toBe(HEADER_HEIGHT);
    expect(result.items[1].y).toBe(HEADER_HEIGHT + CELL_HEIGHT + HEADER_HEIGHT);

    expect(result.totalHeight).toBe(HEADER_HEIGHT * 2 + CELL_HEIGHT * 2);
  });

  it('group with multiple rows stacks rows correctly', () => {
    const row1 = [makeItem('A'), makeItem('B')];
    const row2 = [makeItem('C')];
    const result = computeGridLayout({
      rows: [row1, row2],
      groups: [{ realm: 'bodyForging', count: 2 }],
    });

    expect(result.items).toHaveLength(3);
    expect(result.items[0].y).toBe(HEADER_HEIGHT);
    expect(result.items[1].y).toBe(HEADER_HEIGHT);
    expect(result.items[2].y).toBe(HEADER_HEIGHT + CELL_HEIGHT);
    expect(result.totalHeight).toBe(HEADER_HEIGHT + CELL_HEIGHT * 2);
  });

  it('assigns correct itemKeys', () => {
    const item = makeItem('IronOre', { harmonyAugment: { type: 'forge', quality: 2 } });
    const result = computeGridLayout({
      rows: [[item]],
      groups: [{ realm: 'bodyForging', count: 1 }],
    });

    expect(result.items[0].itemKey).toBe(getItemGridKey(item));
  });
});

describe('getVisibleItems', () => {
  it('matches a full scan at row and group boundaries throughout a large inventory', () => {
    const rows = Array.from({ length: 3000 }, (_, row) =>
      Array.from({ length: row % 7 === 0 ? 5 : 14 }, (_, column) => makeItem(`${row}:${column}`)),
    );
    const layout = computeGridLayout({
      rows,
      groups: [
        { realm: 'bodyForging', count: 1500 },
        { realm: 'meridianOpening', count: 1500 },
      ],
    });
    const height = 623;
    const groupBoundary = rows.slice(0, 1500).reduce((count, row) => count + row.length, 0);
    for (const entry of [layout.items[0], layout.items[groupBoundary], layout.items.at(-1)]) {
      if (!entry) continue;
      for (const offset of [-CELL_HEIGHT, -0.5, 0, 0.5, CELL_HEIGHT]) {
        const scroll = entry.y + offset;
        const top = scroll - ROW_PADDING * CELL_HEIGHT;
        const bottom = scroll + height + ROW_PADDING * CELL_HEIGHT;
        expect(getVisibleItems(layout, scroll, height)).toEqual(
          layout.items.filter((item) => item.y + CELL_HEIGHT > top && item.y < bottom),
        );
      }
    }
    expect(getVisibleItems(layout, layout.totalHeight + 1000, height)).toEqual([]);
  });
  const makeLayout = () => {
    const items: ItemLayoutEntry[] = [
      makeEntry('A', 0, 0),
      makeEntry('B', CELL_WIDTH, 0),
      makeEntry('C', 0, CELL_HEIGHT),
      makeEntry('D', 0, CELL_HEIGHT * 5),
      makeEntry('E', 0, CELL_HEIGHT * 10),
    ];
    return {
      totalHeight: CELL_HEIGHT * 11,
      items,
      headers: [],
    };
  };

  it('returns all items visible in viewport', () => {
    const layout = makeLayout();
    const visible = getVisibleItems(layout, 0, CELL_HEIGHT * 3);
    // Items at y=0, y=CELL_HEIGHT, y=CELL_HEIGHT*5 might be visible with padding
    const keys = visible.map((e) => e.item.name);
    expect(keys).toContain('A');
    expect(keys).toContain('B');
    expect(keys).toContain('C');
  });

  it('excludes items well below viewport', () => {
    const layout = makeLayout();
    const visible = getVisibleItems(layout, 0, CELL_HEIGHT);
    const keys = visible.map((e) => e.item.name);
    expect(keys).not.toContain('E'); // y=10*CELL_HEIGHT, far below
  });

  it('includes items within padding distance above viewport', () => {
    const layout = makeLayout();
    // scrollTop = CELL_HEIGHT*3; items at y=0 are within ROW_PADDING rows above
    const visible = getVisibleItems(layout, CELL_HEIGHT * 3, CELL_HEIGHT);
    const keys = visible.map((e) => e.item.name);
    // ROW_PADDING = 2, so items from y=CELL_HEIGHT (3-2=1) should be included
    expect(keys).toContain('C'); // y=CELL_HEIGHT, within padding of scrollTop=CELL_HEIGHT*3
  });

  it('returns empty array for layout with no items', () => {
    const layout = { totalHeight: 0, items: [], headers: [] };
    const visible = getVisibleItems(layout, 0, 500);
    expect(visible).toHaveLength(0);
  });

  it('item overlapping the bottom edge of viewport is included', () => {
    const layout = makeLayout();
    // Item at y=CELL_HEIGHT overlaps containerHeight when scrollTop=0, containerHeight=CELL_HEIGHT
    const visible = getVisibleItems(layout, 0, CELL_HEIGHT);
    const keys = visible.map((e) => e.item.name);
    expect(keys).toContain('C'); // y=CELL_HEIGHT: y + CELL_HEIGHT > top (0 - padding) is true; y < bottom (CELL_HEIGHT + CELL_HEIGHT + padding) is true
  });
});

describe('calculateMaxSlots', () => {
  it('returns correct number for a given container height', () => {
    const containerHeight = CELL_HEIGHT * 5;
    const result = calculateMaxSlots(containerHeight);
    const visibleRows = Math.ceil(containerHeight / CELL_HEIGHT);
    const totalRows = visibleRows + ROW_PADDING * 2 + 1;
    expect(result).toBe(totalRows * ITEMS_PER_ROW);
  });

  it('returns non-zero value for zero container height', () => {
    const result = calculateMaxSlots(0);
    expect(result).toBeGreaterThan(0);
  });

  it('larger container means more slots', () => {
    const small = calculateMaxSlots(CELL_HEIGHT);
    const large = calculateMaxSlots(CELL_HEIGHT * 10);
    expect(large).toBeGreaterThan(small);
  });

  it('result is a multiple of ITEMS_PER_ROW', () => {
    const result = calculateMaxSlots(CELL_HEIGHT * 7);
    expect(result % ITEMS_PER_ROW).toBe(0);
  });
});

describe('assignItemsToSlots', () => {
  it('assigns items to empty slots when no previous assignments', () => {
    const entry = makeEntry('IronOre', 0, 0);
    const result = assignItemsToSlots([entry], [null, null, null], 3);

    const assigned = result.filter((s) => s !== null);
    expect(assigned).toHaveLength(1);
    expect(assigned[0]!.item.name).toBe('IronOre');
  });

  it('returns all nulls when no visible items', () => {
    const result = assignItemsToSlots([], [null, null, null], 3);
    expect(result.every((s) => s === null)).toBe(true);
  });

  it('reuses previous slot for item already on screen', () => {
    const entry = makeEntry('IronOre', 0, 0);
    const prevAssignments: (SlotAssignment | null)[] = [
      null,
      { item: entry.item, itemKey: entry.itemKey, x: 0, y: 0 },
      null,
    ];
    const result = assignItemsToSlots([entry], prevAssignments, 3);

    // Item was in slot 1 before — should stay in slot 1
    expect(result[1]).not.toBeNull();
    expect(result[1]!.item.name).toBe('IronOre');
    expect(result[0]).toBeNull();
  });

  it('updates x and y for reused slots', () => {
    const oldEntry = makeEntry('IronOre', 0, 0);
    const newEntry = makeEntry('IronOre', CELL_WIDTH * 2, CELL_HEIGHT * 3);

    const prevAssignments: (SlotAssignment | null)[] = [
      { item: oldEntry.item, itemKey: oldEntry.itemKey, x: 0, y: 0 },
      null,
    ];
    const result = assignItemsToSlots([newEntry], prevAssignments, 2);

    expect(result[0]).not.toBeNull();
    expect(result[0]!.x).toBe(CELL_WIDTH * 2);
    expect(result[0]!.y).toBe(CELL_HEIGHT * 3);
  });

  it('fills next free slot for new items not previously on screen', () => {
    const newEntry = makeEntry('SilverOre', 0, CELL_HEIGHT);
    const prevAssignments: (SlotAssignment | null)[] = [null, null, null];
    const result = assignItemsToSlots([newEntry], prevAssignments, 3);

    const assigned = result.filter((s) => s !== null);
    expect(assigned).toHaveLength(1);
    expect(assigned[0]!.item.name).toBe('SilverOre');
  });

  it('respects maxSlots limit', () => {
    const entries = ['A', 'B', 'C', 'D', 'E'].map((n) => makeEntry(n, 0, 0));
    const result = assignItemsToSlots(entries, [], 3);

    const assigned = result.filter((s) => s !== null);
    expect(assigned.length).toBeLessThanOrEqual(3);
  });

  it('does not reuse a previous slot if it is out of range of maxSlots', () => {
    const entry = makeEntry('IronOre', 0, 0);
    // Item was in slot 5 before, but maxSlots is now 3
    const prevAssignments: (SlotAssignment | null)[] = Array(6).fill(null);
    prevAssignments[5] = { item: entry.item, itemKey: entry.itemKey, x: 0, y: 0 };

    const result = assignItemsToSlots([entry], prevAssignments, 3);

    // Should be placed in slot 0 (first free slot), not slot 5
    expect(result).toHaveLength(3);
    const assigned = result.filter((s) => s !== null);
    expect(assigned).toHaveLength(1);
    const slot = result.indexOf(assigned[0]);
    expect(slot).toBeLessThan(3);
  });

  it('handles multiple items with mixed reuse and new assignments', () => {
    const entryA = makeEntry('A', 0, 0);
    const entryB = makeEntry('B', CELL_WIDTH, 0);
    const entryC = makeEntry('C', 0, CELL_HEIGHT);

    const prevAssignments: (SlotAssignment | null)[] = [
      { item: entryB.item, itemKey: entryB.itemKey, x: CELL_WIDTH, y: 0 },
      null,
      null,
    ];
    const result = assignItemsToSlots([entryA, entryB, entryC], prevAssignments, 3);

    // B should stay in slot 0 (its previous slot)
    expect(result[0]!.item.name).toBe('B');
    // A and C fill remaining slots
    const rest = [result[1], result[2]].map((s) => s?.item.name).sort();
    expect(rest).toEqual(['A', 'C'].sort());
  });
});
