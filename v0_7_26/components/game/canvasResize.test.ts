import { describe, it, expect } from 'vitest';
import { shouldResizeCanvas } from './canvasResize';

/**
 * Regression test for the rare "avatar texture fails to load" combat bug.
 *
 * AvatarCanvas's ResizeObserver assigns canvas.width/height, which clears the
 * canvas even when the value is unchanged. It then calls the renderer's
 * resize(), which early-returns when dimensions are unchanged and therefore does
 * NOT repaint. If the image had already painted (decode winning the race against
 * the observer's initial callback), that clear leaves the avatar permanently
 * blank.
 *
 * The fix: only reassign canvas dimensions (which clears + needs a repaint) when
 * the device-pixel size has actually changed.
 */
describe('shouldResizeCanvas', () => {
  it('does NOT resize when the observed size matches the current size (avoids clobbering the rendered frame)', () => {
    // Canvas already sized to 512x512; observer reports the same size.
    expect(shouldResizeCanvas(512, 512, 512, 512)).toBe(false);
  });

  it('resizes when the width changes', () => {
    expect(shouldResizeCanvas(512, 512, 640, 512)).toBe(true);
  });

  it('resizes when the height changes', () => {
    expect(shouldResizeCanvas(512, 512, 512, 480)).toBe(true);
  });

  it('does NOT resize for a zero-sized observation (layout not ready)', () => {
    expect(shouldResizeCanvas(512, 512, 0, 0)).toBe(false);
    expect(shouldResizeCanvas(0, 0, 0, 480)).toBe(false);
    expect(shouldResizeCanvas(0, 0, 640, 0)).toBe(false);
  });

  it('resizes on the first real layout when the canvas is still at its initial size', () => {
    // Canvas defaults are non-zero only after the effect sets them; before a real
    // layout the backing store can differ from the observed content box.
    expect(shouldResizeCanvas(4, 4, 512, 512)).toBe(true);
  });
});
