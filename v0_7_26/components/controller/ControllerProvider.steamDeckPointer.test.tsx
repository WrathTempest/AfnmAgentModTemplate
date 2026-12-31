// @vitest-environment jsdom

import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ControllerProvider } from './ControllerProvider';

vi.mock('../game/ControlsComponent', () => ({ ControlsComponent: () => null }));
vi.mock('../audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('../../store/slices/tutorialSlice', () => ({ advanceTutorial: vi.fn() }));

let axes = [0, 0, 0, 0];
const originalGamepads = Object.getOwnPropertyDescriptor(navigator, 'getGamepads');

beforeEach(() => {
  vi.useFakeTimers();
  axes = [0, 0, 0, 0];
  vi.spyOn(document, 'hasFocus').mockReturnValue(true);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) =>
    window.setTimeout(() => callback(performance.now()), 16),
  );
  vi.stubGlobal('cancelAnimationFrame', (id: number) => window.clearTimeout(id));
  Object.defineProperty(navigator, 'getGamepads', {
    configurable: true,
    value: () => [
      {
        id: 'Steam Deck Controller',
        index: 0,
        connected: true,
        mapping: 'standard',
        axes,
        buttons: Array.from({ length: 17 }, () => ({ pressed: false })),
      },
    ],
  });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalGamepads) Object.defineProperty(navigator, 'getGamepads', originalGamepads);
  else Reflect.deleteProperty(navigator, 'getGamepads');
});

describe('Steam Deck pointer input', () => {
  it('keeps mouse mode after pointer movement until the held gamepad axis is released', async () => {
    render(
      <ControllerProvider>
        <button>Reward</button>
      </ControllerProvider>,
    );

    axes = [0.8, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(document.documentElement.dataset.controllerActive).toBe('true');

    fireEvent.pointerMove(window, { pointerType: 'mouse', clientX: 640, clientY: 360 });
    expect(document.documentElement.dataset.controllerActive).toBe('false');

    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(document.documentElement.dataset.controllerActive).toBe('false');

    axes = [0, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    axes = [0.8, 0, 0, 0];
    await act(async () => {
      await vi.advanceTimersByTimeAsync(40);
    });
    expect(document.documentElement.dataset.controllerActive).toBe('true');
  });
});
