import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMapTextureUploadQueue } from './mapTextureUploadQueue';

const frames = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
beforeEach(() => {
  frames.clear();
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    frames.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
});
afterEach(() => vi.unstubAllGlobals());
function frame() {
  const callbacks = [...frames.values()];
  frames.clear();
  for (const callback of callbacks) callback(0);
}

it('spreads a completed batch across frames and reprioritises after camera movement', async () => {
  const queue = createMapTextureUploadQueue();
  const submitted: string[] = [];
  let nearbyPriority = 1000;
  const finished = [
    queue.enqueue(
      () => nearbyPriority,
      () => submitted.push('nearby'),
    ),
    queue.enqueue(
      () => 4000,
      () => submitted.push('visible'),
    ),
    queue.enqueue(
      () => 3000,
      () => submitted.push('other'),
    ),
  ];
  expect(submitted).toEqual([]);
  frame();
  expect(submitted).toEqual(['visible']);
  nearbyPriority = 5000;
  frame();
  expect(submitted).toEqual(['visible', 'nearby']);
  frame();
  expect(submitted).toEqual(['visible', 'nearby', 'other']);
  await Promise.all(finished);
  expect(frames.size).toBe(0);
});

it('releases waiting loads without GPU calls when their renderer is destroyed', async () => {
  const queue = createMapTextureUploadQueue();
  const upload = vi.fn();
  const pending = queue.enqueue(() => 1, upload);
  queue.dispose();
  frame();
  await pending;
  await queue.enqueue(() => 1, upload);
  expect(upload).not.toHaveBeenCalled();
  expect(frames.size).toBe(0);
});

it('pauses queued and newly decoded cloud uploads while the map fades into combat', async () => {
  const queue = createMapTextureUploadQueue();
  const upload = vi.fn();
  const first = queue.enqueue(() => 1, upload);
  queue.setActive(false);
  const second = queue.enqueue(() => 2, upload);
  frame();
  expect(upload).not.toHaveBeenCalled();
  expect(frames.size).toBe(0);
  queue.setActive(true);
  frame();
  expect(upload).toHaveBeenCalledOnce();
  frame();
  await Promise.all([first, second]);
  expect(upload).toHaveBeenCalledTimes(2);
  queue.dispose();
});
