// @vitest-environment jsdom
import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
// Side-effect import registers GameDialog/PlayerComponent into the mod registry.
import '../../mod/registerModComponents';
import {
  KeybindingContext,
  KeybindingContextProps,
} from '../hooks/keybinding/KeybindingContext';
import PlayerComponent from './PlayerComponent';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('./BuffIcon', () => ({
  BuffIcon: () => null,
}));

vi.mock('./CalendarComponent', () => ({
  CalendarComponent: () => null,
}));

vi.mock('./HealthBar', () => ({
  HealthBar: () => null,
}));

vi.mock('./InventoryComponent', () => ({
  InventoryComponent: () => null,
}));

vi.mock('./JournalComponent', () => ({
  JournalComponent: () => null,
}));

vi.mock('./QiBar', () => ({
  QiBar: () => null,
}));

vi.mock('./PlayerImageComponent', () => ({
  default: () => null,
}));

vi.mock('./SettingsComponent', () => ({
  SettingsComponent: () => null,
}));

vi.mock('./StatisticsComponent', () => ({
  StatisticsComponent: () => null,
}));

vi.mock('./techniques/TechniquesComponent', () => ({
  TechniquesComponent: () => null,
}));

vi.mock('../mui/GameBadge', () => ({
  GameBadge: () => null,
}));

vi.mock('../mui/PlayerButton', () => ({
  PlayerButton: () => null,
}));

interface CapturedScope {
  id: string;
  priority: number;
  bindings: Record<string, () => void>;
}

const buildScopeCapture = () => {
  const scopes: CapturedScope[] = [];
  const keybindings: KeybindingContextProps = {
    registerScope: (priority, bindings) => {
      const id = `scope-${scopes.length}`;
      scopes.push({ id, priority, bindings });
      return id;
    },
    unregisterScope: (id) => {
      const idx = scopes.findIndex((s) => s.id === id);
      if (idx >= 0) scopes.splice(idx, 1);
    },
    printScopes: () => {},
  };
  return { scopes, keybindings };
};

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const renderPlayerComponent = (keybindingPriority: number | undefined) => {
  const { scopes, keybindings } = buildScopeCapture();
  const store = buildStore();
  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(
        KeybindingContext.Provider,
        { value: keybindings },
        createElement(PlayerComponent, { keybindingPriority }),
      )),
    ),
  );
  return scopes;
};

afterEach(cleanup);

describe('PlayerComponent Escape priority (issue #9554)', () => {
  it('omits Escape at an elevated keybindingPriority so the enclosing dialog Escape wins', () => {
    const scopes = renderPlayerComponent(1.1);

    const playerScope = scopes.find((s) => Math.abs(s.priority - 1.1) < 1e-9);
    expect(playerScope, 'PlayerComponent scope at priority 1.1').toBeDefined();

    expect(
      playerScope!.bindings.Escape,
      'Escape must not be registered at priority 1.1, the surrounding dialog owns Escape',
    ).toBeUndefined();

    expect(
      typeof playerScope!.bindings.m,
      'calendar hotkey must remain reachable at the elevated priority',
    ).toBe('function');
  });

  it('still registers Escape at the default priority when no keybindingPriority is supplied', () => {
    const scopes = renderPlayerComponent(undefined);

    const playerScope = scopes.find((s) => Math.abs(s.priority) < 1e-9);
    expect(playerScope, 'PlayerComponent scope at priority 0').toBeDefined();
    expect(
      typeof playerScope!.bindings.Escape,
      'Escape must remain available at the default priority',
    ).toBe('function');
  });
});