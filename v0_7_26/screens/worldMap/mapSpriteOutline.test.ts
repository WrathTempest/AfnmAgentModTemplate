import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMapSpriteOutlineZoom } from './mapSpriteOutline';

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe('map sprite outline zoom', () => {
  it('bounds the outline width throughout held zoom and refreshes exactly after settling', () => {
    let appliedZoom = 0.1;
    const apply = vi.fn((zoom: number) => {
      appliedZoom = zoom;
    });
    const outline = createMapSpriteOutlineZoom(appliedZoom, apply);
    for (let step = 1; step <= 1000; step++) {
      const zoom = 0.1 * Math.pow(15, step / 1000);
      outline.update(zoom);
      vi.advanceTimersByTime(16);
      const radius = Math.max(1, 1 / appliedZoom);
      const exactRadius = Math.max(1, 1 / zoom);
      expect(Math.abs(radius - exactRadius) * zoom).toBeLessThanOrEqual(0.1);
    }
    expect(apply.mock.calls.length).toBeLessThan(30);
    vi.advanceTimersByTime(150);
    expect(appliedZoom).toBeCloseTo(1.5);
    expect(vi.getTimerCount()).toBe(0);
    outline.dispose();
  });

  it('keeps small alternating changes stable and does not delay the final correction during panning', () => {
    const apply = vi.fn();
    const outline = createMapSpriteOutlineZoom(0.3, apply);
    for (let step = 0; step < 100; step++) {
      outline.update(step % 2 ? 0.301 : 0.299);
      vi.advanceTimersByTime(16);
    }
    expect(apply).not.toHaveBeenCalled();
    for (let step = 0; step < 10; step++) {
      outline.update(0.301);
      vi.advanceTimersByTime(16);
    }
    expect(apply).toHaveBeenCalledExactlyOnceWith(0.301);
    outline.dispose();
  });

  it('handles zooming out and abrupt scale jumps immediately', () => {
    const apply = vi.fn();
    const outline = createMapSpriteOutlineZoom(1.5, apply);
    outline.update(0.1);
    expect(apply).toHaveBeenLastCalledWith(0.1);
    outline.update(0.104);
    expect(apply).toHaveBeenCalledOnce();
    vi.advanceTimersByTime(150);
    expect(apply).toHaveBeenLastCalledWith(0.104);
    outline.dispose();
  });

  it('also skips repaints at full stick deflection with the maximum controller frame step', () => {
    const apply = vi.fn();
    const outline = createMapSpriteOutlineZoom(0.3, apply);
    let zoom = 0.3;
    let direction = 1;
    for (let frame = 0; frame < 240; frame++) {
      zoom = Math.max(0.1, Math.min(1.5, zoom * Math.exp(direction * 0.04 * 1.35)));
      outline.update(zoom);
      if (zoom === 0.1 || zoom === 1.5) direction *= -1;
      vi.advanceTimersByTime(40);
    }
    expect(apply.mock.calls.length).toBeLessThan(130);
    outline.dispose();
  });

  it('cancels pending corrections and ignores input after the map closes', () => {
    const apply = vi.fn();
    const outline = createMapSpriteOutlineZoom(0.3, apply);
    outline.update(0.301);
    outline.dispose();
    outline.update(1);
    vi.advanceTimersByTime(200);
    expect(apply).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});
