/**
 * Regression test for issue #8518:
 *   "stringify items for searching"
 *
 * The inventory filter used to JSON-walk every item field through
 * `limitedStringify`, which leaked internal ids (kind, pillKind, stat keys,
 * etc.) into the search corpus and missed the phrasing the player actually
 * reads on the tooltip (buff stat labels, item descriptions rendered through
 * the tooltip pipeline, effect text generated at render time). The technique
 * list already searches its tooltip via `createTooltipSearchText`; the
 * inventory list now mirrors that pattern. This test asserts that the new
 * pipeline produces a corpus the player would expect to be searchable.
 */
import { describe, expect, it } from 'vitest';
import React from 'react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../../store';
import { extractTooltipText, createTooltipSearchText } from '../../tooltip/tooltipSearchText';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { barrierEffectivenessPills } from '../../../data/items/pills/combatPills/barrierEffectivenessPill';
import type { Item } from '../../../types/item';
import { createPlayerCombatEntity } from '../../../util/createPlayerCombatEntity';

const buildStore = () => configureStore({ reducer: rootReducer });

const renderItemTooltip = (
  item: Item,
  store: ReturnType<typeof buildStore>,
): React.ReactElement => {
  const state = store.getState();
  const entity = createPlayerCombatEntity(state.player.player, state.breakthrough);
  return (
    <Provider store={store}>
      <ItemTooltip
        item={item}
        equipped={undefined}
        entity={entity}
        craftingEntity={undefined}
        player={state.player.player}
      />
    </Provider>
  );
};

const searchTextFor = (item: Item, store: ReturnType<typeof buildStore>): string =>
  extractTooltipText(renderItemTooltip(item, store));

describe('inventory item filter (issue #8518)', () => {
  it('extracts the search text from the rendered ItemTooltip', () => {
    // The new pipeline (mirroring TechniqueList) renders the ItemTooltip and
    // pulls the visible text out of the markup. The pill's tooltip includes
    // the item's own name, its description, the granted buff's name, and the
    // buff's stat label 'Barrier Effectiveness' (which is the display name
    // for the JSON key `barrierMitigation` via combatStatToName).
    const pill = barrierEffectivenessPills[0];
    const text = searchTextFor(pill, buildStore());

    expect(text).toContain('Barrier Enhancement');
    expect(text.toLowerCase()).toContain('barrier effectiveness');
    expect(text.toLowerCase()).toContain('qi-barriers');
  });

  it('returns a cached, lowercased lookup for repeated filtering', () => {
    // Mirrors TechniqueList's usage: build the search-text function once, then
    // call it per item during the filter pass. The cache ensures the tooltip
    // is rendered at most once per (item, language).
    const pill = barrierEffectivenessPills[0];
    const store = buildStore();

    const searchText = createTooltipSearchText<Item>((item) => renderItemTooltip(item, store));

    const first = searchText(pill);
    const second = searchText(pill);

    expect(first).toBe(second);
    expect(first).toBe(first.toLowerCase());
    expect(first).toContain('barrier enhancement');
  });
});
