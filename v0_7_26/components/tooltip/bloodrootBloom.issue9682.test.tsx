// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, expect, it } from 'vitest';
import { bloodrootBloom } from '../../data/techniques/dual/6/mysticalRegion/bloodrootBloom';
import { lifeforceCorruption } from '../../data/techniques/blood/blood';
import { createDefaultEntity } from '../../util/buffTooltipHelpers';
import { KeyStateContext, KeyStateContextProps } from '../hooks/keybinding/KeybindingContext';
import { GameTooltipContext, INLINE_TOOLTIP_CONTEXT } from './tooltipContext';
import { TechniqueTooltip } from './TechniqueTooltip';
import { rootReducer } from '../../store';

const NO_KEYS_DOWN: KeyStateContextProps = { keyDown: {} };

const testStore = configureStore({
  reducer: rootReducer,
  middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
});

const renderTechnique = (): string =>
  renderToStaticMarkup(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store: testStore },
      createElement(
        KeyStateContext.Provider,
        { value: NO_KEYS_DOWN },
        createElement(
          GameTooltipContext.Provider,
          { value: INLINE_TOOLTIP_CONTEXT },
          createElement(TechniqueTooltip, {
            technique: bloodrootBloom,
            entity: createDefaultEntity(),
            opponent: undefined,
          }),
        ),
      ),
    ),
  );

describe('Bloodroot Bloom tooltip (issue #9682)', () => {
  it('surfaces Lifeforce Corruption as an auxiliary tooltip', () => {
    const markup = renderTechnique();
    expect(markup).toContain('Blood Boost');
    expect(markup).toContain(lifeforceCorruption.name);
  });
});