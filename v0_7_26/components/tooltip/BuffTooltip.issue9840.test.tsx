// @vitest-environment jsdom
import React, { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { prismaticTideMirrorS } from '../../data/items/artefacts/prismaticTideMirror';
import { Buff } from '../../types/buff';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { applyHarmonyAugment } from '../../util/harmonyAugment';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';
import inventoryReducer from '../../store/slices/inventorySlice';

const baseBuff = prismaticTideMirrorS.buffs![0].buff;

const renderMirrorHeart = (otherBuff?: Buff): string => {
  const item = structuredClone(prismaticTideMirrorS);
  item.harmonyAugment = { type: 'enhancingEcho', quality: 15 };
  applyHarmonyAugment(item);
  const entity = createDefaultEntity();
  entity.stats.artefactpower = 1000;
  // BuffTooltip reads state.inventory.items via useSelector since issue #10295.
  const store = configureStore({
    reducer: { inventory: inventoryReducer },
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
    preloadedState: {
      inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0 },
    },
  });
  const markup = renderToStaticMarkup(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        KeyStateContext.Provider,
        { value: { keyDown: {} } },
        createElement(
          GameTooltipContext.Provider,
          { value: INLINE_TOOLTIP_CONTEXT },
          createElement(BuffTooltip, { buff: item.buffs![0].buff, otherBuff, entity }),
        ),
      ),
    ),
  );
  const element = document.createElement('div');
  element.innerHTML = markup;
  return element.textContent ?? '';
};

describe('Mirror Heart healing display (issue #9840)', () => {
  it('shows the upgraded healing without a bonus suffix outside comparisons', () => {
    const text = renderMirrorHeart();
    expect(text).toContain('heal 112');
    expect(text).not.toContain('(+42)');
  });

  it('shows the healing difference when comparing with another item buff', () => {
    expect(renderMirrorHeart(baseBuff)).toContain('heal 112 (+42)');
  });
});
