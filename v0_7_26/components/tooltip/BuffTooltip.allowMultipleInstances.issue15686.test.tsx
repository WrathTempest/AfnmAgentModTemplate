// @vitest-environment jsdom
import { renderToStaticMarkup } from 'react-dom/server';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { describe, expect, it } from 'vitest';
import { meteor } from '../../data/techniques/celestial/celestial';
import inventoryReducer from '../../store/slices/inventorySlice';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { KeyStateContext } from '../hooks/keybinding/KeybindingContext';
import { BuffTooltip } from './BuffTooltip';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';

describe('buff tooltip multiple-instance label (issue #15686)', () => {
  it('shows the instance label alongside the stack count for Meteor', () => {
    const store = configureStore({
      reducer: { inventory: inventoryReducer },
      preloadedState: {
        inventory: { items: [], storage: [], recipes: [], money: 0, favour: 0 },
      },
    });

    const markup = renderToStaticMarkup(
      <Provider store={store}>
        <KeyStateContext.Provider value={{ keyDown: {} }}>
          <GameTooltipContext.Provider value={INLINE_TOOLTIP_CONTEXT}>
            <BuffTooltip buff={meteor} entity={createDefaultEntity()} />
          </GameTooltipContext.Provider>
        </KeyStateContext.Provider>
      </Provider>,
    );

    expect(markup).toContain('1</b> stack');
    expect(markup).toContain('Allows multiple instances');
  });
});
