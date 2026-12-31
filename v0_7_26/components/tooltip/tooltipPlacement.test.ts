import { describe, expect, test } from 'vitest';
import {
  computeTooltipAvoidPlacement,
  computeTooltipColumnTop,
  computeTooltipColumnTops,
} from './tooltipPlacement';

const VIEWPORT_H = 1000;
const VIEWPORT_W = 1600;
const GAP = 4;

describe('computeTooltipColumnTop', () => {
  test('anchors the column at the anchor top', () => {
    const top = computeTooltipColumnTop({
      anchorTop: 200,
      contentH: 100,
      viewportH: VIEWPORT_H,
    });
    expect(top).toBe(200);
  });

  test('keeps the reported crafting tooltip above the hovered action at the bottom', () => {
    const top = computeTooltipColumnTop({
      anchorTop: 904,
      contentH: 220,
      viewportH: 1080,
    });
    expect(top + 220).toBe(904);
  });

  test('never returns a negative top', () => {
    const top = computeTooltipColumnTop({
      anchorTop: 0,
      contentH: 2000,
      viewportH: VIEWPORT_H,
    });
    expect(top).toBe(0);
  });
});

describe('computeTooltipColumnTops', () => {
  test('flips both columns together when the main tooltip is taller', () => {
    const top = computeTooltipColumnTops({
      anchorTop: 754,
      mouseY: 770,
      mainContentH: 467,
      auxContentH: 253,
      viewportH: 1080,
    });
    expect(top).toEqual({ mainTop: 287, auxTop: 501 });
  });

  test('flips both columns together when the auxiliary tooltip is taller', () => {
    const top = computeTooltipColumnTops({
      anchorTop: 754,
      mouseY: 770,
      mainContentH: 253,
      auxContentH: 467,
      viewportH: 1080,
    });
    expect(top).toEqual({ mainTop: 501, auxTop: 287 });
  });

  test('aligns the top edges below the pointer', () => {
    const tops = computeTooltipColumnTops({
      anchorTop: 200,
      mouseY: 215,
      mainContentH: 100,
      auxContentH: 500,
      viewportH: VIEWPORT_H,
    });
    expect(tops).toEqual({ mainTop: 200, auxTop: 200 });
  });

  test('uses the visible midpoint when the taller column overflows', () => {
    const tops = computeTooltipColumnTops({
      anchorTop: 550,
      mouseY: 560,
      mainContentH: 150,
      auxContentH: 1300,
      viewportH: VIEWPORT_H,
    });
    expect(tops).toEqual({ mainTop: 850, auxTop: 0 });
  });
});

describe('computeTooltipAvoidPlacement', () => {
  const base = {
    contentW: 300,
    contentH: 150,
    viewportW: VIEWPORT_W,
    viewportH: VIEWPORT_H,
    gap: GAP,
  };

  test('chooses below for an anchor near the top (largest free area)', () => {
    const place = computeTooltipAvoidPlacement({
      ...base,
      anchorTop: 40,
      anchorLeft: 700,
      anchorWidth: 200,
      anchorHeight: 30,
    });
    expect(place.side).toBe('below');
    // Sits just below the anchor, horizontally centred on it.
    expect(place.top).toBe(40 + 30 + GAP);
    expect(place.left).toBe(700 + 200 / 2 - base.contentW / 2);
  });

  test('chooses above for an anchor near the bottom', () => {
    const anchorTop = 900;
    const place = computeTooltipAvoidPlacement({
      ...base,
      anchorTop,
      anchorLeft: 700,
      anchorWidth: 200,
      anchorHeight: 30,
    });
    expect(place.side).toBe('above');
    expect(place.top).toBe(anchorTop - GAP - base.contentH);
    // The bottom edge must not cover the anchor.
    expect(place.top + base.contentH).toBeLessThanOrEqual(anchorTop);
  });

  test('chooses the horizontal side when vertical space is tight', () => {
    // Anchor spans almost the full height: above/below are thin slivers, so the
    // left/right regions (full viewport height) win on area.
    const place = computeTooltipAvoidPlacement({
      ...base,
      anchorTop: 60,
      anchorLeft: 1200,
      anchorWidth: 100,
      anchorHeight: 880,
    });
    // Right of the anchor: 1600 - 1300 = 300 wide; left: 1200 wide -> left wins.
    expect(place.side).toBe('left');
    expect(place.left).toBe(1200 - GAP - base.contentW);
  });

  test('places to the right when the left side cannot fit the content', () => {
    const place = computeTooltipAvoidPlacement({
      ...base,
      anchorTop: 60,
      anchorLeft: 100,
      anchorWidth: 100,
      anchorHeight: 880,
    });
    // Left only has 100px; content needs 300 + gap, so right is chosen.
    expect(place.side).toBe('right');
    expect(place.left).toBe(100 + 100 + GAP);
  });

  test('falls back to the largest side and clamps when nothing fits', () => {
    // Tiny viewport, centred anchor: no side can fit the oversized content, so
    // the largest-area side is used and the result stays inside the viewport.
    const place = computeTooltipAvoidPlacement({
      anchorTop: 480,
      anchorLeft: 480,
      anchorWidth: 40,
      anchorHeight: 40,
      contentW: 900,
      contentH: 900,
      viewportW: 1000,
      viewportH: 1000,
      gap: GAP,
    });
    expect(['above', 'below', 'left', 'right']).toContain(place.side);
    expect(place.top).toBeGreaterThanOrEqual(0);
    expect(place.left).toBeGreaterThanOrEqual(0);
    expect(place.top + 900).toBeLessThanOrEqual(1000);
    expect(place.left + 900).toBeLessThanOrEqual(1000);
  });
});
