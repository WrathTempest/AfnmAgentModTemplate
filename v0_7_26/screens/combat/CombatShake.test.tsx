// @vitest-environment jsdom
import { Profiler } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { CombatShake } from './CombatShake';
import { SHAKE_PRESETS } from './useScreenShake';
const animateDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(Math, 'random').mockReturnValue(0.5);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (animateDescriptor) Object.defineProperty(HTMLElement.prototype, 'animate', animateDescriptor);
  else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

it('updates one animation effect without mutating the observed style attribute each frame', async () => {
  const frames = vi.fn();
  class Effect {
    setKeyframes = frames;
  }
  vi.stubGlobal('KeyframeEffect', Effect);
  const cancel = vi.fn();
  const animate = vi.fn(() => ({ effect: new Effect(), cancel }));
  Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
  const { container, unmount } = render(
    <CombatShake trigger config={SHAKE_PRESETS.heavy}>
      combat
    </CombatShake>,
  );
  const node = container.querySelector<HTMLDivElement>('div');
  if (!node) throw new Error('Missing shake wrapper');
  await act(async () => vi.advanceTimersToNextFrame());
  const changed = vi.fn();
  const observer = new MutationObserver(changed);
  observer.observe(node, { attributes: true, attributeFilter: ['style'] });
  for (let i = 0; i < 5; i++) await act(async () => vi.advanceTimersToNextFrame());
  expect(animate).toHaveBeenCalledOnce();
  expect(frames).toHaveBeenCalledTimes(5);
  expect(changed).not.toHaveBeenCalled();
  observer.disconnect();
  unmount();
  expect(cancel).toHaveBeenCalledOnce();
});

it('shakes without rerendering combat content and returns to its resting transform', () => {
  const parentRender = vi.fn();
  const contentRender = vi.fn();
  const shakeRender = vi.fn();
  function Content() {
    contentRender();
    return <span>combat</span>;
  }
  function Screen() {
    parentRender();
    return (
      <Profiler id="shake" onRender={shakeRender}>
        <CombatShake trigger config={SHAKE_PRESETS.heavy}>
          <Content />
        </CombatShake>
      </Profiler>
    );
  }
  const { container, unmount } = render(<Screen />);
  const commits = shakeRender.mock.calls.length;
  for (let i = 0; i < 5; i++) act(() => vi.advanceTimersToNextFrame());
  expect(shakeRender.mock.calls.length).toBeGreaterThan(commits);
  expect(container.querySelector<HTMLDivElement>('div')?.style.transform).not.toBe(
    'translate3d(0, 0, 0)',
  );
  expect(parentRender).toHaveBeenCalledOnce();
  expect(contentRender).toHaveBeenCalledOnce();
  act(() => vi.advanceTimersByTime(1500));
  expect(container.querySelector<HTMLDivElement>('div')?.style.transform).toMatch(
    /^translate3d\(0(?:px)?, 0(?:px)?, 0(?:px)?\)$/,
  );
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
