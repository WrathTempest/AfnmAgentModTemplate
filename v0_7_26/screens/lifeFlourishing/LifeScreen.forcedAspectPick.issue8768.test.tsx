// @vitest-environment jsdom
/**
 * Regression test for issue #8768:
 *   "Close Screen button is basically invisible when choosing a Realm in LF"
 *
 * The first time the player opens the soul world they are shown the forced
 * "Choose a Reality" picker. `AspectPickerOverlay` paints at z-index 2000 but
 * its root sets `pointerEvents: 'none'` (only its direct children opt back in),
 * so the screen's own close button underneath it stayed both clickable and
 * dimmed by the 0.8 black backdrop, and Escape still ran `handleClose`. Players
 * left the screen without choosing, skipping the essence tutorialisation that
 * only fires after a reality is picked.
 *
 * The pick is mandatory, so while it is pending the screen must not offer a
 * close button and Escape must not navigate away.
 */
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { navigate } from '../../store/slices/screenSlice';
import { setWorldAspect } from '../../store/slices/breakthroughSlice';
import { KeybindingContext } from '../../components/hooks/keybinding/KeybindingContext';
import type { KeybindingContextProps } from '../../components/hooks/keybinding/KeybindingContext';
import { worldAspects } from '../../data/life/worldAspects';
import { LifeScreen } from './LifeScreen';

// Heavy / irrelevant children stubbed so jsdom can mount the screen. The
// subject under test is LifeScreen's own close affordances, not the tabs.
vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('./WorldTab', () => ({ WorldTab: () => null }));
vi.mock('./EvolutionTab', () => ({ EvolutionTab: () => null }));
vi.mock('./LifeTab', () => ({ LifeTab: () => null }));
vi.mock('./ManifestationTab', () => ({ ManifestationTab: () => null }));
vi.mock('./LifeScreenTabs', () => ({ LifeScreenTabs: () => null }));
vi.mock('./FirmamentProgressBar', () => ({ FirmamentProgressBar: () => null }));
vi.mock('./FigmentUpgradePickerOverlay', () => ({ FigmentUpgradePickerOverlay: () => null }));
vi.mock('../../components/effects/TwinkleStars', () => ({ default: () => null }));
vi.mock('./AspectPickerOverlay', () => ({
  AspectPickerOverlay: () => createElement('div', { 'data-testid': 'aspect-picker' }),
}));

const CLOSE_LABEL = 'Close Life Screen';

type Scope = { id: string; priority: number; bindings: Record<string, () => void> };

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

/** Renders LifeScreen with a keybinding context that records live scopes, so a
 *  test can fire the Escape binding exactly as the real provider would. */
const renderScreen = (store: ReturnType<typeof makeStore>) => {
  const scopes: Scope[] = [];
  let nextId = 0;

  const keybindings: KeybindingContextProps = {
    registerScope: (priority, bindings) => {
      const id = `scope-${nextId++}`;
      scopes.push({ id, priority, bindings });
      return id;
    },
    unregisterScope: (id) => {
      const index = scopes.findIndex((s) => s.id === id);
      if (index >= 0) {
        scopes.splice(index, 1);
      }
    },
    printScopes: () => {},
  };

  const utils = render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(KeybindingContext.Provider, { value: keybindings }, createElement(LifeScreen)),
    ),
  );

  // Mirrors KeybindingProvider's resolution for the single-scope case here:
  // the highest-priority scope holding the key wins.
  const pressEscape = () => {
    const handler = [...scopes]
      .sort((a, b) => b.priority - a.priority)
      .map((scope) => scope.bindings['Escape'])
      .find((binding) => !!binding);
    if (handler) {
      act(() => {
        handler();
      });
    }
  };

  return { ...utils, pressEscape };
};

afterEach(() => cleanup());

describe('LifeScreen forced first reality pick (issue #8768)', () => {
  it('renders no close button while the first reality has not been chosen', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));

    const { queryByLabelText, queryByTestId } = renderScreen(store);

    // Sanity: the forced picker is what is on screen.
    expect(queryByTestId('aspect-picker')).not.toBeNull();

    // Pre-fix the button is mounted (invisible behind the picker backdrop, but
    // clickable because the backdrop does not take pointer events).
    expect(queryByLabelText(CLOSE_LABEL)).toBeNull();
  });

  it('stays on the screen when Escape is pressed before a reality is chosen', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));

    const { pressEscape, queryByTestId } = renderScreen(store);

    // Sanity: the screen really mounted with the forced picker up, so a
    // gutted component cannot pass this test by rendering nothing.
    expect(queryByTestId('aspect-picker')).not.toBeNull();

    pressEscape();

    // Pre-fix Escape ran handleClose, which navigated to 'cultivation'.
    expect(store.getState().screen.screen).toBe('lifeScreen');
  });

  it('renders a working close button once a reality has been chosen', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));
    store.dispatch(setWorldAspect(worldAspects[0].id));

    const { getByLabelText } = renderScreen(store);

    act(() => {
      fireEvent.click(getByLabelText(CLOSE_LABEL));
    });

    expect(store.getState().screen.screen).toBe('cultivation');
  });

  it('closes on Escape once a reality has been chosen', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));
    store.dispatch(setWorldAspect(worldAspects[0].id));

    const { pressEscape } = renderScreen(store);
    pressEscape();

    expect(store.getState().screen.screen).toBe('cultivation');
  });
});
