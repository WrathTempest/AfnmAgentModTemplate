import { describe, expect, it } from 'vitest';
import { getMapCursorTarget, moveMapCursorViewport } from './worldMapControllerMath';

const center = { x: 640, y: 350 };
const idle = { moveX: 0, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 };

describe('world map controller cursor', () => {
  it('preserves an idle fractional viewport exactly without rounding it through the cursor anchor', () => {
    const viewport = { x: 92.32, y: 70.13, zoom: 0.6 };
    expect(moveMapCursorViewport(viewport, idle, center)).toEqual(viewport);
  });
  it('moves continuously at a consistent screen speed without zoom-dependent jumps', () => {
    for (const zoom of [0.1, 0.7, 1.5]) {
      const viewport = { x: 0, y: 0, zoom };
      const next = moveMapCursorViewport(viewport, { ...idle, moveX: 1 }, center);
      expect(next.x).toBeCloseTo(-7.68);
      expect(next.y).toBe(0);
      expect(next.zoom).toBe(zoom);
    }
    expect(moveMapCursorViewport({ x: 0, y: 0, zoom: 1 }, { ...idle, moveX: 0.19 }, center).x).toBe(
      0,
    );
    const precise = moveMapCursorViewport(
      { x: 0, y: 0, zoom: 1 },
      { ...idle, moveX: 0.35 },
      center,
    );
    expect(precise.x).toBeLessThan(0);
    expect(precise.x).toBeGreaterThan(-2);
  });
  it('zooms around the cursor and caps both zoom and long-frame movement', () => {
    const before = { x: 100, y: 70, zoom: 0.6 };
    const next = moveMapCursorViewport(before, { ...idle, scrollY: -1 }, center);
    expect(next.zoom).toBeGreaterThan(before.zoom);
    expect((center.x - next.x) / next.zoom).toBeCloseTo((center.x - before.x) / before.zoom);
    expect((center.y - next.y) / next.zoom).toBeCloseTo((center.y - before.y) / before.zoom);
    expect(
      moveMapCursorViewport({ ...before, zoom: 1.5 }, { ...idle, scrollY: -1 }, center).zoom,
    ).toBe(1.5);
    expect(
      moveMapCursorViewport(before, { ...idle, moveX: 1, elapsed: 1000 }, center).x,
    ).toBeCloseTo(80.8);
  });
  it('selects only the location circle underneath the cursor, including at different zoom levels', () => {
    const locations = [{ name: 'Here', position: { x: 100, y: 100 }, size: 'tiny' as const }];
    expect(getMapCursorTarget(locations, { x: 0, y: 0, zoom: 1 }, { x: 135, y: 135 })).toBe('Here');
    expect(
      getMapCursorTarget(locations, { x: 0, y: 0, zoom: 1 }, { x: 171, y: 135 }),
    ).toBeUndefined();
    expect(getMapCursorTarget(locations, { x: 10, y: 20, zoom: 0.5 }, { x: 77.5, y: 87.5 })).toBe(
      'Here',
    );
    expect(
      getMapCursorTarget(locations, { x: 0, y: 0, zoom: 1 }, { x: 100, y: 100 }),
    ).toBeUndefined();
  });
});
