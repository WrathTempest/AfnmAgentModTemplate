import { describe, it, expect } from 'vitest';
import { calcAffinityFruitsNeeded } from './calcAffinityFruitsNeeded';
import { AffinityFruitItem } from '../types/item';
import { TechniqueElement } from '../types/element';

// Minimal fixture for AffinityFruitItem
const makeFruit = (
  amounts: Partial<Record<Exclude<TechniqueElement, 'none'>, number>>,
  max: number,
  stacks: number,
  name = 'Test Fruit',
): AffinityFruitItem => ({
  kind: 'fruit',
  subKind: 'affinity',
  amounts,
  max,
  name,
  description: 'A test fruit',
  icon: 'test.webp',
  stacks,
  rarity: 'mundane',
  realm: 'bodyForging',
});

// All-zero player affinities for a clean starting state
const zeroAffinities = (): Record<TechniqueElement, number> => ({
  fist: 0,
  blossom: 0,
  weapon: 0,
  cloud: 0,
  blood: 0,
  celestial: 0,
  none: 0,
});

describe('calcAffinityFruitsNeeded', () => {
  describe('empty inputs', () => {
    it('returns empty needed map and unchanged affinities when no fruits provided', () => {
      const affinities = zeroAffinities();
      const { needed, projectedAffinities } = calcAffinityFruitsNeeded([], affinities);
      expect(needed.size).toBe(0);
      expect(projectedAffinities).toEqual(affinities);
    });

    it('does not mutate the original playerAffinities object', () => {
      const affinities = zeroAffinities();
      const frozen = { ...affinities };
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      calcAffinityFruitsNeeded([fruit], affinities);
      expect(affinities).toEqual(frozen);
    });
  });

  describe('single fruit, single element', () => {
    it('returns ceil(remaining / amount) stacks when player is at 0', () => {
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      // ceil(100 / 20) = 5
      expect(needed.get(fruit)).toBe(5);
    });

    it('projects affinity to cap after consuming stacks', () => {
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(projectedAffinities.fist).toBe(100);
    });

    it('returns 0 stacks when player affinity is already at max', () => {
      const affinities = { ...zeroAffinities(), fist: 100 };
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(needed.get(fruit)).toBe(0);
    });

    it('returns 0 stacks when player affinity is above max (no reduction)', () => {
      const affinities = { ...zeroAffinities(), fist: 150 };
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(needed.get(fruit)).toBe(0);
    });

    it('leaves player affinity unchanged when above max', () => {
      const affinities = { ...zeroAffinities(), fist: 150 };
      const fruit = makeFruit({ fist: 20 }, 100, 10);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(projectedAffinities.fist).toBe(150);
    });

    it('caps stacks used at available stacks when more would be needed', () => {
      // Player at 0, max=100, amount=10: need 10 stacks but only 3 available
      const fruit = makeFruit({ fist: 10 }, 100, 3);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(3);
    });

    it('projects partial affinity gain when stacks are insufficient', () => {
      // Player at 0, max=100, amount=10, only 3 stacks available → +30 projected
      const fruit = makeFruit({ fist: 10 }, 100, 3);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(projectedAffinities.fist).toBe(30);
    });

    it('rounds up fractional stacks needed', () => {
      // Player at 10, max=100, amount=30: ceil(90/30) = 3
      const affinities = { ...zeroAffinities(), fist: 10 };
      const fruit = makeFruit({ fist: 30 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(needed.get(fruit)).toBe(3);
    });

    it('handles non-divisible remaining with ceiling', () => {
      // Player at 0, max=100, amount=30: ceil(100/30) = 4
      const fruit = makeFruit({ fist: 30 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(4);
    });
  });

  describe('multiple elements on a single fruit', () => {
    it('takes the maximum stacks needed across all elements', () => {
      // fist: at 0, max=100, amount=10 → need ceil(100/10)=10
      // blossom: at 0, max=100, amount=50 → need ceil(100/50)=2
      // Maximum is 10 (fist dominates)
      const fruit = makeFruit({ fist: 10, blossom: 50 }, 100, 20);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(10);
    });

    it('projects both elements after consuming stacks', () => {
      // 10 stacks × 10 fist = 100, 10 stacks × 50 blossom = 500 (capped at 100)
      const fruit = makeFruit({ fist: 10, blossom: 50 }, 100, 20);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(projectedAffinities.fist).toBe(100);
      expect(projectedAffinities.blossom).toBe(100);
    });

    it('element not in amounts stays unchanged', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 10);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(projectedAffinities.blossom).toBe(0);
      expect(projectedAffinities.weapon).toBe(0);
    });
  });

  describe('multiple fruits sorting by max', () => {
    it('processes lower-max fruit first and updates simulation', () => {
      // Fruit A: max=50, fist amount=10, stacks=10
      // Fruit B: max=100, fist amount=10, stacks=10
      // Lower max processed first: A needs ceil(50/10)=5 stacks → sim fist = 50
      // B then needs ceil((100-50)/10)=5 stacks
      const fruitA = makeFruit({ fist: 10 }, 50, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 100, 10, 'Fruit B');
      // Pass in reverse order to verify sorting
      const { needed } = calcAffinityFruitsNeeded([fruitB, fruitA], zeroAffinities());
      expect(needed.get(fruitA)).toBe(5);
      expect(needed.get(fruitB)).toBe(5);
    });

    it('higher-max fruit benefits from simulation advancement by lower-max fruit', () => {
      // After fruitA brings fist to 50, fruitB only needs 5 more (not 10)
      const fruitA = makeFruit({ fist: 10 }, 50, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 100, 10, 'Fruit B');
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruitA, fruitB], zeroAffinities());
      expect(projectedAffinities.fist).toBe(100);
    });

    it('returns 0 for higher-max fruit when simulation already reaches that cap', () => {
      // fruitA: max=100, amount=10, stacks=10 → brings fist to 100
      // fruitB: max=80, amount=10, stacks=10 → processed first (max=80 < 100)
      //   sim fist starts at 0, effective cap=max(80,0)=80 → need ceil(80/10)=8
      //   after fruitB: sim fist = 80
      // fruitA: sim fist=80, remaining to 100 = 20, need ceil(20/10)=2
      const fruitA = makeFruit({ fist: 10 }, 100, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 80, 10, 'Fruit B');
      const { needed } = calcAffinityFruitsNeeded([fruitA, fruitB], zeroAffinities());
      expect(needed.get(fruitB)).toBe(8);
      expect(needed.get(fruitA)).toBe(2);
    });

    it('all fruits return 0 when player affinities already meet all caps', () => {
      const affinities = { ...zeroAffinities(), fist: 200 };
      const fruitA = makeFruit({ fist: 10 }, 50, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 100, 10, 'Fruit B');
      const { needed } = calcAffinityFruitsNeeded([fruitA, fruitB], affinities);
      expect(needed.get(fruitA)).toBe(0);
      expect(needed.get(fruitB)).toBe(0);
    });
  });

  describe('element coverage', () => {
    it('handles blossom element', () => {
      const fruit = makeFruit({ blossom: 25 }, 100, 10);
      const { needed, projectedAffinities } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(4); // ceil(100/25)=4
      expect(projectedAffinities.blossom).toBe(100);
    });

    it('handles weapon element', () => {
      const fruit = makeFruit({ weapon: 50 }, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(2); // ceil(100/50)=2
    });

    it('handles blood element', () => {
      const fruit = makeFruit({ blood: 100 }, 100, 5);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(1); // ceil(100/100)=1
    });

    it('handles celestial element', () => {
      const fruit = makeFruit({ celestial: 40 }, 80, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(2); // ceil(80/40)=2
    });
  });

  describe('edge cases', () => {
    it('fruit with all elements at zero amounts results in 0 stacks needed', () => {
      // amounts is partial, so an empty partial means no elements → 0 needed
      const fruit = makeFruit({}, 100, 10);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(0);
    });

    it('does not mutate the input fruits array order', () => {
      const fruitA = makeFruit({ fist: 10 }, 100, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 50, 10, 'Fruit B');
      const inputOrder = [fruitA, fruitB];
      calcAffinityFruitsNeeded(inputOrder, zeroAffinities());
      // Original array should still be [fruitA, fruitB]
      expect(inputOrder[0]).toBe(fruitA);
      expect(inputOrder[1]).toBe(fruitB);
    });

    it('needed map has entry for every fruit even when 0 stacks are required', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 10);
      const affinities = { ...zeroAffinities(), fist: 100 };
      const { needed } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(needed.has(fruit)).toBe(true);
      expect(needed.get(fruit)).toBe(0);
    });

    it('single stack fruit: needs 1 if any remaining', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 1);
      const { needed } = calcAffinityFruitsNeeded([fruit], zeroAffinities());
      expect(needed.get(fruit)).toBe(1);
    });

    it('partial affinity progress is accurate when stacks cap applies', () => {
      // Player at 50 fist, max=100, amount=20, stacks=1: only 1 stack → +20 → 70
      const affinities = { ...zeroAffinities(), fist: 50 };
      const fruit = makeFruit({ fist: 20 }, 100, 1);
      const { projectedAffinities } = calcAffinityFruitsNeeded([fruit], affinities);
      expect(projectedAffinities.fist).toBe(70);
    });
  });
});
