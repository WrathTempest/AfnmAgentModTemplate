/**
 * Tests for getCharacterVisuals — pure utility for resolving character image
 * based on imageOverride conditions.
 */

import { describe, it, expect } from 'vitest';
import {
  getCharacterVisuals,
  getDualCultivationPartnerVisuals,
  getSpeechImage,
} from './getCharacterVisuals';
import type { Character } from '../types/character';

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

const makeCharacter = (overrides: Partial<Character> = {}): Character =>
  ({
    name: 'Test Character',
    allegiance: undefined,
    condition: '1',
    definitions: [],
    portrait: 'portrait.png',
    image: 'image.png',
    imageScale: 1,
    ...overrides,
  }) as Character;

// ---------------------------------------------------------------------------
// getCharacterVisuals
// ---------------------------------------------------------------------------

describe('getSpeechImage', () => {
  const character = makeCharacter({
    poses: { worried: 'worried.png' },
    imageOverride: [
      {
        condition: 'disguised',
        image: 'disguise.png',
        portrait: 'disguisePortrait.png',
        poses: { smiling: 'disguiseSmiling.png' },
      },
    ],
  });

  it('uses a pose for one line and resets on the next unposed line', () => {
    expect(getSpeechImage(character, {}, 'worried')).toBe('worried.png');
    expect(getSpeechImage(character, {})).toBe(character.image);
    expect(getSpeechImage(character, {}, 'smiling')).toBe(character.image);
    expect(getCharacterVisuals(character, {}).portrait).toBe(character.portrait);
  });

  it('only uses poses available for the active appearance', () => {
    const flags = { disguised: 1 };
    expect(getSpeechImage(character, flags, 'worried')).toBe('disguise.png');
    expect(getSpeechImage(character, flags, 'smiling')).toBe('disguiseSmiling.png');
  });
});

