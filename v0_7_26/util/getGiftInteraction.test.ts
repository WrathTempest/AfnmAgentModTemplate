import { describe, it, expect } from 'vitest';
import { getGiftInteraction } from './getGiftInteraction';
import type {
  CompanionCharacterDefinition,
  GiftCharacterInteraction,
  CharacterState,
} from '../types/character';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeGift = (key: string, condition: string, locations?: string[]): GiftCharacterInteraction =>
  ({
    key,
    condition,
    locations,
    item: 'someItem',
    amount: 1,
    introSteps: [],
    acceptSteps: [],
    declineSteps: [],
  }) as GiftCharacterInteraction;

const makeDef = (gifts?: GiftCharacterInteraction[]): CompanionCharacterDefinition =>
  ({ kind: 'companion', giftInteraction: gifts }) as CompanionCharacterDefinition;

const makeState = (giftedKeys?: string[]): CharacterState =>
  ({ giftedKeys: giftedKeys ?? [] }) as CharacterState;

// ---------------------------------------------------------------------------
// getGiftInteraction
// ---------------------------------------------------------------------------

describe('getGiftInteraction', () => {
  it('returns undefined when giftInteraction is not defined', () => {
    const def = makeDef(undefined);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBeUndefined();
  });

  it('returns undefined when giftInteraction is an empty array', () => {
    const def = makeDef([]);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBeUndefined();
  });

  it('returns undefined when all conditions fail', () => {
    const def = makeDef([makeGift('key1', '0'), makeGift('key2', '0')]);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBeUndefined();
  });

  it('returns the matching interaction when condition is truthy', () => {
    const gift = makeGift('key1', '1');
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBe(gift);
  });

  it('uses flags in condition evaluation', () => {
    const gift = makeGift('key1', 'myFlag == 1');
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(), 'Town', { myFlag: 0 })).toBeUndefined();
    expect(getGiftInteraction(def, makeState(), 'Town', { myFlag: 1 })).toBe(gift);
  });

  it('skips interaction when location is not in the locations list', () => {
    const gift = makeGift('key1', '1', ['Market', 'Temple']);
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBeUndefined();
  });

  it('returns interaction when location matches one of the allowed locations', () => {
    const gift = makeGift('key1', '1', ['Market', 'Temple']);
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(), 'Market', {})).toBe(gift);
    expect(getGiftInteraction(def, makeState(), 'Temple', {})).toBe(gift);
  });

  it('returns interaction when no location constraint is set', () => {
    const gift = makeGift('key1', '1');
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(), 'AnyLocation', {})).toBe(gift);
  });

  it('skips interaction when key is in giftedKeys', () => {
    const gift = makeGift('key1', '1');
    const def = makeDef([gift]);
    expect(getGiftInteraction(def, makeState(['key1']), 'Town', {})).toBeUndefined();
  });

  it('returns next eligible interaction when first key is already gifted', () => {
    const gift1 = makeGift('key1', '1');
    const gift2 = makeGift('key2', '1');
    const def = makeDef([gift1, gift2]);
    expect(getGiftInteraction(def, makeState(['key1']), 'Town', {})).toBe(gift2);
  });

  it('returns first eligible when only some are gifted or condition-blocked', () => {
    const gift1 = makeGift('key1', '0'); // condition fails
    const gift2 = makeGift('key2', '1'); // gifted
    const gift3 = makeGift('key3', '1', ['Far']); // wrong location
    const gift4 = makeGift('key4', '1'); // eligible
    const def = makeDef([gift1, gift2, gift3, gift4]);
    expect(getGiftInteraction(def, makeState(['key2']), 'Town', {})).toBe(gift4);
  });

  it('returns first match — not second — when multiple interactions are eligible', () => {
    const gift1 = makeGift('key1', '1');
    const gift2 = makeGift('key2', '1');
    const def = makeDef([gift1, gift2]);
    expect(getGiftInteraction(def, makeState(), 'Town', {})).toBe(gift1);
  });

  it('treats missing giftedKeys as empty (no key skipped)', () => {
    const gift = makeGift('key1', '1');
    const def = makeDef([gift]);
    // CharacterState with giftedKeys omitted (undefined path)
    const state = {} as CharacterState;
    expect(getGiftInteraction(def, state, 'Town', {})).toBe(gift);
  });

  it('returns undefined when all interactions are already gifted', () => {
    const gifts = [makeGift('a', '1'), makeGift('b', '1'), makeGift('c', '1')];
    const def = makeDef(gifts);
    expect(getGiftInteraction(def, makeState(['a', 'b', 'c']), 'Town', {})).toBeUndefined();
  });
});
