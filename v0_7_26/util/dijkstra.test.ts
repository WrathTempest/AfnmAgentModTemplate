import { describe, it, expect } from 'vitest';
import { dijkstra } from './dijkstra';

type Point = { x: number; y: number };
const pointHash = (p: Point) => `${p.x},${p.y}`;

function gridNeighbours(
  walls: Set<string>,
  maxX: number,
  maxY: number,
): (p: Point) => { node: Point; distance: number }[] {
  return (p: Point) => {
    const dirs = [
      { x: 1, y: 0 },
      { x: -1, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: -1 },
    ];
    return dirs
      .map((d) => ({ x: p.x + d.x, y: p.y + d.y }))
      .filter((n) => n.x >= 0 && n.y >= 0 && n.x <= maxX && n.y <= maxY && !walls.has(pointHash(n)))
      .map((n) => ({ node: n, distance: 1 }));
  };
}

describe('dijkstra', () => {
  it('finds a direct path on a 1D line', () => {
    const start = { x: 0, y: 0 };
    const end = { x: 3, y: 0 };
    const result = dijkstra(start, end, pointHash, gridNeighbours(new Set(), 5, 0));

    expect(result.success).toBe(true);
    expect(result.cost).toBe(3);
    expect(result.path[0]).toEqual(start);
    expect(result.path[result.path.length - 1]).toEqual(end);
    expect(result.path.length).toBe(4);
  });

  it('returns success=false when no path exists', () => {
    const walls = new Set(['1,0']);
    const start = { x: 0, y: 0 };
    const end = { x: 2, y: 0 };
    const result = dijkstra(start, end, pointHash, gridNeighbours(walls, 2, 0));

    expect(result.success).toBe(false);
    expect(result.path).toEqual([]);
  });

  it('finds the shortest path around a wall', () => {
    const walls = new Set(['1,0']);
    const start = { x: 0, y: 0 };
    const end = { x: 2, y: 0 };
    const result = dijkstra(start, end, pointHash, gridNeighbours(walls, 2, 1));

    expect(result.success).toBe(true);
    expect(result.cost).toBe(4);
    expect(result.path[0]).toEqual(start);
    expect(result.path[result.path.length - 1]).toEqual(end);
  });

  it('returns path of length 1 when start equals end', () => {
    const point = { x: 0, y: 0 };
    const result = dijkstra(point, point, pointHash, gridNeighbours(new Set(), 5, 5));

    expect(result.success).toBe(true);
    expect(result.cost).toBe(0);
    expect(result.path).toEqual([point]);
  });

  it('chooses the cheapest path when multiple routes exist', () => {
    type Node = string;
    const graph: Record<string, { node: Node; distance: number }[]> = {
      A: [
        { node: 'B', distance: 1 },
        { node: 'C', distance: 5 },
      ],
      B: [{ node: 'D', distance: 1 }],
      C: [{ node: 'D', distance: 1 }],
      D: [],
    };

    const result = dijkstra<Node>(
      'A',
      'D',
      (n) => n,
      (n) => graph[n] ?? [],
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(2);
    expect(result.path).toEqual(['A', 'B', 'D']);
  });

  it('handles weighted edges and returns the optimal cost', () => {
    type Node = string;
    const graph: Record<string, { node: Node; distance: number }[]> = {
      A: [
        { node: 'B', distance: 3 },
        { node: 'C', distance: 1 },
      ],
      B: [{ node: 'D', distance: 1 }],
      C: [{ node: 'D', distance: 5 }],
      D: [],
    };

    const result = dijkstra<Node>(
      'A',
      'D',
      (n) => n,
      (n) => graph[n] ?? [],
    );

    // A→B→D = 4, A→C→D = 6, optimal is A→B→D
    expect(result.success).toBe(true);
    expect(result.cost).toBe(4);
    expect(result.path).toEqual(['A', 'B', 'D']);
  });

  it('returns cost=Infinity and empty path on unreachable node', () => {
    type Node = string;
    const graph: Record<string, { node: Node; distance: number }[]> = {
      A: [{ node: 'B', distance: 1 }],
      B: [],
      C: [], // disconnected
    };

    const result = dijkstra<Node>(
      'A',
      'C',
      (n) => n,
      (n) => graph[n] ?? [],
    );

    expect(result.success).toBe(false);
    expect(result.cost).toBe(Infinity);
    expect(result.path).toEqual([]);
  });

  it('path contains all intermediate nodes in order', () => {
    const start = { x: 0, y: 0 };
    const end = { x: 0, y: 3 };
    const result = dijkstra(start, end, pointHash, gridNeighbours(new Set(), 0, 3));

    expect(result.success).toBe(true);
    expect(result.path).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 0, y: 3 },
    ]);
  });
});
