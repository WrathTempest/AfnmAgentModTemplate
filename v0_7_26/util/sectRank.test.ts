import { describe, expect, it } from 'vitest';
import { compareSectRanks, getSectRankContext, getSectRankIndex } from './sectRank';

describe('sect rank context', () => {
  it('keeps the canonical rank ordering', () => {
    expect(getSectRankIndex('outerDisciple')).toBe(0);
    expect(getSectRankIndex('innerDisciple')).toBe(1);
    expect(getSectRankIndex('coreDisciple')).toBe(2);
    expect(getSectRankIndex('elder')).toBe(3);
  });

  it('compares the player to a speaker from the player perspective', () => {
    expect(compareSectRanks('outerDisciple', 'innerDisciple')).toBe(-1);
    expect(compareSectRanks('innerDisciple', 'innerDisciple')).toBe(0);
    expect(compareSectRanks('elder', 'coreDisciple')).toBe(1);
  });

  it('marks an unavailable speaker without inventing a rank', () => {
    expect(getSectRankContext('outerDisciple', undefined)).toEqual({
      playerRankIndex: 0,
      speakerRankIndex: -1,
      relation: -1,
      speakerRankAvailable: false,
    });
  });
});
