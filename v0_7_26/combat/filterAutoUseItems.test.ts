import { describe, it, expect } from 'vitest';
import { filterAutoUseItems } from './filterAutoUseItems';
import { ItemDesc } from '../types/item';

const inv = (name: string, stacks: number): ItemDesc => ({ name, stacks });

describe('filterAutoUseItems', () => {
  it('returns empty array when autoUseItems is undefined', () => {
    expect(filterAutoUseItems(undefined, [])).toEqual([]);
  });

  it('returns empty array for empty autoUseItems', () => {
    expect(filterAutoUseItems([], [inv('Pill', 1)])).toEqual([]);
  });

  it('filters out undefined entries', () => {
    expect(filterAutoUseItems([undefined, undefined], [inv('Pill', 1)])).toEqual([]);
  });

  it('filters out items not in inventory', () => {
    expect(filterAutoUseItems(['Missing Pill'], [inv('Other', 5)])).toEqual([]);
  });

  it('filters out items with 0 stacks in inventory', () => {
    expect(filterAutoUseItems(['Pill'], [inv('Pill', 0)])).toEqual([]);
  });

  it('keeps items with available stacks', () => {
    expect(filterAutoUseItems(['Pill'], [inv('Pill', 2)])).toEqual(['Pill']);
  });

  it('handles duplicate entries correctly — each claims one stack', () => {
    const result = filterAutoUseItems(['Pill', 'Pill', 'Pill'], [inv('Pill', 2)]);
    expect(result).toEqual(['Pill', 'Pill']);
  });

  it('includes multiple distinct items', () => {
    const result = filterAutoUseItems(['PillA', 'PillB'], [inv('PillA', 1), inv('PillB', 1)]);
    expect(result).toEqual(['PillA', 'PillB']);
  });

  it('respects pillTracking for already-consumed items', () => {
    const result = filterAutoUseItems(['Pill'], [inv('Pill', 1)], {
      Pill00: { name: 'Pill', stacks: 1 },
    });
    expect(result).toEqual([]);
  });

  it('allows additional uses beyond pillTracking count when stacks are available', () => {
    const result = filterAutoUseItems(['Pill', 'Pill'], [inv('Pill', 3)], {
      Pill00: { name: 'Pill', stacks: 1 },
    });
    expect(result).toEqual(['Pill', 'Pill']);
  });

  it('pillTracking blocks when stacks are fully consumed', () => {
    const result = filterAutoUseItems(['Pill', 'Pill'], [inv('Pill', 2)], {
      Pill00: { name: 'Pill', stacks: 2 },
    });
    expect(result).toEqual([]);
  });

  it('mixed: some items pass, some do not', () => {
    const result = filterAutoUseItems(
      ['PillA', 'PillB', 'PillC'],
      [inv('PillA', 1), inv('PillC', 1)],
    );
    expect(result).toEqual(['PillA', 'PillC']);
  });

  it('treats item missing from inventory as 0 stacks', () => {
    const result = filterAutoUseItems(['Ghost'], []);
    expect(result).toEqual([]);
  });
});
