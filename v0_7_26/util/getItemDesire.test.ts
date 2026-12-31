import { describe, it, expect } from 'vitest';
import { getItemDesire } from './getItemDesire';
import { AuctionCharacterData, AuctionItem } from '../types/auction';

// Minimal stubs
const makeCharacter = (
  maxSpend: number,
  remainingFunds: number,
  bidDesirePenalty = 0,
  abilityDesirePenalty = 0,
  minSpend = 0,
): AuctionCharacterData =>
  ({
    character: { maxSpend, minSpend } as AuctionCharacterData['character'],
    remainingFunds,
    bidDesirePenalty,
    abilityDesirePenalty,
  }) as AuctionCharacterData;

const makeItem = (fullPrice: number, currentPrice: number): AuctionItem =>
  ({
    fullPrice,
    currentPrice,
    startPrice: fullPrice,
    step: 10,
    item: { name: 'test', stacks: 1 },
  }) as AuctionItem;

describe('getItemDesire', () => {
  it('returns 0 when item is falsy', () => {
    const character = makeCharacter(2, 1000);
    // @ts-expect-error — testing null guard
    expect(getItemDesire(character, null)).toBe(0);
  });

  describe('willPay capping', () => {
    it('caps at fundsMaxPrice when that is smaller', () => {
      // fundsMaxPrice = 0.5 * 100 = 50; desireMaxPrice = 200 * 4 = 800
      // willPay = 50; costFactor = 1 - 25/50 = 0.5; rawDesire = 87.5
      const character = makeCharacter(0.5, 100);
      const item = makeItem(200, 25);
      expect(getItemDesire(character, item)).toBeCloseTo(87.5);
    });

    it('caps at desireMaxPrice (fullPrice*4) when that is smaller', () => {
      // fundsMaxPrice = 10 * 1000 = 10000; desireMaxPrice = 100 * 4 = 400
      // willPay = 400; costFactor = 1 - 200/400 = 0.5; rawDesire = 87.5
      const character = makeCharacter(10, 1000);
      const item = makeItem(100, 200);
      expect(getItemDesire(character, item)).toBeCloseTo(87.5);
    });

    it('uses willPay floor of 1 when both fundsMaxPrice and desireMaxPrice are 0', () => {
      // fundsMaxPrice = 0; desireMaxPrice = 0; willPay = max(1,0) = 1
      // costFactor = 1 - 0/1 = 1; rawDesire = 175
      const character = makeCharacter(0, 0);
      const item = makeItem(0, 0);
      expect(getItemDesire(character, item)).toBeCloseTo(175);
    });
  });

  describe('costFactor and rawDesire', () => {
    it('returns 175 when currentPrice is 0 (maximum desire)', () => {
      const character = makeCharacter(2, 1000);
      const item = makeItem(100, 0);
      // willPay = min(2000, 400) = 400; costFactor = 1; rawDesire = 175
      expect(getItemDesire(character, item)).toBeCloseTo(175);
    });

    it('returns 0 when currentPrice equals willPay', () => {
      const character = makeCharacter(2, 1000);
      // willPay = min(2000, 400) = 400
      const item = makeItem(100, 400);
      // costFactor = 0; rawDesire = 0; finalDesire = max(0,0) = 0
      expect(getItemDesire(character, item)).toBeCloseTo(0);
    });

    it('clamps to 0 when currentPrice exceeds willPay (overbid scenario)', () => {
      // willPay = min(2000, 400) = 400; currentPrice = 500 > willPay
      // costFactor = 1 - 500/400 = -0.25; rawDesire = -43.75
      // finalDesire = max(0, -43.75) = 0
      const character = makeCharacter(2, 1000);
      const item = makeItem(100, 500);
      expect(getItemDesire(character, item)).toBe(0);
    });
  });

  describe('penalties', () => {
    it('bidDesirePenalty reduces desire but not below 0 (clamped by max)', () => {
      // rawDesire = 87.5; bidDesirePenalty = 50
      // finalDesire = max(0, 87.5 - 50) - 0 = 37.5
      const character = makeCharacter(0.5, 100, 50);
      const item = makeItem(200, 25);
      expect(getItemDesire(character, item)).toBeCloseTo(37.5);
    });

    it('bidDesirePenalty larger than rawDesire clamps desire to 0 (minus abilityDesirePenalty)', () => {
      // rawDesire = 87.5; bidDesirePenalty = 200
      // finalDesire = max(0, 87.5 - 200) - 0 = 0
      const character = makeCharacter(0.5, 100, 200);
      const item = makeItem(200, 25);
      expect(getItemDesire(character, item)).toBe(0);
    });

    it('abilityDesirePenalty can push desire negative (applied after clamp)', () => {
      // rawDesire = 87.5; bidDesirePenalty = 0
      // max(0, 87.5) - 100 = -12.5
      const character = makeCharacter(0.5, 100, 0, 100);
      const item = makeItem(200, 25);
      expect(getItemDesire(character, item)).toBeCloseTo(-12.5);
    });

    it('both penalties stack: bidDesirePenalty applied before clamp, abilityDesirePenalty after', () => {
      // rawDesire = 175 (currentPrice=0); bidDesirePenalty = 100; abilityDesirePenalty = 50
      // max(0, 175-100) - 50 = 75 - 50 = 25
      const character = makeCharacter(2, 1000, 100, 50);
      const item = makeItem(100, 0);
      expect(getItemDesire(character, item)).toBeCloseTo(25);
    });
  });
});
