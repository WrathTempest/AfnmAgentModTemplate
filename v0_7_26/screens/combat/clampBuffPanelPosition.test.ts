import { describe, expect, it } from 'vitest';
import { clampBuffPanelPosition } from './clampBuffPanelPosition';

/**
 * Regression test for issue #8221:
 * "Buff window close button + move bar can exceed player interactable screen
 *  when more buffs are gained"
 *
 * The expanded buff panel is anchored at the viewport centre and translated by
 * its dragged offset, so it grows upwards as well as downwards. Park it against
 * the top of the screen, gain buffs, and the title bar (with the close X it
 * carries) is pushed above the top edge: the panel can no longer be closed, nor
 * grabbed to drag it back down. Clamping only while dragging cannot catch that,
 * because the panel changes size long after the drag ended.
 */

const VIEWPORT_W = 1280;
const VIEWPORT_H = 720;
const PANEL_W = 640;

/** Panel rect in viewport space, given the drag offset applied to its centre
 *  anchor (`position: fixed; top: 50%; left: 50%` plus a translate). */
const panelEdges = (
  position: { x: number; y: number },
  panelW: number,
  panelH: number,
  viewportW: number,
  viewportH: number,
) => ({
  left: viewportW / 2 + position.x - panelW / 2,
  right: viewportW / 2 + position.x + panelW / 2,
  top: viewportH / 2 + position.y - panelH / 2,
  bottom: viewportH / 2 + position.y + panelH / 2,
});

const isWithinViewport = (
  position: { x: number; y: number },
  panelW: number,
  panelH: number,
  viewportW: number,
  viewportH: number,
): boolean => {
  const edges = panelEdges(position, panelW, panelH, viewportW, viewportH);
  return edges.left >= 0 && edges.right <= viewportW && edges.top >= 0 && edges.bottom <= viewportH;
};

/** Drag the panel as far up as the player can push it. */
const dragToTopOfScreen = (panelH: number) =>
  clampBuffPanelPosition({ x: 0, y: -100000 }, PANEL_W, panelH, VIEWPORT_W, VIEWPORT_H);

describe('buff panel parked at the top of the screen, then buffs are gained', () => {
  // Six buffs, then enough buffs to double the panel's height.
  const SMALL_H = 240;
  const DOUBLED_H = SMALL_H * 2;

  it('sits flush against the top edge when dragged there', () => {
    const parked = dragToTopOfScreen(SMALL_H);
    expect(panelEdges(parked, PANEL_W, SMALL_H, VIEWPORT_W, VIEWPORT_H).top).toBe(0);
    expect(isWithinViewport(parked, PANEL_W, SMALL_H, VIEWPORT_W, VIEWPORT_H)).toBe(true);
  });

  it('pushes its title bar off the top edge when it doubles in size and the position is left alone', () => {
    // This is the bug. The drag-time clamp produced a position that was correct
    // for a 240px panel; nothing revisits it when the panel becomes 480px, and
    // half the growth goes upwards, so the title bar ends up 120px above the
    // top of the screen with no way to reach it.
    const parked = dragToTopOfScreen(SMALL_H);
    const edges = panelEdges(parked, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H);
    expect(edges.top).toBe(-(DOUBLED_H - SMALL_H) / 2);
    expect(edges.top).toBeLessThan(0);
    expect(isWithinViewport(parked, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H)).toBe(false);
  });

  it('stays fully on-screen when the new size is clamped, as the panel does on every resize', () => {
    // The fix: the panel re-clamps against its measured size whenever that size
    // changes, so growth pushes it back down instead of off the screen.
    const parked = dragToTopOfScreen(SMALL_H);
    const afterGrowth = clampBuffPanelPosition(
      parked,
      PANEL_W,
      DOUBLED_H,
      VIEWPORT_W,
      VIEWPORT_H,
    );
    expect(panelEdges(afterGrowth, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H).top).toBe(0);
    expect(isWithinViewport(afterGrowth, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H)).toBe(true);
  });

  it('keeps every step of a buff-by-buff growth on-screen', () => {
    // Buffs arrive one at a time, so the panel grows in steps. Every step must
    // leave the whole panel (title bar included) reachable.
    let position = dragToTopOfScreen(SMALL_H);
    for (let height = SMALL_H; height <= VIEWPORT_H * 0.7; height += 40) {
      position = clampBuffPanelPosition(position, PANEL_W, height, VIEWPORT_W, VIEWPORT_H);
      expect(
        isWithinViewport(position, PANEL_W, height, VIEWPORT_W, VIEWPORT_H),
        `panel of height ${height} left the viewport at ${JSON.stringify(position)}`,
      ).toBe(true);
    }
  });

  it('keeps a bottom-parked panel on-screen when it doubles in size', () => {
    // Growth is symmetric about the centre anchor, so the bottom edge strands
    // the same way the top one does.
    const parked = clampBuffPanelPosition(
      { x: 0, y: 100000 },
      PANEL_W,
      SMALL_H,
      VIEWPORT_W,
      VIEWPORT_H,
    );
    expect(panelEdges(parked, PANEL_W, SMALL_H, VIEWPORT_W, VIEWPORT_H).bottom).toBe(VIEWPORT_H);

    expect(isWithinViewport(parked, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H)).toBe(false);

    const afterGrowth = clampBuffPanelPosition(parked, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H);
    expect(panelEdges(afterGrowth, PANEL_W, DOUBLED_H, VIEWPORT_W, VIEWPORT_H).bottom).toBe(
      VIEWPORT_H,
    );
  });

  it('lets a short panel reach the top edge, rather than reserving room for growth', () => {
    // Reserving the worst case (70vh) up front would stop the panel at
    // y = -108 and make the top third of the screen unusable for a short panel.
    const parked = dragToTopOfScreen(SMALL_H);
    expect(parked.y).toBe(-(VIEWPORT_H - SMALL_H) / 2);
    expect(parked.y).toBeLessThan(-(VIEWPORT_H - VIEWPORT_H * 0.7) / 2);
  });
});

