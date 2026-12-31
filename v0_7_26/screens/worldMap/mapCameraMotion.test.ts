// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createMapCameraMotion } from './mapCameraMotion';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

function fixture(alreadyPaused = false) {
  const root = document.createElement('div');
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('react-flow__edges');
  const pause = vi.fn();
  const resume = vi.fn();
  Object.defineProperties(svg, {
    animationsPaused: { value: () => alreadyPaused },
    pauseAnimations: { value: pause },
    unpauseAnimations: { value: resume },
  });
  root.append(svg);
  document.body.append(root);
  const getRoot = vi.fn(() => root);
  const motion = createMapCameraMotion(getRoot);
  motion.update({ x: 0, y: 0, zoom: 1 });
  return { root, svg, pause, resume, motion, getRoot };
}

it('pauses decoration once throughout continuous input and resumes after the camera settles', () => {
  const { root, pause, resume, motion, getRoot } = fixture();
  for (let step = 1; step <= 20; step++) {
    motion.update({ x: step * 10, y: 0, zoom: 1 });
    vi.advanceTimersByTime(40);
    expect(root.dataset.mapCameraMoving).toBe('true');
  }
  expect(pause).toHaveBeenCalledOnce();
  expect(getRoot).toHaveBeenCalledOnce();
  expect(resume).not.toHaveBeenCalled();
  vi.advanceTimersByTime(150);
  expect(root.hasAttribute('data-map-camera-moving')).toBe(false);
  expect(resume).toHaveBeenCalledOnce();
  motion.dispose();
  expect(resume).toHaveBeenCalledOnce();
});

it('also handles zoom-only input without pausing on initial or unchanged viewport updates', () => {
  const { root, motion, pause } = fixture();
  motion.update({ x: 0, y: 0, zoom: 1 });
  expect(pause).not.toHaveBeenCalled();
  motion.update({ x: 0, y: 0, zoom: 1.1 });
  expect(pause).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(100);
  motion.update({ x: 0, y: 0, zoom: 1.1 });
  vi.advanceTimersByTime(50);
  expect(root.hasAttribute('data-map-camera-moving')).toBe(false);
  motion.dispose();
});

it('pauses newly mounted route layers during a held pan and stops observing on close', async () => {
  const { root, motion } = fixture();
  motion.update({ x: 10, y: 0, zoom: 1 });
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.classList.add('react-flow__edges');
  const pause = vi.fn();
  const resume = vi.fn();
  Object.defineProperties(svg, {
    animationsPaused: { value: () => false },
    pauseAnimations: { value: pause },
    unpauseAnimations: { value: resume },
  });
  root.replaceChildren(svg);
  await Promise.resolve();
  expect(pause).toHaveBeenCalledOnce();
  motion.dispose();
  expect(resume).toHaveBeenCalledOnce();
  root.append(document.createElement('div'));
  await Promise.resolve();
  expect(pause).toHaveBeenCalledOnce();
});

it('preserves externally paused SVG timelines and restores an existing root attribute', () => {
  const { root, motion, pause, resume } = fixture(true);
  root.setAttribute('data-map-camera-moving', 'external');
  motion.update({ x: 10, y: 0, zoom: 1 });
  expect(root.dataset.mapCameraMoving).toBe('true');
  motion.dispose();
  expect(root.dataset.mapCameraMoving).toBe('external');
  expect(pause).not.toHaveBeenCalled();
  expect(resume).not.toHaveBeenCalled();
  expect(vi.getTimerCount()).toBe(0);
});

it('retries a late root and cleans up immediately when the map closes during movement', () => {
  let root: HTMLElement | null = null;
  const motion = createMapCameraMotion(() => root);
  motion.update({ x: 0, y: 0, zoom: 1 });
  motion.update({ x: 10, y: 0, zoom: 1 });
  expect(vi.getTimerCount()).toBe(0);
  root = document.createElement('div');
  document.body.append(root);
  motion.update({ x: 20, y: 0, zoom: 1 });
  expect(root.dataset.mapCameraMoving).toBe('true');
  root.remove();
  motion.dispose();
  expect(root.hasAttribute('data-map-camera-moving')).toBe(false);
  expect(vi.getTimerCount()).toBe(0);
});
