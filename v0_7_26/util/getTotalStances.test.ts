import { describe, it, expect } from 'vitest';
import { getTotalStances } from './getTotalStances';
import { PlayerEntity } from '../types/entity';

// Minimal stub — getTotalStances only reads socialStats.battlesense
const playerWith = (battlesense: number | undefined): Pick<PlayerEntity, 'socialStats'> => ({
  socialStats: { battlesense } as PlayerEntity['socialStats'],
});

describe('getTotalStances', () => {
  it('returns 2 when battlesense is 0', () => {
    expect(getTotalStances(playerWith(0) as PlayerEntity)).toBe(2);
  });

  it('returns 2 when battlesense is undefined (uses ?? 0)', () => {
    expect(getTotalStances(playerWith(undefined) as PlayerEntity)).toBe(2);
  });

  it('returns 2 for battlesense 1 to 9 (below first threshold)', () => {
    for (let b = 1; b <= 9; b++) {
      expect(getTotalStances(playerWith(b) as PlayerEntity)).toBe(2);
    }
  });

  it('returns 3 when battlesense is exactly 10', () => {
    expect(getTotalStances(playerWith(10) as PlayerEntity)).toBe(3);
  });

  it('returns 3 for battlesense 11 to 19', () => {
    for (let b = 11; b <= 19; b++) {
      expect(getTotalStances(playerWith(b) as PlayerEntity)).toBe(3);
    }
  });

  it('returns 4 when battlesense is 20', () => {
    expect(getTotalStances(playerWith(20) as PlayerEntity)).toBe(4);
  });

  it('scales correctly at high battlesense', () => {
    // 2 + floor(100/10) = 12
    expect(getTotalStances(playerWith(100) as PlayerEntity)).toBe(12);
    // 2 + floor(99/10) = 2 + 9 = 11
    expect(getTotalStances(playerWith(99) as PlayerEntity)).toBe(11);
    // 2 + floor(50/10) = 7
    expect(getTotalStances(playerWith(50) as PlayerEntity)).toBe(7);
  });
});
