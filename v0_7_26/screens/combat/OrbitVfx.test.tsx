// @vitest-environment jsdom
import { Profiler } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { OrbitVfx } from './OrbitVfx';
import { orbitPosition } from './orbitMotion';
import type { Buff } from '../../types/buff';

vi.mock('./vfx/vfxImages', () => ({
  loadVfxImage: vi.fn(async () => {
    const image = document.createElement('img');
    image.width = 200;
    image.height = 100;
    return image;
  }),
}));

const getContextDescriptor = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype,
  'getContext',
);

const contexts = new Map<HTMLCanvasElement, ReturnType<typeof mockContext>>();
function mockContext() {
  return {
    setTransform: vi.fn(),
    clearRect: vi.fn(),
    drawImage: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
    save: vi.fn(),
    restore: vi.fn(),
    translate: vi.fn(),
    scale: vi.fn(),
  };
}
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  contexts.clear();
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: function (this: HTMLCanvasElement) {
      let ctx = contexts.get(this);
      if (!ctx) {
        ctx = mockContext();
        contexts.set(this, ctx);
      }
      return ctx;
    },
  });
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  if (getContextDescriptor)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', getContextDescriptor);
  else Reflect.deleteProperty(HTMLCanvasElement.prototype, 'getContext');
});

it('keeps formation image proportions and mirroring on the correct depth layer', async () => {
  const buff: Buff = {
    name: 'formation',
    icon: '',
    canStack: true,
    stats: undefined,
    stacks: 1,
    combatImage: { position: 'formation', image: 'formation.png' },
  };
  const { container } = render(
    <OrbitVfx
      droplets={0}
      formationBuffs={[
        buff,
        {
          ...buff,
          name: 'mirror',
          combatImage: { position: 'formation', image: 'mirror.png', scale: -2 },
        },
      ]}
    />,
  );
  await act(async () => {
    await Promise.resolve();
    vi.advanceTimersToNextFrame();
  });
  const [back, front] = [...container.querySelectorAll('canvas')].map((canvas) =>
    contexts.get(canvas),
  );
  if (!back || !front) throw Error('Missing formation layers');
  expect(back.drawImage).toHaveBeenCalledWith(
    expect.any(HTMLImageElement),
    -37.5,
    -18.75,
    75,
    37.5,
  );
  expect(front.drawImage).toHaveBeenCalledWith(expect.any(HTMLImageElement), -75, -37.5, 150, 75);
  expect(back.scale).not.toHaveBeenCalled();
  expect(front.scale).toHaveBeenCalledWith(-1, -1);
});

it('paints all orbits in two layers with one frame loop and no DOM or React updates', async () => {
  const commits = vi.fn();
  const { container, unmount } = render(
    <Profiler id="orbits" onRender={commits}>
      <OrbitVfx droplets={12} />
    </Profiler>,
  );
  const canvases = container.querySelectorAll('canvas');
  expect(canvases).toHaveLength(2);
  expect(vi.getTimerCount()).toBe(1);
  await act(async () => vi.advanceTimersToNextFrame());
  const changed = vi.fn();
  const observer = new MutationObserver(changed);
  observer.observe(container, { subtree: true, attributes: true, childList: true });
  const back = contexts.get(canvases[0]);
  const front = contexts.get(canvases[1]);
  if (!back || !front) throw Error('Missing orbit contexts');
  back.drawImage.mockClear();
  front.drawImage.mockClear();
  for (let i = 0; i < 10; i++) await act(async () => vi.advanceTimersToNextFrame());
  expect(back.drawImage.mock.calls.length + front.drawImage.mock.calls.length).toBe(120);
  expect(commits).toHaveBeenCalledOnce();
  expect(changed).not.toHaveBeenCalled();
  observer.disconnect();
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('preserves existing orbit clocks when stack count changes and stops when no sprites remain', async () => {
  const { container, rerender } = render(<OrbitVfx droplets={2} />);
  await act(async () => vi.advanceTimersByTime(2000));
  rerender(<OrbitVfx droplets={3} />);
  const back = container.querySelector('canvas');
  if (!back) throw Error('Missing back layer');
  const ctx = contexts.get(back);
  if (!ctx) throw Error('Missing back context');
  ctx.drawImage.mockClear();
  await act(async () => vi.advanceTimersToNextFrame());
  const expected = orbitPosition(
    { key: 'droplet0', kind: 'droplet', index: 0, count: 3 },
    performance.now(),
  );
  expect(ctx.drawImage.mock.calls[0]?.slice(1)).toEqual([expected.x - 45, expected.y - 45, 90, 90]);
  expect(vi.getTimerCount()).toBe(1);
  rerender(<OrbitVfx droplets={0} />);
  expect(container.querySelectorAll('canvas')).toHaveLength(0);
  expect(vi.getTimerCount()).toBe(0);
});