describe('buff panel position after the window changes size', () => {
  const PANEL_H = 400;

  it('brings a panel back on-screen after the window shrinks', () => {
    // Dragged to the right edge of a large window, then the window is resized
    // (or the game leaves fullscreen). The stored offset now sits past the edge.
    const parked = clampBuffPanelPosition({ x: 100000, y: 0 }, PANEL_W, PANEL_H, 2560, 1440);
    expect(isWithinViewport(parked, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H)).toBe(false);

    const afterResize = clampBuffPanelPosition(parked, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H);
    expect(isWithinViewport(afterResize, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H)).toBe(true);
    expect(panelEdges(afterResize, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H).right).toBe(
      VIEWPORT_W,
    );
  });

  it('pins a panel larger than the viewport to the centre instead of inverting its range', () => {
    const result = clampBuffPanelPosition(
      { x: 400, y: 400 },
      VIEWPORT_W * 2,
      VIEWPORT_H * 2,
      VIEWPORT_W,
      VIEWPORT_H,
    );
    expect(result).toEqual({ x: 0, y: 0 });
  });
});

describe('clampBuffPanelPosition', () => {
  const PANEL_H = 504;

  it('leaves a position that is already fully on-screen untouched', () => {
    expect(
      clampBuffPanelPosition({ x: 50, y: -25 }, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H),
    ).toEqual({ x: 50, y: -25 });
  });

  it('keeps the panel on-screen for every drag offset the handler can produce', () => {
    for (let x = -2000; x <= 2000; x += 53) {
      for (let y = -2000; y <= 2000; y += 71) {
        const result = clampBuffPanelPosition({ x, y }, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H);
        expect(
          isWithinViewport(result, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H),
          `position {x:${x}, y:${y}} produced panel edges outside the viewport: ${JSON.stringify(result)}`,
        ).toBe(true);
      }
    }
  });

  it('clamps to the corner when dragged past it', () => {
    const topLeft = clampBuffPanelPosition(
      { x: -9999, y: -9999 },
      PANEL_W,
      PANEL_H,
      VIEWPORT_W,
      VIEWPORT_H,
    );
    expect(panelEdges(topLeft, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H)).toMatchObject({
      left: 0,
      top: 0,
    });

    const bottomRight = clampBuffPanelPosition(
      { x: 9999, y: 9999 },
      PANEL_W,
      PANEL_H,
      VIEWPORT_W,
      VIEWPORT_H,
    );
    expect(panelEdges(bottomRight, PANEL_W, PANEL_H, VIEWPORT_W, VIEWPORT_H)).toMatchObject({
      right: VIEWPORT_W,
      bottom: VIEWPORT_H,
    });
  });
});
