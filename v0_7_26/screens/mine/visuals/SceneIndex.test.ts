import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createSceneIndex } from './SceneIndex';
import type { MineCanvasEdge, MineCanvasNode, MineCanvasVault } from '../MineCanvasTypes';

beforeEach(() =>
  vi.stubGlobal(
    'Path2D',
    class {
      moveTo() {}
      lineTo() {}
      quadraticCurveTo() {}
    },
  ),
);
afterEach(() => vi.unstubAllGlobals());

const node: MineCanvasNode = {
  id: 'ore',
  name: 'Iron',
  kind: 'ore',
  rarity: 'mundane',
  icon: 'iron.webp',
  position: { x: 100, y: 100 },
  size: 55,
  reached: false,
  unique: false,
};
const edge: MineCanvasEdge = { id: 'path', source: 'ore', target: 'next', reached: false };
const vault: MineCanvasVault = { key: 'vault', x: 0, y: 0, image: 'vault.webp' };
const bounds = { left: 0, top: 0, right: 800, bottom: 600 };

describe('mine scene invalidation', () => {
  it('retains the spatial index and route paths when equivalent game props are recreated', () => {
    const index = createSceneIndex();
    index.update([node, { ...node, id: 'next', position: { x: 300, y: 300 } }], [edge], [vault]);
    const selection = index.select(bounds);
    expect(
      index.update(
        index.nodes().map((n) => ({ ...n, position: { ...n.position } })),
        [{ ...edge }],
        [{ ...vault }],
      ),
    ).toBe(false);
    expect(index.revision()).toBe(1);
    expect(index.select(bounds)).toBe(selection);
    index.dispose();
  });

  it.each<Partial<MineCanvasNode>>([
    { id: 'different' },
    { name: 'Unrefined Qi Pool' },
    { icon: 'gold.webp' },
    { kind: 'vein' },
    { rarity: 'empowered' },
    { size: 90 },
    { reached: true },
    { unique: true },
    { extracting: true },
    { signal: true },
    { prompt: true },
    { position: { x: 200, y: 100 } },
    { position: { x: 100, y: -300 } },
  ])('invalidates for changes that affect node pixels: %j', (change) => {
    const index = createSceneIndex();
    index.update([node], [], []);
    expect(index.update([{ ...node, ...change }], [], [])).toBe(true);
    expect(index.revision()).toBe(2);
    index.dispose();
  });

  it('invalidates explored routes and vault artwork independently of chamber state', () => {
    const index = createSceneIndex();
    index.update([node], [edge], [vault]);
    expect(index.update([node], [{ ...edge, reached: true }], [vault])).toBe(true);
    expect(
      index.update([node], [{ ...edge, reached: true }], [{ ...vault, image: 'changed.webp' }]),
    ).toBe(true);
    index.dispose();
  });

  it('keeps geometry revisions separate from selection keys, including disposal and reuse', () => {
    const index = createSceneIndex();
    index.update([node], [], []);
    const first = index.select(bounds).scene;
    const moved = index.select({ ...bounds, left: -2000 }).scene;
    expect(moved.key).not.toBe(first.key);
    expect(moved.revision).toBe(first.revision);
    index.dispose();
    const empty = index.select(bounds).scene;
    expect(empty.nodes).toEqual([]);
    expect(empty.revision).toBeGreaterThan(first.revision);
    index.update([node], [], []);
    expect(index.select(bounds).scene.revision).toBeGreaterThan(empty.revision);
    index.dispose();
  });
});

describe('authored mine routes', () => {
  it('uses waypoints, includes detours in culling bounds and invalidates edited geometry', () => {
    const index = createSceneIndex();
    const nodes = [node, { ...node, id: 'next', position: { x: 300, y: 300 } }];
    const routed = {
      ...edge,
      waypoints: [
        { x: 2000, y: 1800 },
        { x: 2200, y: 2000 },
      ],
    };
    index.update(nodes, [routed], []);
    const selection = index.select({ left: 1900, top: 1700, right: 2300, bottom: 2100 });
    expect(selection.scene.paths[0].points).toEqual([
      [127.5, 127.5],
      [2000, 1800],
      [2200, 2000],
      [327.5, 327.5],
    ]);
    expect(
      index.update(nodes, [{ ...routed, waypoints: routed.waypoints.map((p) => ({ ...p })) }], []),
    ).toBe(false);
    expect(index.update(nodes, [{ ...routed, waypoints: [{ x: 2100, y: 1800 }] }], [])).toBe(true);
  });
});

it('rounds authored bends identically for the route and its completion highlight', () => {
  const curve = vi.spyOn(Path2D.prototype, 'quadraticCurveTo');
  const index = createSceneIndex();
  index.update(
    [node, { ...node, id: 'next', position: { x: 300, y: 300 } }],
    [{ ...edge, reached: true, waypoints: [{ x: 327.5, y: 127.5 }] }],
    [],
  );
  index.select(bounds);
  expect(curve.mock.calls).toEqual([
    [327.5, 127.5, 327.5, 157.5],
    [327.5, 127.5, 327.5, 157.5],
  ]);
  curve.mockRestore();
});
