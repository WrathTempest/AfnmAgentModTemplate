import { describe, expect, it } from 'vitest';
import { mineFocusTarget, type MineFocusRect } from './mineFocus';

const viewport = { width: 800, height: 600 };
const extractor: MineFocusRect = { left: 15, top: 15, right: 225, bottom: 210 };

describe('mine controller focus placement', () => {
  it('retains a clear node without gratuitous panning', () => {
    expect(mineFocusTarget({ x: 300, y: 150 }, 27.5, viewport, [extractor])).toBeUndefined();
    expect(mineFocusTarget({ x: 48, y: 300 }, 27.5, viewport, [])).toBeUndefined();
  });

  it('centres a node obscured by a corner HUD or outside the safe edges', () => {
    expect(mineFocusTarget({ x: 180, y: 120 }, 27.5, viewport, [extractor])).toEqual({
      x: 400,
      y: 300,
    });
    expect(mineFocusTarget({ x: 35, y: 300 }, 27.5, viewport, [])).toEqual({ x: 400, y: 300 });
    expect(mineFocusTarget({ x: 400, y: 580 }, 27.5, viewport, [])).toEqual({ x: 400, y: 300 });
  });

  it('accounts for a node whose centre is clear but whose edge overlaps a panel', () => {
    expect(mineFocusTarget({ x: 245, y: 120 }, 27.5, viewport, [extractor])).toEqual({
      x: 400,
      y: 300,
    });
    expect(mineFocusTarget({ x: 260, y: 120 }, 27.5, viewport, [extractor])).toBeUndefined();
  });

  it('uses measured panel edges when a small viewport has its centre covered', () => {
    const small = { width: 360, height: 280 };
    const panel = { left: 15, top: 15, right: 225, bottom: 220 };
    expect(mineFocusTarget({ x: 100, y: 100 }, 20, small, [panel])).toEqual({ x: 249, y: 140 });
    const wider = { ...panel, right: 250 };
    expect(mineFocusTarget({ x: 100, y: 100 }, 20, small, [wider])).toEqual({ x: 274, y: 140 });
  });

  it('finds a gap between multiple measured HUD panels', () => {
    const small = { width: 400, height: 300 };
    const panels = [
      { left: 0, top: 0, right: 230, bottom: 300 },
      { left: 330, top: 0, right: 400, bottom: 300 },
    ];
    expect(mineFocusTarget({ x: 150, y: 150 }, 20, small, panels)).toEqual({ x: 254, y: 150 });
  });

  it('handles fractional positions without continually rejecting its own target', () => {
    const panel = { left: 0.2, top: 0.4, right: 248.3, bottom: 270.6 };
    const small = { width: 400, height: 300 };
    const target = mineFocusTarget({ x: 100, y: 100 }, 27.51, small, [panel]);
    expect(target).toBeDefined();
    if (!target) throw new Error('Expected clear focus target');
    expect(mineFocusTarget(target, 27.51, small, [panel])).toBeUndefined();
  });

  it('ignores panels outside the map and allows clear diagonal corners', () => {
    expect(
      mineFocusTarget({ x: 300, y: 150 }, 20, viewport, [
        { left: -300, top: 0, right: -5, bottom: 600 },
      ]),
    ).toBeUndefined();
    expect(mineFocusTarget({ x: 248, y: 233 }, 27.5, viewport, [extractor])).toBeUndefined();
  });

  it('bounds edge safety for tiny viewports and does not oscillate when no gap exists', () => {
    expect(mineFocusTarget({ x: 5, y: 5 }, 20, { width: 70, height: 60 }, [])).toEqual({
      x: 35,
      y: 30,
    });
    expect(
      mineFocusTarget({ x: 10, y: 10 }, 20, { width: 100, height: 100 }, [
        { left: 0, top: 0, right: 100, bottom: 100 },
      ]),
    ).toBeUndefined();
    expect(mineFocusTarget({ x: 0, y: 0 }, 20, { width: 0, height: 100 }, [])).toBeUndefined();
  });
});
