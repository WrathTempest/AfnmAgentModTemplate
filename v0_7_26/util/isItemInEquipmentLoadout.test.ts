import { describe, it, expect } from 'vitest';
import { isItemInEquipmentLoadout, getItemMinStacks } from './isItemInEquipmentLoadout';
import { ItemDesc, StoredEquipmentLoadout } from '../types';

const makeItem = (name: string): ItemDesc => ({ name });

const makeLoadout = (
  overrides: Partial<StoredEquipmentLoadout['equipment']> = {},
): StoredEquipmentLoadout => ({
  name: 'Test',
  id: 'test-id',
  equipment: {
    talismans: [],
    artefacts: [],
    ...overrides,
  },
});

describe('isItemInEquipmentLoadout', () => {
  it('returns false when loadouts is undefined', () => {
    expect(isItemInEquipmentLoadout(makeItem('Robe'), undefined)).toBe(false);
  });

  it('returns false when loadouts array is empty', () => {
    expect(isItemInEquipmentLoadout(makeItem('Robe'), [])).toBe(false);
  });

  it('returns false when item is not in any slot', () => {
    const loadout = makeLoadout({ clothing: makeItem('Silk Robe') });
    expect(isItemInEquipmentLoadout(makeItem('Iron Robe'), [loadout])).toBe(false);
  });

  it('finds item in clothing slot', () => {
    const item = makeItem('Silk Robe');
    const loadout = makeLoadout({ clothing: item });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in talismans array', () => {
    const item = makeItem('Jade Talisman');
    const loadout = makeLoadout({ talismans: [undefined, item, undefined] });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in artefacts array', () => {
    const item = makeItem('Spirit Stone');
    const loadout = makeLoadout({ artefacts: [item] });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in mount slot', () => {
    const item = makeItem('Swift Crane');
    const loadout = makeLoadout({ mount: item });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in cauldron slot', () => {
    const item = makeItem('Iron Cauldron');
    const loadout = makeLoadout({ cauldron: item });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in flame slot', () => {
    const item = makeItem('Spirit Flame');
    const loadout = makeLoadout({ flame: item });
    expect(isItemInEquipmentLoadout(item, [loadout])).toBe(true);
  });

  it('finds item in second loadout when not in first', () => {
    const target = makeItem('Rare Boots');
    const loadout1 = makeLoadout({ clothing: makeItem('Common Robe') });
    const loadout2 = makeLoadout({ clothing: target });
    expect(isItemInEquipmentLoadout(target, [loadout1, loadout2])).toBe(true);
  });

  it('does not match item with different name', () => {
    const loadout = makeLoadout({ clothing: makeItem('Robe A') });
    expect(isItemInEquipmentLoadout(makeItem('Robe B'), [loadout])).toBe(false);
  });
});

describe('getItemMinStacks', () => {
  it('returns 0 when item is not in any loadout', () => {
    const loadout = makeLoadout({ clothing: makeItem('Other Item') });
    expect(getItemMinStacks(makeItem('My Item'), [loadout])).toBe(0);
  });

  it('returns 1 when item is in a loadout', () => {
    const item = makeItem('Sword Talisman');
    const loadout = makeLoadout({ talismans: [item] });
    expect(getItemMinStacks(item, [loadout])).toBe(1);
  });

  it('returns 0 when loadouts is undefined', () => {
    expect(getItemMinStacks(makeItem('Item'), undefined)).toBe(0);
  });
});