describe('getCharacterVisuals', () => {
  describe('no imageOverride', () => {
    it('returns the default image and portrait', () => {
      const char = makeCharacter();
      const result = getCharacterVisuals(char, {});
      expect(result.image).toBe('image.png');
      expect(result.portrait).toBe('portrait.png');
    });

    it('returns undefined for optional image fields when not set', () => {
      const char = makeCharacter();
      const result = getCharacterVisuals(char, {});
      expect(result.supportImage).toBeUndefined();
      expect(result.defensiveImage).toBeUndefined();
      expect(result.utilityImage).toBeUndefined();
      expect(result.aggressiveImage).toBeUndefined();
      expect(result.offensiveImage).toBeUndefined();
      expect(result.hitImage).toBeUndefined();
    });

    it('returns optional image fields when they are set on the character', () => {
      const char = makeCharacter({
        supportImage: { image: 'support.png', scale: 1.5 },
        hitImage: { image: 'hit.png', scale: 2 },
      });
      const result = getCharacterVisuals(char, {});
      expect(result.supportImage).toEqual({ image: 'support.png', scale: 1.5 });
      expect(result.hitImage).toEqual({ image: 'hit.png', scale: 2 });
    });
  });

  describe('imageOverride — empty array', () => {
    it('returns defaults when imageOverride is an empty array', () => {
      const char = makeCharacter({ imageOverride: [] });
      const result = getCharacterVisuals(char, {});
      expect(result.image).toBe('image.png');
      expect(result.portrait).toBe('portrait.png');
    });
  });

  describe('imageOverride — condition not met', () => {
    it('returns defaults when the single override condition is false', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'override.png', portrait: 'override_portrait.png', condition: 'someFlag' },
        ],
      });
      // flags do not include someFlag
      const result = getCharacterVisuals(char, {});
      expect(result.image).toBe('image.png');
      expect(result.portrait).toBe('portrait.png');
    });

    it('returns defaults when multiple override conditions are all false', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'override1.png', portrait: 'portrait1.png', condition: 'flagA' },
          { image: 'override2.png', portrait: 'portrait2.png', condition: 'flagB' },
        ],
      });
      const result = getCharacterVisuals(char, {});
      expect(result.image).toBe('image.png');
    });
  });

  describe('imageOverride — condition met', () => {
    it('returns the override when its condition is met', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'override.png', portrait: 'override_portrait.png', condition: 'someFlag' },
        ],
      });
      const result = getCharacterVisuals(char, { someFlag: 1 });
      expect(result.image).toBe('override.png');
      expect(result.portrait).toBe('override_portrait.png');
    });

    it('returns the override with all its optional image fields', () => {
      const char = makeCharacter({
        imageOverride: [
          {
            image: 'override.png',
            portrait: 'override_portrait.png',
            condition: 'someFlag',
            supportImage: { image: 'override_support.png', scale: 1.2 },
            hitImage: { image: 'override_hit.png', scale: 1.8 },
          },
        ],
      });
      const result = getCharacterVisuals(char, { someFlag: 1 });
      expect(result.supportImage).toEqual({ image: 'override_support.png', scale: 1.2 });
      expect(result.hitImage).toEqual({ image: 'override_hit.png', scale: 1.8 });
    });

    it('returns the LAST matching override when multiple conditions are met', () => {
      // The function iterates in reverse, returning the first match from the end.
      const char = makeCharacter({
        imageOverride: [
          { image: 'first.png', portrait: 'portrait1.png', condition: 'flagA' },
          { image: 'second.png', portrait: 'portrait2.png', condition: 'flagB' },
          { image: 'third.png', portrait: 'portrait3.png', condition: 'flagC' },
        ],
      });
      // All three conditions met — should return the LAST one (index 2)
      const result = getCharacterVisuals(char, { flagA: 1, flagB: 1, flagC: 1 });
      expect(result.image).toBe('third.png');
      expect(result.portrait).toBe('portrait3.png');
    });

    it('returns the last met override when only middle conditions are met', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'first.png', portrait: 'portrait1.png', condition: 'flagA' },
          { image: 'second.png', portrait: 'portrait2.png', condition: 'flagB' },
          { image: 'third.png', portrait: 'portrait3.png', condition: 'flagC' },
        ],
      });
      // Only flagA and flagB met — should return the LAST one that matches (index 1)
      const result = getCharacterVisuals(char, { flagA: 1, flagB: 1 });
      expect(result.image).toBe('second.png');
    });

    it('returns the first override when only the first condition is met', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'first.png', portrait: 'portrait1.png', condition: 'flagA' },
          { image: 'second.png', portrait: 'portrait2.png', condition: 'flagB' },
        ],
      });
      const result = getCharacterVisuals(char, { flagA: 1 });
      expect(result.image).toBe('first.png');
    });

    it('supports evalExp expressions with comparisons', () => {
      const char = makeCharacter({
        imageOverride: [
          {
            image: 'override.png',
            portrait: 'override_portrait.png',
            condition: 'level >= 5',
          },
        ],
      });
      expect(getCharacterVisuals(char, { level: 3 }).image).toBe('image.png');
      expect(getCharacterVisuals(char, { level: 5 }).image).toBe('override.png');
      expect(getCharacterVisuals(char, { level: 10 }).image).toBe('override.png');
    });

    it('returns defaults when override has undefined optional fields and condition is met', () => {
      const char = makeCharacter({
        imageOverride: [
          { image: 'override.png', portrait: 'override_portrait.png', condition: 'flag' },
        ],
      });
      const result = getCharacterVisuals(char, { flag: 1 });
      expect(result.defensiveImage).toBeUndefined();
      expect(result.utilityImage).toBeUndefined();
      expect(result.aggressiveImage).toBeUndefined();
      expect(result.offensiveImage).toBeUndefined();
    });
  });
});

