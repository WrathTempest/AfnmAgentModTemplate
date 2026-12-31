import { describe, expect, it } from 'vitest';
import type { MineCanvasNode } from './MineCanvasTypes';
import {
  centerMineViewport,
  createMineNodeHitIndex,
  fitMineViewport,
  mineBoundsContain,
  mineNodeInBounds,
  mineViewportBounds,
  mineViewportToWorld,
  mineWorldToViewport,
  nextMineNode,
  normalizeMineViewport,
  zoomMineViewport,
} from './mineViewport';

const node = (id: string, x: number, y: number, reached = false): MineCanvasNode => ({
  id,
  position: { x, y },
  size: 55,
  reached,
  unique: false,
  name: id,
  kind: 'ore',
  rarity: 'mundane',
  icon: '',
});

describe('mine canvas viewport geometry', () => {
  it('preserves saved zero translations and clamps unsafe zooms', () => {
    expect(normalizeMineViewport({ x: 0, y: 0, zoom: 0.8 })).toEqual({ x: 0, y: 0, zoom: 0.8 });
    expect(normalizeMineViewport({ x: NaN, y: Infinity, zoom: NaN })).toEqual({
      x: 0,
      y: 0,
      zoom: 1,
    });
    expect(normalizeMineViewport({ x: -500, y: 0, zoom: 0 }).zoom).toBe(0.1);
    expect(normalizeMineViewport({ x: 0, y: 0, zoom: 9 }).zoom).toBe(1.5);
  });
  it('round trips negative and distant world coordinates', () => {
    const viewport = { x: 120, y: -900, zoom: 0.25 };
    const point = { x: -12500, y: 81000 };
    expect(mineViewportToWorld(mineWorldToViewport(point, viewport), viewport)).toEqual(point);
  });
  it('anchors wheel and pinch zoom at the exact world point, including zoom limits', () => {
    const viewport = { x: -1000, y: -400, zoom: 0.45 },
      anchor = { x: 137, y: 311 };
    const original = mineViewportToWorld(anchor, viewport);
    for (const zoom of [0.01, 0.8, 8]) {
      const next = zoomMineViewport(viewport, zoom, anchor);
      expect(mineViewportToWorld(anchor, next).x).toBeCloseTo(original.x);
      expect(mineViewportToWorld(anchor, next).y).toBeCloseTo(original.y);
    }
  });
  it('centres and fits actual off-origin node bounds rather than empty origin', () => {
    const nodes = [node('a', -1800, 9000), node('b', -1300, 9500)];
    const viewport = fitMineViewport(nodes, 800, 600);
    const centre = mineWorldToViewport({ x: -1522.5, y: 9277.5 }, viewport);
    expect(centre.x).toBeCloseTo(400);
    expect(centre.y).toBeCloseTo(300);
    expect(mineNodeInBounds(nodes[0], mineViewportBounds(viewport, 800, 600))).toBe(true);
    expect(centerMineViewport({ x: 100, y: 200 }, 800, 600, 0.5)).toEqual({
      x: 350,
      y: 200,
      zoom: 0.5,
    });
  });
  it('matches the original fit-view padding and allows zooming to the original maximum', () => {
    expect(fitMineViewport([node('small', 0, 0)], 800, 600).zoom).toBe(1.5);
    const fitted = fitMineViewport([node('left', 0, 0), node('right', 945, 0)], 800, 600);
    expect(fitted.zoom).toBeCloseTo(800 / 1100);
    expect(mineWorldToViewport({ x: 500, y: 27.5 }, fitted)).toEqual({ x: 400, y: 300 });
  });
  it('keeps a screen-space overscan buffer until panning or zooming exits coverage', () => {
    const viewport = { x: 0, y: 0, zoom: 0.5 };
    const coverage = mineViewportBounds(viewport, 800, 600, 220);
    expect(
      mineBoundsContain(coverage, mineViewportBounds({ ...viewport, x: -200 }, 800, 600)),
    ).toBe(true);
    expect(
      mineBoundsContain(coverage, mineViewportBounds({ ...viewport, x: -230 }, 800, 600)),
    ).toBe(false);
    expect(
      mineBoundsContain(coverage, mineViewportBounds({ ...viewport, zoom: 0.1 }, 800, 600)),
    ).toBe(false);
    expect(
      mineNodeInBounds(node('partial', -30, -30), mineViewportBounds(viewport, 800, 600)),
    ).toBe(true);
  });
  it('navigates the full graph beyond the mounted viewport and excludes worked nodes', () => {
    const nodes = [
      node('here', 0, 0),
      node('worked', 75, 0, true),
      node('offscreen', 10000, 0),
      node('below', 0, 100),
    ];
    expect(nextMineNode(nodes, { x: 27.5, y: 27.5 }, 'right', 'here')?.id).toBe('offscreen');
    expect(nextMineNode(nodes, { x: 27.5, y: 27.5 }, 'down', 'here')?.id).toBe('below');
    expect(nextMineNode(nodes, { x: 27.5, y: 27.5 }, 'left', 'here')).toBeUndefined();
  });
  it('hits the nearest actual chamber at far zoom, including negative cells and large vaults', () => {
    const nodes = [
      node('negative', -620, -300),
      node('neighbour', -545, -300),
      { ...node('vault', 9000, 9000), size: 300 },
    ];
    const index = createMineNodeHitIndex(nodes);
    expect(index.hit({ x: -592, y: -273 }, 80)?.id).toBe('negative');
    expect(index.hit({ x: -510, y: -273 }, 80)?.id).toBe('neighbour');
    expect(index.hit({ x: 9280, y: 9150 }, 8)?.id).toBe('vault');
    expect(index.hit({ x: 0, y: 0 }, 80)).toBeUndefined();
  });
  it('queries overlay bounds without duplicates and preserves input order at cell boundaries', () => {
    const nodes = [
      node('first', 250, 250),
      { ...node('large', -200, -200), size: 700 },
      node('outside', 4000, 4000),
      { ...node('signal', 10, 10), signal: true },
    ];
    const index = createMineNodeHitIndex(nodes);
    const bounds = { left: -50, top: -50, right: 310, bottom: 310 };
    expect(index.within(bounds)).toEqual(
      nodes.filter((entry) => !entry.signal && mineNodeInBounds(entry, bounds)),
    );
    expect(index.get('first')).toBe(nodes[0]);
    expect(index.get('signal')).toBeUndefined();
  });
});
