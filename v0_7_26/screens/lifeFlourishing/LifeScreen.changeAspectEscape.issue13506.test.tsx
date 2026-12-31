// @vitest-environment jsdom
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

vi.mock('../../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('./WorldTab', () => ({
  WorldTab: ({ onChangeAspectRequested }: { onChangeAspectRequested: () => void }) =>
    createElement('button', { onClick: onChangeAspectRequested }, 'Change reality'),
}));
vi.mock('./EvolutionTab', () => ({ EvolutionTab: () => null }));
vi.mock('./LifeTab', () => ({ LifeTab: () => null }));
vi.mock('./ManifestationTab', () => ({ ManifestationTab: () => null }));
vi.mock('./LifeScreenTabs', () => ({ LifeScreenTabs: () => null }));
vi.mock('./FirmamentProgressBar', () => ({ FirmamentProgressBar: () => null }));
vi.mock('./AspectPickerOverlay', () => ({
  AspectPickerOverlay: ({
    mode,
    onClose,
  }: {
    mode: string;
    onClose: () => void;
  }) =>
    createElement(
      'div',
      { 'data-testid': 'aspect-picker', 'data-mode': mode },
      createElement('button', { onClick: onClose }, 'Cancel picker'),
    ),
}));
vi.mock('./FigmentUpgradePickerOverlay', () => ({ FigmentUpgradePickerOverlay: () => null }));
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
      const index = scopes.findIndex((scope) => scope.id === id);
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
    if (handler) act(() => handler());
  };

  return { ...utils, pressEscape };
};

afterEach(() => cleanup());

describe('LifeScreen change reality picker Escape (issue #13506)', () => {
  it('dismisses the picker before the next Escape closes the life screen', () => {
    const store = makeStore();
    store.dispatch(navigate('lifeScreen'));
    store.dispatch(setWorldAspect(worldAspects[0].id));

    const { getByRole, getByTestId, pressEscape, queryByTestId } = renderScreen(store);
    fireEvent.click(getByRole('button', { name: 'Change reality' }));
    expect(getByTestId('aspect-picker').getAttribute('data-mode')).toBe('change');

    pressEscape();

    expect(queryByTestId('aspect-picker')).toBeNull();
    expect(store.getState().screen.screen).toBe('lifeScreen');

    pressEscape();

    expect(store.getState().screen.screen).toBe('cultivation');
  });
});
