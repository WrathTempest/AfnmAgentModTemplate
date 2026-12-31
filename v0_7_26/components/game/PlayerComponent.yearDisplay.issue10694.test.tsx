// @vitest-environment jsdom

import React, { createElement } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import '../../mod/registerModComponents';

import {
  KeybindingContext,
  KeybindingContextProps,
} from '../hooks/keybinding/KeybindingContext';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';
import { VfxContext } from '../contexts/vfx/vfxContext';
import { TooltipSystemContext } from '../tooltip/TooltipSystemContext';
import { TooltipDepthContext } from '../tooltip/TooltipDepthContext';
import PlayerComponent from './PlayerComponent';
import { PlayerEntitiesProvider } from '../contexts/playerEntities/PlayerEntitiesContext';

vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../hooks/useMobileLayout', () => ({ useMobileLayout: () => false }));
vi.mock('./BuffIcon', () => ({ BuffIcon: () => null }));
vi.mock('./CalendarComponent', () => ({ CalendarComponent: () => null }));
vi.mock('./HealthBar', () => ({ HealthBar: () => null }));
vi.mock('./InventoryComponent', () => ({ InventoryComponent: () => null }));
vi.mock('./JournalComponent', () => ({ JournalComponent: () => null }));
vi.mock('./QiBar', () => ({ QiBar: () => null }));
vi.mock('./PlayerImageComponent', () => ({ default: () => null }));
vi.mock('./SettingsComponent', () => ({ SettingsComponent: () => null }));
vi.mock('./StatisticsComponent', () => ({ StatisticsComponent: () => null }));
vi.mock('./techniques/TechniquesComponent', () => ({ TechniquesComponent: () => null }));
vi.mock('../mui/GameBadge', () => ({ GameBadge: () => null }));
vi.mock('../mui/PlayerButton', () => ({ PlayerButton: () => null }));
vi.mock('../tooltip/BuffTooltip', () => ({ BuffTooltip: () => null }));
vi.mock('../tooltip/CraftingBuffTooltip', () => ({ CraftingBuffTooltip: () => null }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));

const buildKeybindings = (): KeybindingContextProps => ({
  registerScope: () => 'scope',
  unregisterScope: () => {},
  printScopes: () => {},
});

const buildStore = (year: number) => {
  const state = structuredClone(rootReducer(undefined, { type: '@@INIT' }));
  state.calendar.year = year;
  state.calendar.month = 1;
  state.calendar.day = 1;
  return configureStore({
    reducer: rootReducer,
    preloadedState: state,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
};

const renderAtYear = (year: number): HTMLElement => {
  const store = buildStore(year);
  const container = document.createElement('div');
  document.body.appendChild(container);

  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(GameFlagsContext.Provider, {
        value: { get: () => ({ flags: {}, flagsJSON: '' }) },
        children: createElement(KeybindingContext.Provider, {
          value: buildKeybindings(),
          children: createElement(
            VfxContext.Provider,
            {
              value: {
                quality: 'high',
                setQuality: () => {},
                accessibilityMode: true,
                setAccessibilityMode: () => {},
              },
              children: createElement(TooltipSystemContext.Provider, {
                value: {
                  getSlotRefs: () => ({
                    main: { current: null },
                    aux: { current: null },
                  }),
                  isLocked: false,
                  activeTooltipIds: new Set<string>(),
                  onTooltipActive: () => {},
                  onTooltipInactive: () => {},
                },
                children: createElement(TooltipDepthContext.Provider, {
                  value: 0,
                  children: createElement(PlayerComponent, { keybindingPriority: 0 }),
                }),
              }),
            },
          ),
        }),
      })),
    ),
    { container },
  );

  return container;
};

afterEach(() => {
  cleanup();
  document.body.innerHTML = '';
});

describe('PlayerComponent year display (issue #10694)', () => {
  it('renders the full year in the bottom-left date display without compact abbreviation', () => {
    const rendered = renderAtYear(1067);
    const text = rendered.textContent ?? '';
    expect(text).toContain('Year 1067');
    expect(text).not.toContain('1.07K');
    expect(text).not.toContain('1.07k');
  });
});
