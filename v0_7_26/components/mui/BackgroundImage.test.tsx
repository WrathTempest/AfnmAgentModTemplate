// @vitest-environment jsdom
import React from 'react';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BackgroundImageVisual } from './BackgroundImage';
import { VfxContext } from '../contexts/vfx/vfxContext';

vi.mock('../effects/ScreenEffect', () => ({ default: () => null }));
let frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let time = 0;
function frame() {
  act(() => {
    time += 1000 / 60;
    const callbacks = [...frames.values()];
    frames.clear();
    callbacks.forEach((callback) => callback(time));
  });
}
beforeEach(() => {
  vi.useFakeTimers();
  frames = new Map();
  nextFrame = 0;
  time = 0;
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it('sleeps at rest, wakes for pointer movement, and sleeps again after settling', () => {
  const view = render(<BackgroundImageVisual image="first.webp" screenEffect={undefined} />);
  frame();
  expect(frames.size).toBe(0);
  const image = view.container.querySelector('img');
  const initial = image?.style.transform;
  fireEvent.mouseMove(window, { clientX: window.innerWidth, clientY: window.innerHeight });
  expect(frames.size).toBe(1);
  frame();
  expect(image?.style.transform).not.toBe(initial);
  for (let i = 0; i < 500 && frames.size; i++) frame();
  expect(frames.size).toBe(0);
  const settled = image?.style.transform;
  view.rerender(<BackgroundImageVisual image="second.webp" screenEffect={undefined} />);
  frame();
  expect(view.container.querySelector('#lastBg')?.getAttribute('style')).toContain(settled);
  expect(frames.size).toBe(0);
  fireEvent.mouseMove(window, { clientX: 0, clientY: 0 });
  expect(frames.size).toBe(1);
  view.unmount();
  expect(frames.size).toBe(0);
});

it('does not animate an absent background in accessibility mode and wakes when enabled', () => {
  const content = (accessibilityMode: boolean) => (
    <VfxContext.Provider
      value={{
        quality: 'high',
        setQuality: () => {},
        accessibilityMode,
        setAccessibilityMode: () => {},
      }}
    >
      <BackgroundImageVisual image="first.webp" screenEffect={undefined} />
    </VfxContext.Provider>
  );
  const view = render(content(true));
  fireEvent.mouseMove(window, { clientX: 0, clientY: 0 });
  expect(frames.size).toBe(0);
  view.rerender(content(false));
  frame();
  fireEvent.mouseMove(window, { clientX: 0, clientY: 0 });
  expect(frames.size).toBe(1);
  view.rerender(content(true));
  expect(frames.size).toBe(0);
});
