import { describe, it, expect } from 'vitest';
import { computeConsumeAllAffinityFruits } from './consumeAffinityFruits';
import { AffinityFruitItem } from '../types/item';
import { TechniqueElement } from '../types/element';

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

const zeroAffinities = (): Record<TechniqueElement, number> => ({
  fist: 0,
  blossom: 0,
  weapon: 0,
  cloud: 0,
  blood: 0,
  celestial: 0,
  none: 0,
});

describe('computeConsumeAllAffinityFruits', () => {
  describe('large stack of a single fruit type', () => {
    it('does not remove stacks beyond what is needed to reach the fruit cap', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 1000);
      const affinities = zeroAffinities();

      const result = computeConsumeAllAffinityFruits([fruit], affinities);

      expect(result.fruitsToRemove).toHaveLength(1);
      expect(result.fruitsToRemove[0].fruit).toBe(fruit);
      expect(result.fruitsToRemove[0].stacks).toBe(10);
    });

    it('reports gained affinity equal to the cap, not the consumed amount', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 1000);
      const result = computeConsumeAllAffinityFruits([fruit], zeroAffinities());

      expect(result.gainedAffinities.fist).toBe(100);
      expect(result.newAffinities.fist).toBe(100);
    });
  });

  describe('fruit already at cap', () => {
    it('does not list the fruit in fruitsToRemove when there is nothing to gain', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 500);
      const affinities = { ...zeroAffinities(), fist: 100 };

      const result = computeConsumeAllAffinityFruits([fruit], affinities);

      expect(result.fruitsToRemove).toHaveLength(0);
      expect(result.gainedAffinities.fist).toBeUndefined();
    });
  });

  describe('mixed fruit inventory', () => {
    it('caps each fruit individually and applies lower-max fruits first', () => {
      const fruitA = makeFruit({ fist: 10 }, 50, 50, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 100, 50, 'Fruit B');

      const result = computeConsumeAllAffinityFruits([fruitB, fruitA], zeroAffinities());

      const removeA = result.fruitsToRemove.find((e) => e.fruit === fruitA);
      const removeB = result.fruitsToRemove.find((e) => e.fruit === fruitB);
      expect(removeA?.stacks).toBe(5);
      expect(removeB?.stacks).toBe(5);
      expect(result.newAffinities.fist).toBe(100);
      expect(result.gainedAffinities.fist).toBe(100);
    });

    it('removes zero stacks for fruit types whose cap is already satisfied by another', () => {
      const fruitC = makeFruit({ fist: 10 }, 80, 10, 'Fruit C');
      const fruitA = makeFruit({ fist: 10 }, 100, 10, 'Fruit A');
      const fruitB = makeFruit({ fist: 10 }, 200, 50, 'Fruit B');

      const result = computeConsumeAllAffinityFruits(
        [fruitA, fruitB, fruitC],
        zeroAffinities(),
      );

      const removeC = result.fruitsToRemove.find((e) => e.fruit === fruitC);
      const removeA = result.fruitsToRemove.find((e) => e.fruit === fruitA);
      const removeB = result.fruitsToRemove.find((e) => e.fruit === fruitB);
      expect(removeC?.stacks).toBe(8);
      expect(removeA?.stacks).toBe(2);
      expect(removeB?.stacks).toBe(10);
      expect(result.newAffinities.fist).toBe(200);
    });
  });

  describe('regression for issue #10604', () => {
    it('stops consumption at the affinity cap when the stack is large', () => {
      const fruit = makeFruit({ fist: 10 }, 100, 5986);
      const result = computeConsumeAllAffinityFruits([fruit], zeroAffinities());

      expect(result.fruitsToRemove[0].stacks).toBe(10);
      expect(result.fruitsToRemove[0].stacks).toBeLessThan(fruit.stacks);
      expect(result.gainedAffinities.fist).toBe(100);
      expect(result.newAffinities.fist).toBe(100);
    });
  });
});
