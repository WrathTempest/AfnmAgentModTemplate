// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMapPanRasterCache } from './mapPanRasterCache';

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

function fixture() {
  const viewport = document.createElement('div');
  viewport.style.willChange = 'opacity';
  document.body.append(viewport);
  const getElement = vi.fn(() => viewport);
  const cache = createMapPanRasterCache(getElement);
  cache.update({ x: 0, y: 0, zoom: 0.275 });
  return { viewport, getElement, cache };
}

describe('map pan raster cache', () => {
  it('keeps a single layer throughout held input, releases after settling, and restores prior styles', () => {
    const { viewport, getElement, cache } = fixture();
    for (let step = 1; step <= 15; step++) {
      cache.update({ x: step * 10, y: 0, zoom: 0.275 });
      vi.advanceTimersByTime(66);
      expect(viewport.style.willChange).toBe('transform');
    }
    expect(getElement).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(150);
    expect(viewport.style.willChange).toBe('opacity');
    cache.dispose();
  });

  it('immediately releases the old raster scale when zooming, then caches subsequent pans at the new zoom', () => {
    const { viewport, cache } = fixture();
    cache.update({ x: 10, y: 0, zoom: 0.275 });
    cache.update({ x: 20, y: 10, zoom: 1.5 });
    expect(viewport.style.willChange).toBe('opacity');
    cache.update({ x: 30, y: 10, zoom: 1.5 });
    expect(viewport.style.willChange).toBe('transform');
    cache.dispose();
    expect(viewport.style.willChange).toBe('opacity');
    expect(vi.getTimerCount()).toBe(0);
  });

  it('does not create a layer for repeated unchanged viewports or an abrupt zoom', () => {
    const { viewport, getElement, cache } = fixture();
    cache.update({ x: 0, y: 0, zoom: 0.275 });
    cache.update({ x: 0, y: 0, zoom: 1 });
    expect(viewport.style.willChange).toBe('opacity');
    expect(getElement).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });

  it('retains continuous zoom across the entire zoom range and sharpens after settling', () => {
    const { viewport, cache } = fixture();
    for (let step = 0; step < 1000; step++) {
      const phase = step < 500 ? step / 499 : 1 - (step - 500) / 499;
      const zoom = 0.1 * Math.pow(15, phase);
      // The first step is an abrupt fit-view, followed by continuous input.
      cache.update({ x: 0, y: 0, zoom });
      vi.advanceTimersByTime(16);
      if (step > 0) expect(viewport.style.willChange).toBe('transform');
    }
    vi.advanceTimersByTime(150);
    expect(viewport.style.willChange).toBe('opacity');
    expect(vi.getTimerCount()).toBe(0);
    cache.dispose();
  });

  it('retries a not-yet-mounted viewport and releases a detached layer on close', () => {
    let viewport: HTMLElement | null = null;
    const cache = createMapPanRasterCache(() => viewport);
    cache.update({ x: 0, y: 0, zoom: 1 });
    cache.update({ x: 10, y: 0, zoom: 1 });
    viewport = document.createElement('div');
    document.body.append(viewport);
    cache.update({ x: 20, y: 0, zoom: 1 });
    expect(viewport.style.willChange).toBe('transform');
    viewport.remove();
    cache.dispose();
    expect(viewport.style.willChange).toBe('');
    expect(vi.getTimerCount()).toBe(0);
  });
});
