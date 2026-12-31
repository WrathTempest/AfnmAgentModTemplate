import { describe, expect, it } from 'vitest';
import { buildResearchGlyphRecipe } from './researchGlyphRecipes';
import { deriveRecipeDifficulty } from '../../util/deriveRecipeDifficulty';
import { realms } from '../../types/realm';

const HARMONIES = [
  'formless',
  'forge',
  'alchemical',
  'inscription',
  'resonance',
  'enhancingEcho',
  'eccentricDecree',
] as const;

describe('buildResearchGlyphRecipe (issue #8838)', () => {
  // The player reported that the inscription requirements feel too low on a
  // mortal run. Lyeeedar asked for the difficulty to be sized at minimum as
  // Core Formation so the recipe is always a real challenge. These tests pin
  // the floor and the pass-through behaviour for higher realms.

  it('lifts a mundane-realm player up to the coreFormation floor', () => {
    for (const harmony of HARMONIES) {
      const recipe = buildResearchGlyphRecipe(harmony, 'mundane', 'Late');
      expect(recipe.realm).toBe('coreFormation');
    }
  });

  it('lifts every realm below coreFormation up to the floor', () => {
    const floorIndex = realms.indexOf('coreFormation');
    for (let i = 0; i < floorIndex; i++) {
      const realm = realms[i];
      for (const harmony of HARMONIES) {
        const recipe = buildResearchGlyphRecipe(harmony, realm, 'Early');
        expect(recipe.realm).toBe('coreFormation');
      }
    }
  });

  it('leaves coreFormation and above unchanged', () => {
    const floorIndex = realms.indexOf('coreFormation');
    for (let i = floorIndex; i < realms.length; i++) {
      const realm = realms[i];
      for (const harmony of HARMONIES) {
        const recipe = buildResearchGlyphRecipe(harmony, realm, 'Early');
        expect(recipe.realm).toBe(realm);
      }
    }
  });

  it('keeps the recipe ingredients at the player own realm, not the lifted one', () => {
    // The materials scale with the player; only the difficulty lifts to the
    // floor. Otherwise a mortal-run player cannot supply the recipe even
    // though it is meant to be theirs to attempt.
    const recipe = buildResearchGlyphRecipe('forge', 'mundane', 'Late');
    const ingredientRealms = new Set(recipe.ingredients.map((i) => i.item.realm));
    expect(ingredientRealms).toEqual(new Set(['mundane']));
  });

  it('a mortal-run inscription has the same difficulty stats as a coreFormation inscription', () => {
    // The lifted realm is coreFormation, so a mortal-run inscription must
    // produce the same completion/perfection numbers as one inscribed by a
    // coreFormation player at the same progress and harmony.
    const mortal = deriveRecipeDifficulty(
      buildResearchGlyphRecipe('forge', 'mundane', 'Late'),
      {},
    );
    const coreFormation = deriveRecipeDifficulty(
      buildResearchGlyphRecipe('forge', 'coreFormation', 'Late'),
      {},
    );
    expect(mortal.completion).toBe(coreFormation.completion);
    expect(mortal.perfection).toBe(coreFormation.perfection);
    expect(mortal.stability).toBe(coreFormation.stability);
  });
});
