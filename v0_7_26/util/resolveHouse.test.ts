import { describe, expect, it } from 'vitest';
import type { House } from '../types/house';
import Home from '@mui/icons-material/Home';
import { resolveHouse } from './resolveHouse';

const house: House = {
  name: 'Test',
  description: '',
  background: '',
  screenEffect: 'dust',
  transportSeal: {
    name: 'Test Seal',
    kind: 'transport_seal',
    destination: 'Test',
    stacks: 1,
    description: '',
    icon: '',
    realm: 'bodyForging',
    rarity: 'mundane',
  },
  qiDensity: 10,
  fixedRooms: [],
  freeRooms: '1',
  upgrades: [
    {
      condition: 'sectRank >= 1',
      qiDensity: 20,
      freeRooms: '2',
      fixedRooms: [
        {
          name: 'Test Room',
          kind: 'compendium',
          description: '',
          realm: 'any',
          rarity: 'mundane',
          icon: Home,
          buildMonths: 0,
        },
      ],
    },
    { condition: 'sectRank >= 2', qiDensity: 30, freeRooms: '3' },
    { condition: 'specialHouseFlag', qiDensity: 40, fixedRooms: [] },
  ],
};

describe('conditional house upgrades', () => {
  it('keeps the base house when no conditions match', () => {
    expect(resolveHouse(house, { sectRank: 0, specialHouseFlag: 0 })).toBe(house);
  });
  it('applies matching overrides in order and inherits unspecified fields', () => {
    const resolved = resolveHouse(house, { sectRank: 2, specialHouseFlag: 0 });
    expect(resolved.qiDensity).toBe(30);
    expect(resolved.freeRooms).toBe('3');
    expect(resolved.fixedRooms).toHaveLength(1);
    expect(house.qiDensity).toBe(10);
    expect(house.fixedRooms).toEqual([]);
  });
  it('supports arbitrary flags and explicitly clearing fixed rooms', () => {
    const resolved = resolveHouse(house, { sectRank: 3, specialHouseFlag: 1 });
    expect(resolved.qiDensity).toBe(40);
    expect(resolved.fixedRooms).toEqual([]);
    expect(resolved.freeRooms).toBe('3');
  });
});
