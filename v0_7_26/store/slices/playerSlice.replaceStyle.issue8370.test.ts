import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { rootReducer } from '../index';
import {
  addNewStyle,
  modifyStance,
  updateCurrentStyle,
} from './playerSlice';
import { buildStyleFromManual } from '../../util/buildStyleFromManual';
import type { StoredStance } from '../../types/entity';
import type { ManualItem } from '../../types';

/**
 * Regression coverage for issue #8370:
 *   "names dont match manual"
 *
 * When the player uses a manual's style (via ManualPreview.replacePlayerStyle,
 * which dispatches addNewStyle with the manual's style + stance names), the
 * style and stance names must keep matching the manual even after the player
 * edits a stance. The behaviour was broken because replacePlayerStyle did
 * not pin autoName:false on the resulting StoredStyle, so the first
 * modifyStance dispatch flipped currentStyle.autoName back to true (via
 * `currentStyle?.autoName ?? true`) and doUpdateStyle regenerated the style
 * name. The player then saw an auto-generated style name in the Stances tab
 * while the Manuals tab still showed the manual's name.
 *
 * The fix per Lyeeedar: when creating the style from a manual, apply the
 * stance names as 'custom' (autoName:false) names so they match.
 * buildStyleFromManual is the single place that does the pinning.
 */

const buildManual = (): ManualItem => ({
  kind: 'manual',
  name: 'Raging Storm',
  realm: 'meridianOpening',
  icon: 'icon.png' as unknown as ManualItem['icon'],
  description: 'test',
  style: {
    name: 'Raging Storm',
    stances: [
      {
        name: 'Tearing Gale',
        stance: ['Gather Clouds', 'Wind Wall', 'Gather Clouds', 'Wind Cutter'],
      },
      {
        name: 'Raging Storm',
        stance: ['Gather Clouds', 'Gale Shroud', 'Lightning Strike', 'Lightning Strike'],
      },
    ],
  },
  stacks: 1,
  rarity: 'qitouched',
});

describe('replacePlayerStyle, manual style names persist across edits', () => {
  it('keeps the style name matching the manual after a stance edit', () => {
    const store = configureStore({ reducer: rootReducer });
    // Exercises the same code path ManualPreview.replacePlayerStyle now uses
    // after the fix.
    store.dispatch(addNewStyle(buildStyleFromManual(buildManual(), 'id-1')));

    // Sanity: before any edits, the style name is the manual's.
    expect(store.getState().player.player.currentStyle?.name).toBe('Raging Storm');

    // Now the player edits the first stance (e.g. swaps a technique). The
    // edit must not cause the style name to be regenerated.
    const editedFirst: StoredStance = {
      name: 'Tearing Gale',
      autoName: false,
      techniques: ['Gather Clouds', 'Wind Wall', 'Wind Cutter', 'Wind Cutter'],
    };
    store.dispatch(modifyStance({ index: 0, stance: editedFirst }));

    expect(store.getState().player.player.currentStyle?.name).toBe('Raging Storm');
  });

  it('keeps the stance names matching the manual after a stance edit', () => {
    const store = configureStore({ reducer: rootReducer });
    store.dispatch(addNewStyle(buildStyleFromManual(buildManual(), 'id-2')));

    // Edit the second stance.
    const editedSecond: StoredStance = {
      name: 'Raging Storm',
      autoName: false,
      techniques: ['Gather Clouds', 'Lightning Strike', 'Lightning Strike', 'Lightning Strike'],
    };
    store.dispatch(modifyStance({ index: 1, stance: editedSecond }));

    const stances = store.getState().player.player.stances;
    expect(stances[0].name).toBe('Tearing Gale');
    expect(stances[1].name).toBe('Raging Storm');
  });

  it('keeps the style name after a full style replace via updateCurrentStyle', () => {
    const store = configureStore({ reducer: rootReducer });
    const style = buildStyleFromManual(buildManual(), 'id-3');
    store.dispatch(addNewStyle(style));

    // The player updates the current style (e.g. reorders stances). The
    // manual's style name must survive.
    const reordered = {
      ...style,
      stances: [style.stances[1], style.stances[0]],
    };
    store.dispatch(updateCurrentStyle(reordered));

    expect(store.getState().player.player.currentStyle?.name).toBe('Raging Storm');
  });
});