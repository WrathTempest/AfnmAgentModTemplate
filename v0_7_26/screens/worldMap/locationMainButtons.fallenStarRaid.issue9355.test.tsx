// @vitest-environment jsdom
// Regression test for issue #9355: Raid Fallen Star button stayed enabled after a failed raid left the player injured at 1 HP.
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';

import { buildRaidFallenStarButton } from './locationMainButtons';
import { star5 } from '../../data/fallenStar/star5';
import { rootReducer } from '../../store';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../hooks/keybinding/useKeybinding', () => ({
  useKeybinding: () => {},
}));

vi.mock('../game/GameDialogDepthContext', () => ({
  GameDialogDepthContext: React.createContext(undefined),
}));

// jsdom ships no ResizeObserver. ResponsiveTypography uses one for layout; the
// raid button's disabled state doesn't depend on the measured size, so a no-op
// stub is enough to keep the effect from throwing during render.
class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  (globalThis as unknown as { ResizeObserver: typeof StubResizeObserver }).ResizeObserver =
    StubResizeObserver;
});

const renderRaidButton = (injured: boolean) => {
  const store = configureStore({
    reducer: rootReducer,
    middleware: (getDefault) =>
      getDefault({ serializableCheck: false, immutableCheck: false }),
  });

  render(
    <Provider store={store}>
      {buildRaidFallenStarButton({
        currentStarData: star5,
        injured,
        dispatch: store.dispatch,
        playSfx: () => {},
      })}
    </Provider>,
  );
};

afterEach(() => cleanup());

describe('buildRaidFallenStarButton (issue #9355)', () => {
  it('disables the Raid button when the player is injured', () => {
    renderRaidButton(true);
    const raidButton = screen.getByRole('button', { name: /Raid/i }) as HTMLButtonElement;
    expect(raidButton.disabled).toBe(true);
  });

  it('keeps the Raid button enabled when the player is not injured', () => {
    renderRaidButton(false);
    const raidButton = screen.getByRole('button', { name: /Raid/i }) as HTMLButtonElement;
    expect(raidButton.disabled).toBe(false);
  });
});
