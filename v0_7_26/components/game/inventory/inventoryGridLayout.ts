import { Item } from '../../../types/item';
import { Realm } from '../../../types/realm';
import { getAttunementKey } from '../../../util/attunements';

/** Hardcoded dimensions matching ItemComponent default (75px) + MUI spacing (ml=1, mb=1 = 8px each) */
export const CELL_WIDTH = 83;
export const CELL_HEIGHT = 83;
export const HEADER_HEIGHT = 33;
export const ITEMS_PER_ROW = 14;
export const ROW_PADDING = 2;

export interface ItemLayoutEntry {
  itemKey: string;
  item: Item;
  x: number;
  y: number;
}

export interface HeaderLayoutEntry {
  realm: Realm;
  y: number;
  sectionHeight: number;
}

export interface GridLayout {
  totalHeight: number;
  items: ItemLayoutEntry[];
  headers: HeaderLayoutEntry[];
}

export interface SlotAssignment {
  item: Item;
  itemKey: string;
  x: number;
  y: number;
}

/** Unique key for an item based on its identity properties (matches stacking logic) */
export function getItemGridKey(item: Item): string {
  return `${item.name}|${item.enchantment?.kind ?? ''}|${item.enchantment?.rarity ?? ''}|${item.harmonyAugment?.type ?? ''}|${item.harmonyAugment?.quality ?? 0}|${item.hiddenPotential ?? 0}${getAttunementKey(item.attunements)}`;
}

/** Compute absolute position of every item and header in the grid */
export function computeGridLayout(groupedItems: {
  rows: Item[][];
  groups: { realm: Realm; count: number }[];
}): GridLayout {
  const items: ItemLayoutEntry[] = [];
  const headers: HeaderLayoutEntry[] = [];
  let y = 0;
  let globalRowIndex = 0;

  for (const group of groupedItems.groups) {
    headers.push({
      realm: group.realm,
      y,
      sectionHeight: HEADER_HEIGHT + group.count * CELL_HEIGHT,
    });
    y += HEADER_HEIGHT;

    for (let r = 0; r < group.count; r++) {
      const row = groupedItems.rows[globalRowIndex];
      if (row) {
        for (let col = 0; col < row.length; col++) {
          items.push({
            itemKey: getItemGridKey(row[col]),
            item: row[col],
            x: col * CELL_WIDTH,
            y,
          });
        }
      }
      y += CELL_HEIGHT;
      globalRowIndex++;
    }
  }

  return { totalHeight: y, items, headers };
}

/** Get items whose positions overlap the visible viewport (with padding rows) */
export function getVisibleItems(
  layout: GridLayout,
  scrollTop: number,
  containerHeight: number,
): ItemLayoutEntry[] {
  const paddingPx = ROW_PADDING * CELL_HEIGHT;
  const top = scrollTop - paddingPx;
  const bottom = scrollTop + containerHeight + paddingPx;

  // computeGridLayout emits rows in ascending y order. Jump to the first
  // overlapping row rather than scanning the entire inventory on every scroll.
  let low = 0;
  let high = layout.items.length;
  while (low < high) {
    const middle = Math.floor((low + high) / 2);
    if (layout.items[middle].y + CELL_HEIGHT <= top) low = middle + 1;
    else high = middle;
  }
  const visible: ItemLayoutEntry[] = [];
  for (let index = low; index < layout.items.length; index++) {
    const entry = layout.items[index];
    if (entry.y >= bottom) break;
    visible.push(entry);
  }
  return visible;
}

/** Calculate maximum number of item slots needed for the viewport + padding */
export function calculateMaxSlots(containerHeight: number): number {
  const visibleRows = Math.ceil(containerHeight / CELL_HEIGHT);
  // +1 accounts for partial rows at the visible range boundary:
  // getVisibleItems includes items that overlap the range by even 1px,
  // which can add one extra row vs the pure row-count calculation.
  const totalRows = visibleRows + ROW_PADDING * 2 + 1;
  return totalRows * ITEMS_PER_ROW;
}

/**
 * Assign visible items to slots, reusing previous slot assignments where possible.
 * Items that were on screen last frame keep their same slot.
 * New items fill remaining unassigned slots.
 * Returns null for slots that should be hidden.
 */
export function assignItemsToSlots(
  visibleItems: ItemLayoutEntry[],
  prevAssignments: (SlotAssignment | null)[],
  maxSlots: number,
): (SlotAssignment | null)[] {
  const newAssignments: (SlotAssignment | null)[] = new Array(maxSlots).fill(null);

  // Map previous item keys to their slot indices
  const prevKeyToSlot = new Map<string, number>();
  for (let i = 0; i < prevAssignments.length; i++) {
    const prev = prevAssignments[i];
    if (prev) {
      prevKeyToSlot.set(prev.itemKey, i);
    }
  }

  const occupiedSlots = new Set<number>();
  const unassignedItems: ItemLayoutEntry[] = [];

  // Phase 1: Reuse previous slots for items still on screen
  for (const entry of visibleItems) {
    const prevSlot = prevKeyToSlot.get(entry.itemKey);
    if (prevSlot !== undefined && prevSlot < maxSlots && !occupiedSlots.has(prevSlot)) {
      newAssignments[prevSlot] = {
        item: entry.item,
        itemKey: entry.itemKey,
        x: entry.x,
        y: entry.y,
      };
      occupiedSlots.add(prevSlot);
    } else {
      unassignedItems.push(entry);
    }
  }

  // Phase 2: Assign new items to free slots
  let freeSlotIndex = 0;
  for (const entry of unassignedItems) {
    while (freeSlotIndex < maxSlots && occupiedSlots.has(freeSlotIndex)) {
      freeSlotIndex++;
    }
    if (freeSlotIndex >= maxSlots) break;

    newAssignments[freeSlotIndex] = {
      item: entry.item,
      itemKey: entry.itemKey,
      x: entry.x,
      y: entry.y,
    };
    occupiedSlots.add(freeSlotIndex);
    freeSlotIndex++;
  }

  return newAssignments;
}