describe('getDualCultivationPartnerVisuals', () => {
  it('uses the active outfit’s blush when there are no session overrides', () => {
    const character = makeCharacter({
      poses: { blushing: 'blush.png' },
      imageOverride: [
        {
          condition: 'alternate',
          image: 'alternate.png',
          portrait: 'portrait.png',
          poses: { blushing: 'alternate-blush.png' },
        },
      ],
    });

    for (const turn of [0, 1, 2]) {
      expect(getDualCultivationPartnerVisuals(character, {}, { turn }).image).toBe('blush.png');
      expect(
        getDualCultivationPartnerVisuals(
          { ...character, dualCultivationImageOverrides: [] },
          { alternate: 1 },
          { turn },
        ).image,
      ).toBe('alternate-blush.png');
    }
    expect(getDualCultivationPartnerVisuals(makeCharacter({}), {}, { turn: 0 }).image).toBe(
      'image.png',
    );
  });

  it('uses regular character art when no session override matches', () => {
    const character = makeCharacter({
      imageOverride: [{ image: 'travel.png', portrait: 'travel-portrait.png', condition: 'pain' }],
      dualCultivationImageOverrides: [{ image: 'pained.png', condition: 'pain > painThreshold' }],
    });

    expect(getDualCultivationPartnerVisuals(character, {}, { pain: 1, painThreshold: 4 })).toEqual({
      image: 'image.png',
    });
    expect(
      getDualCultivationPartnerVisuals(character, { pain: 6 }, { pain: 0, painThreshold: 4 }),
    ).toEqual({ image: 'travel.png' });
  });

  it('uses the last override matching the flags, live values and most recent technique', () => {
    const character = makeCharacter({
      dualCultivationImageOverrides: [
        { image: 'session.png', receivingImages: { satisfaction: 'pleased.png' } },
        { image: 'tired.png', condition: 'artUnlocked && energy < maxEnergy / 4' },
        {
          image: 'reaction.png',
          receivingImages: { pain: 'winced.png' },
          condition: 'harmony >= 2',
          lastUsedTechnique: 'Test Technique',
        },
        { image: 'success.png', condition: 'dualCultivationSucceeded' },
      ],
    });
    const flags = { artUnlocked: 1 };
    const locals = { energy: 20, maxEnergy: 100, harmony: 2 };

    expect(getDualCultivationPartnerVisuals(character, {}, locals)).toEqual({
      image: 'session.png',
      receivingImages: { satisfaction: 'pleased.png' },
    });
    expect(getDualCultivationPartnerVisuals(character, flags, locals)).toEqual({
      image: 'tired.png',
    });
    expect(getDualCultivationPartnerVisuals(character, flags, locals, 'Test Technique')).toEqual({
      image: 'reaction.png',
      receivingImages: { pain: 'winced.png' },
    });
    expect(
      getDualCultivationPartnerVisuals(
        character,
        flags,
        { ...locals, harmony: 1 },
        'Test Technique',
      ),
    ).toEqual({ image: 'tired.png' });
    expect(
      getDualCultivationPartnerVisuals(
        character,
        flags,
        { ...locals, dualCultivationSucceeded: 1 },
        'Test Technique',
      ),
    ).toEqual({ image: 'success.png' });
    expect(getCharacterVisuals(character, flags).image).toBe('image.png');
  });

  it.each([
    { turn: 0, dualCultivationSucceeded: 0, dualCultivationFailed: 0 },
    { turn: 1, dualCultivationSucceeded: 0, dualCultivationFailed: 0 },
    { turn: 2, dualCultivationSucceeded: 1, dualCultivationFailed: 0 },
    { turn: 2, dualCultivationSucceeded: 0, dualCultivationFailed: 1 },
  ])('keeps matching session art and reactions with %o', (locals) => {
    const receivingImages = { pain: 'winced.png', satisfaction: 'pleased.png' };
    const character = makeCharacter({
      poses: { blushing: 'blush.png' },
      dualCultivationImageOverrides: [
        { condition: 'devMode || patreon', image: 'session.png', receivingImages },
      ],
    });

    expect(getDualCultivationPartnerVisuals(character, { patreon: 1 }, locals)).toEqual({
      image: 'session.png',
      receivingImages,
    });
  });

  it('keeps the active outfit throughout the session when its override is locked', () => {
    const character = makeCharacter({
      poses: { blushing: 'blush.png' },
      imageOverride: [{
        condition: 'alternate',
        image: 'alternate.png',
        portrait: 'portrait.png',
        poses: { blushing: 'alternate-blush.png' },
      }],
      dualCultivationImageOverrides: [{ condition: 'devMode || patreon', image: 'session.png' }],
    });
    const image = (locals: Record<string, number>) =>
      getDualCultivationPartnerVisuals(character, { alternate: 1 }, locals).image;
    expect(image({ turn: 0 })).toBe('alternate.png');
    expect(image({ turn: 1 })).toBe('alternate.png');
    expect(image({ turn: 2, dualCultivationSucceeded: 1 })).toBe('alternate.png');
    expect(image({ turn: 2, dualCultivationFailed: 1 })).toBe('alternate.png');
  });

  it('allows a receiving-only override with regular idle art', () => {
    const character = makeCharacter({
      poses: { blushing: 'blush.png' },
      dualCultivationImageOverrides: [{ receivingImages: { pain: 'winced.png' } }],
    });

    expect(getDualCultivationPartnerVisuals(character, {}, { turn: 0 })).toEqual({
      image: 'image.png',
      receivingImages: { pain: 'winced.png' },
    });
    expect(getDualCultivationPartnerVisuals(character, {}, {})).toEqual({
      image: 'image.png',
      receivingImages: { pain: 'winced.png' },
    });
  });
});
