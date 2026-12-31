import { describe, it, expect } from 'vitest';
import { fuzzyMatch, matchesFilter, parseFilter } from './fuzzyMatch';

describe('fuzzyMatch', () => {
  it('returns true when filter is empty string', () => {
    expect(fuzzyMatch('anything', '')).toBe(true);
    expect(fuzzyMatch('', '')).toBe(true);
  });

  it('returns true when filter exactly matches the text', () => {
    expect(fuzzyMatch('hello', 'hello')).toBe(true);
  });

  it('returns true when filter is a substring of text', () => {
    expect(fuzzyMatch('iron sword', 'iron')).toBe(true);
    expect(fuzzyMatch('iron sword', 'sword')).toBe(true);
    expect(fuzzyMatch('iron sword', 'on sw')).toBe(true);
  });

  it('returns false when filter is not found in text', () => {
    expect(fuzzyMatch('iron sword', 'axe')).toBe(false);
    expect(fuzzyMatch('', 'something')).toBe(false);
  });

  it('matches all space-separated parts of the filter', () => {
    // 'iron' and 'sword' are both present
    expect(fuzzyMatch('iron sword', 'iron sword')).toBe(true);
    // Same filter with extra spaces between parts
    expect(fuzzyMatch('iron sword', 'iron  sword')).toBe(true);
  });

  it('returns false when any part of the filter is missing', () => {
    expect(fuzzyMatch('iron sword', 'iron axe')).toBe(false);
    expect(fuzzyMatch('iron', 'iron sword')).toBe(false);
  });

  it('is case-sensitive', () => {
    expect(fuzzyMatch('Iron Sword', 'Iron')).toBe(true);
    expect(fuzzyMatch('Iron Sword', 'iron')).toBe(false);
  });

  it('skips blank parts created by multiple spaces in filter', () => {
    // Multiple spaces produce empty parts which are skipped
    expect(fuzzyMatch('hello', '   ')).toBe(true);
    expect(fuzzyMatch('hello', '  hello  ')).toBe(true);
  });

  it('matches consume characters so subsequent parts match from the remainder', () => {
    // 'ab' is removed from 'abcab', leaving 'cab'; 'c' must be found in 'cab'
    expect(fuzzyMatch('abcab', 'ab c')).toBe(true);
    // 'ab' is removed, leaving 'cab'; 'x' is not in 'cab'
    expect(fuzzyMatch('abcab', 'ab x')).toBe(false);
  });

  it('returns true for single-character filters found in text', () => {
    expect(fuzzyMatch('hello', 'h')).toBe(true);
    expect(fuzzyMatch('hello', 'z')).toBe(false);
  });

  it('treats quoted phrases as a single contiguous token', () => {
    expect(fuzzyMatch('max barr', '"max barr"')).toBe(true);
    expect(fuzzyMatch('max baz barr', '"max barr"')).toBe(false);
    expect(fuzzyMatch('max baz barr', 'max barr')).toBe(true);
  });

  it('supports mixing quoted phrases and unquoted words', () => {
    expect(fuzzyMatch('max barr the great', '"max barr" great')).toBe(true);
    expect(fuzzyMatch('max barr the great', '"max barr" missing')).toBe(false);
  });

  it('treats a single word in quotes the same as unquoted', () => {
    expect(fuzzyMatch('iron sword', '"iron"')).toBe(true);
    expect(fuzzyMatch('iron sword', '"axe"')).toBe(false);
  });

  it('handles an unclosed quote by treating the rest as individual words', () => {
    expect(fuzzyMatch('iron sword', '"iron')).toBe(true);
    expect(fuzzyMatch('iron sword', '"axe')).toBe(false);
  });
});

describe('parseFilter', () => {
  it('returns empty arrays for an empty filter', () => {
    expect(parseFilter('')).toEqual({ includes: [], excludes: [] });
  });

  it('treats bare words as includes', () => {
    expect(parseFilter('fire')).toEqual({ includes: ['fire'], excludes: [] });
    expect(parseFilter('fire sword')).toEqual({ includes: ['fire', 'sword'], excludes: [] });
  });

  it('treats leading-dash terms as excludes, stripped of the dash', () => {
    expect(parseFilter('-fire')).toEqual({ includes: [], excludes: ['fire'] });
    expect(parseFilter('fire -water')).toEqual({ includes: ['fire'], excludes: ['water'] });
  });

  it('drops a lone dash', () => {
    expect(parseFilter('-')).toEqual({ includes: [], excludes: [] });
    expect(parseFilter('fire -')).toEqual({ includes: ['fire'], excludes: [] });
  });

  it('treats each leading-dash term independently', () => {
    expect(parseFilter('-fire -water')).toEqual({ includes: [], excludes: ['fire', 'water'] });
    expect(parseFilter('sword -fire -water')).toEqual({
      includes: ['sword'],
      excludes: ['fire', 'water'],
    });
  });
});

describe('matchesFilter', () => {
  it('returns true when filter is empty', () => {
    expect(matchesFilter('anything', '')).toBe(true);
    expect(matchesFilter('', '')).toBe(true);
  });

  it('behaves like fuzzyMatch when no excludes are present', () => {
    expect(matchesFilter('iron sword', 'iron')).toBe(true);
    expect(matchesFilter('iron sword', 'axe')).toBe(false);
    expect(matchesFilter('iron sword', 'iron sword')).toBe(true);
  });

  it('hides text that contains an excluded term', () => {
    expect(matchesFilter('iron sword', '-axe')).toBe(true);
    expect(matchesFilter('iron sword', '-iron')).toBe(false);
    expect(matchesFilter('fire sword', '-fire')).toBe(false);
  });

  it('combines include and exclude terms', () => {
    expect(matchesFilter('iron sword', 'sword -fire')).toBe(true);
    expect(matchesFilter('fire sword', 'sword -fire')).toBe(false);
  });

  it('supports multiple excludes, any of which reject the text', () => {
    expect(matchesFilter('iron sword', '-fire -water')).toBe(true);
    expect(matchesFilter('fire blade', '-fire -water')).toBe(false);
    expect(matchesFilter('water blade', '-fire -water')).toBe(false);
  });

  it('drops a lone dash without affecting the rest of the filter', () => {
    expect(matchesFilter('iron sword', '-')).toBe(true);
    expect(matchesFilter('iron sword', 'iron -')).toBe(true);
    expect(matchesFilter('iron sword', 'iron - sword')).toBe(true);
  });

  it('respects quoted phrases for both include and exclude parts', () => {
    // Quoted include phrase
    expect(matchesFilter('max barr the great', '"max barr"')).toBe(true);
    // Excluded phrase still rejected when present as a contiguous substring
    expect(matchesFilter('max barr the great', '-"max barr"')).toBe(false);
    expect(matchesFilter('max and barr', '-"max barr"')).toBe(true);
  });
});
