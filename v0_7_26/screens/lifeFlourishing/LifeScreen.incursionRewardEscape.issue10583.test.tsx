// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { navigate } from '../../store/slices/screenSlice';
import { setWorldAspect, setPendingFigmentUpgrade } from '../../store/slices/breakthroughSlice';
import { KeybindingContext } from '../../components/hooks/keybinding/KeybindingContext';
import type { KeybindingContextProps } from '../../components/hooks/keybinding/KeybindingContext';
import { worldAspects } from '../../data/life/worldAspects';
import { LifeScreen } from './LifeScreen';

vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('./WorldTab', () => ({ WorldTab: () => null }));
vi.mock('./EvolutionTab', () => ({ EvolutionTab: () => null }));
vi.mock('./LifeTab', () => ({ LifeTab: () => null }));
vi.mock('./ManifestationTab', () => ({ ManifestationTab: () => null }));
vi.mock('./LifeScreenTabs', () => ({ LifeScreenTabs: () => null }));
vi.mock('./FirmamentProgressBar', () => ({ FirmamentProgressBar: () => null }));
vi.mock('./AspectPickerOverlay', () => ({ AspectPickerOverlay: () => null }));
vi.mock('./FigmentUpgradePickerOverlay', () => ({
  FigmentUpgradePickerOverlay: () =>
    createElement('div', { 'data-testid': 'figment-upgrade-picker' }),
}));
vi.mock('../../components/effects/TwinkleStars', () => ({ default: () => null }));

type Scope = { id: string; priority: number; bindings: Record<string, () => void> };

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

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
      if (index >= 0) scopes.splice(index, 1);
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

describe('LifeScreen incursion reward picker Escape (issue #10583)', () => {
  it('stays on the screen when Escape is pressed while the reward picker is up', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));
    store.dispatch(setWorldAspect(worldAspects[0].id));
    store.dispatch(setPendingFigmentUpgrade({ upgradeAmount: 1, baseExpansion: 5 }));

    const { pressEscape, queryByTestId } = renderScreen(store);
    expect(queryByTestId('figment-upgrade-picker')).not.toBeNull();

    pressEscape();

    expect(store.getState().screen.screen).toBe('lifeScreen');
  });

  it('still navigates on Escape when no forced picker is up', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));
    store.dispatch(setWorldAspect(worldAspects[0].id));
    const { pressEscape } = renderScreen(store);
    pressEscape();
    expect(store.getState().screen.screen).toBe('cultivation');
  });
});