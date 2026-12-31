// @vitest-environment jsdom
/**
 * Regression test for issue #9120:
 *   "Infinite(?) craft skill farm from glyphs on vault of infinite reflections"
 *
 * The Vault of Infinite Reflections research glyphs are sublime craft recipes
 * built by `buildResearchGlyphRecipe`. Their only reward is the inscribed
 * glyph node itself; they must NOT grant Craft Skill, otherwise the player
 * can farm +3 per perfect craft indefinitely. The Craft Complete dialog
 * previously showed "Craft Skill: +3" alongside the Perfect Craft banner
 * even for these recipes, which was both misleading and, in some setups,
 * actually banked the skill.
 *
 * The fix suppresses the displayed reward for vault glyph recipes so the
 * dialog never tells the player they earned skill they are not actually
 * receiving.
 */
import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';

import { rootReducer } from '../../store';
// Side-effect import: registers the GameDialog/PlayerComponent into the mod
// registry so CraftCompleteDialog's ModUISlot can resolve them in the test
// environment the same way the app root does.
import '../../mod/registerModComponents';
import { CraftCompleteDialog } from './CraftCompleteDialog';
import { buildResearchGlyphRecipe } from '../../data/research/researchGlyphRecipes';
import { initCrafting, setCraftResult } from '../../store/slices/crafting/craftingSlice';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

/** Pull every visible text node out of the rendered dialog so a test can
 *  assert on what the player would actually see, not on internal ids. The
 *  GameDialog portals into document.body, so the relevant markup may live
 *  outside the render container. */
const visibleText = (container: HTMLElement): string =>
  Array.from(document.body.querySelectorAll<HTMLElement>('*'))
    .map((el) => el.textContent ?? '')
    .filter((text) => text.length > 0)
    .join('\n');

afterEach(cleanup);

describe('CraftCompleteDialog (issue #9120): vault research glyphs do not grant Craft Skill', () => {
  it('does not display a Craft Skill reward for a perfect vault glyph craft', () => {
    const store = buildStore();
    const state = store.getState();
    const player = state.player.player;
    const breakthrough = state.breakthrough;
    const characters = state.characters;

    // Build the alchemical vault glyph recipe the way ResearchGlyphNodes does.
    const recipe = buildResearchGlyphRecipe('alchemical', player.realm, player.realmProgress);
    expect(recipe.researchGlyphHarmony).toBe('alchemical');

    // Drive the crafting slice into the same state it sits in right after a
    // perfect vault glyph craft finishes, so the dialog has a result to show.
    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      state.gameData.flags,
    );
    store.dispatch(
      initCrafting({
        player: craftingEntity,
        recipe,
        gameFlags: state.gameData.flags,
        recipeStatsOverride: { harmonyType: 'alchemical' },
      }),
    );
    store.dispatch(
      setCraftResult({
        state: 'perfect',
        item: recipe.baseItem,
        refund: [],
      }),
    );

    const { container } = render(
      <Provider store={store}><PlayerEntitiesProvider>
        <CraftCompleteDialog />
      </PlayerEntitiesProvider></Provider>,
    );

    const text = visibleText(container);
    // The dialog still celebrates a Perfect Craft and still rewards Qi, but
    // there is no Craft Skill line for vault glyph recipes.
    expect(text).toContain('Perfect Craft');
    expect(text).not.toMatch(/Craft Skill:\s*\+?3/);
  });
});
