// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render } from '@testing-library/react';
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

import '../../mod/registerModComponents';
import KeybindingProvider from '../../components/hooks/keybinding/KeybindingProvider';
import { rootReducer } from '../../store';
import { initDelve, startRun } from '../../store/slices/soulShardDelveSlice';
import { SoulShardDelveScreen } from './SoulShardDelveScreen';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../../components/game/PlayerComponent', () => ({
  default: () => null,
}));

vi.mock('./DelveBackground', () => ({
  default: () => null,
}));

vi.mock('./SoulShardDelveGrid', () => ({
  SoulShardDelveGrid: () => createElement('div', { 'data-testid': 'delve-grid' }),
}));

vi.mock('./SoulShardDelveRun', () => ({
  SoulShardDelveRun: () => createElement('div', { 'data-testid': 'delve-run' }),
}));

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const seedDelve = (store: ReturnType<typeof buildStore>) => {
  store.dispatch(initDelve('test-shard'));
  store.dispatch(
    startRun({
      nodes: [
        {
          room: {
            id: 'mobCombat',
            displayName: 'Mob Combat',
            description: '',
            steps: [],
          },
          icon: '',
          count: 1,
          combatStrengthMult: 1,
        },
      ],
      progressQither: 0,
      difficultyMultiplier: 1,
      initialRewards: [],
    }),
  );
};

const renderScreen = (store: ReturnType<typeof buildStore>) =>
  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(KeybindingProvider, null, createElement(SoulShardDelveScreen)),
    ),
  );

const pressEscape = () => {
  fireEvent.keyDown(window, { code: 'Escape', key: 'Escape', bubbles: true });
  fireEvent.keyUp(window, { code: 'Escape', key: 'Escape', bubbles: true });
};

afterEach(() => {
  cleanup();
});

describe('SoulShardDelveScreen Escape key (issue #10535)', () => {
  it('closes the delve when Escape is pressed while viewing the grid mode', () => {
    const store = buildStore();
    store.dispatch(initDelve('test-shard'));

    expect(store.getState().soulShardDelve.delveKey).toBe('test-shard');
    expect(store.getState().soulShardDelve.currentRun).toBeUndefined();

    renderScreen(store);

    pressEscape();

    expect(store.getState().soulShardDelve.delveKey).toBeUndefined();
  });

  it('does not close the delve when Escape is pressed while a run is active', () => {
    const store = buildStore();
    seedDelve(store);

    expect(store.getState().soulShardDelve.delveKey).toBe('test-shard');
    expect(store.getState().soulShardDelve.currentRun).not.toBeUndefined();

    renderScreen(store);

    pressEscape();

    expect(store.getState().soulShardDelve.delveKey).toBe('test-shard');
    expect(store.getState().soulShardDelve.currentRun).not.toBeUndefined();
  });
});
