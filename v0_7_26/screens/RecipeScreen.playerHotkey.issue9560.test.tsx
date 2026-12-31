// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { createElement } from 'react';

// jsdom doesn't implement the Gamepad API; the KeybindingProvider polls it
// on mount, so stub it before any component imports.
if (!navigator.getGamepads) {
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [],
  });
}

// Side-effect import registers GameDialog/PlayerComponent into the mod registry.
import '../mod/registerModComponents';
import KeybindingProvider from '../components/hooks/keybinding/KeybindingProvider';
import { PlayerEntitiesProvider } from '../components/contexts/playerEntities/PlayerEntitiesContext';
import { firstMountainName } from '../data/locations/locationNames';
import { rootReducer } from '../store';
import { RecipeScreen } from './RecipeScreen';

vi.mock('../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../components/game/RecipesComponent', () => ({
  RecipesComponent: () => createElement('div', { 'data-testid': 'recipes-stub' }),
}));

vi.mock('../components/game/BuffIcon', () => ({
  BuffIcon: () => null,
}));

vi.mock('../components/game/CalendarComponent', () => ({
  CalendarComponent: () => createElement('div', { 'data-testid': 'calendar-dialog' }),
}));

vi.mock('../components/game/HealthBar', () => ({
  HealthBar: () => null,
}));

vi.mock('../components/game/inventory/InventoryComponent', () => ({
  InventoryComponent: () => createElement('div', { 'data-testid': 'inventory-dialog' }),
}));

vi.mock('../components/game/JournalComponent', () => ({
  JournalComponent: () => createElement('div', { 'data-testid': 'journal-dialog' }),
}));

vi.mock('../components/game/QiBar', () => ({
  QiBar: () => null,
}));

vi.mock('../components/game/PlayerImageComponent', () => ({
  default: () => null,
}));

vi.mock('../components/game/SettingsComponent', () => ({
  SettingsComponent: () => createElement('div', { 'data-testid': 'settings-dialog' }),
}));

vi.mock('../components/game/StatisticsComponent', () => ({
  StatisticsComponent: () => createElement('div', { 'data-testid': 'stats-dialog' }),
}));

vi.mock('../components/game/techniques/TechniquesComponent', () => ({
  TechniquesComponent: () => createElement('div', { 'data-testid': 'techniques-dialog' }),
}));

vi.mock('../components/mui/GameBadge', () => ({
  GameBadge: () => null,
}));

vi.mock('../components/mui/PlayerButton', () => ({
  PlayerButton: () => createElement('button'),
}));

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
    preloadedState: {
      location: {
        current: firstMountainName,
        locations: {
          [firstMountainName]: {
            buildingState: {
              house: {
                kind: 'house',
                houseData: { rooms: [] },
              },
            },
          },
        },
      },
      house: { inHouse: false },
    } as never,
  });

const renderRecipe = () => {
  const store = buildStore();
  const result = render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        PlayerEntitiesProvider,
        null,
        createElement(KeybindingProvider, null, createElement(RecipeScreen)),
      ),
    ),
  );
  return result;
};

afterEach(() => {
  cleanup();
});

const pressKey = (code: string, key: string) => {
  fireEvent.keyDown(window, { code, key, bubbles: true });
  fireEvent.keyUp(window, { code, key, bubbles: true });
};

describe('RecipeScreen player hotkeys (issue #9560)', () => {
  it('opens the journal dialog when Q is pressed while the recipe screen is open', async () => {
    // Regression test for issue #9560. Without an elevated keybindingPriority
    // the recipe-screen dialog drops the player scope and Q is unreachable.
    const { queryByTestId } = renderRecipe();

    expect(queryByTestId('journal-dialog')).toBeNull();

    pressKey('KeyQ', 'q');

    await waitFor(() => {
      expect(queryByTestId('journal-dialog')).not.toBeNull();
    });
  });

  it('opens the inventory dialog when I is pressed while the recipe screen is open', async () => {
    const { queryByTestId } = renderRecipe();
    expect(queryByTestId('inventory-dialog')).toBeNull();

    pressKey('KeyI', 'i');

    await waitFor(() => {
      expect(queryByTestId('inventory-dialog')).not.toBeNull();
    });
  });

  it('opens the calendar dialog when M is pressed while the recipe screen is open', async () => {
    const { queryByTestId } = renderRecipe();
    expect(queryByTestId('calendar-dialog')).toBeNull();

    pressKey('KeyM', 'm');

    await waitFor(() => {
      expect(queryByTestId('calendar-dialog')).not.toBeNull();
    });
  });

  it('switches directly between player panels with their hotkeys', async () => {
    const { queryByTestId } = renderRecipe();

    pressKey('KeyI', 'i');
    await waitFor(() => {
      expect(queryByTestId('inventory-dialog')).not.toBeNull();
    });

    pressKey('KeyS', 's');
    await waitFor(() => {
      expect(queryByTestId('inventory-dialog')).toBeNull();
      expect(queryByTestId('techniques-dialog')).not.toBeNull();
    });

    pressKey('KeyC', 'c');
    await waitFor(() => {
      expect(queryByTestId('techniques-dialog')).toBeNull();
      expect(queryByTestId('stats-dialog')).not.toBeNull();
    });
  });
});
