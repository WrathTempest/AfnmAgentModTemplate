import { describe, it, expect } from 'vitest';
import { aStar } from './astar';

// Helpers for grid-based tests
type Point = { x: number; y: number };
const pointHash = (p: Point) => `${p.x},${p.y}`;
const manhattanHeuristic = (goal: Point) => (p: Point) =>
  Math.abs(p.x - goal.x) + Math.abs(p.y - goal.y);
const zeroHeuristic = (_: Point) => 0;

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

describe('aStar', () => {
  it('finds a direct path on a 1D line', () => {
    const start = { x: 0, y: 0 };
    const end = { x: 3, y: 0 };
    const result = aStar(
      start,
      end,
      pointHash,
      manhattanHeuristic(end),
      gridNeighbours(new Set(), 5, 0),
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(3);
    expect(result.path[0]).toEqual(start);
    expect(result.path[result.path.length - 1]).toEqual(end);
    expect(result.path.length).toBe(4); // start + 3 steps
  });

  it('returns success=false when no path exists', () => {
    // Wall fully separates start from end
    const walls = new Set(['1,0']);
    const start = { x: 0, y: 0 };
    const end = { x: 2, y: 0 };
    const result = aStar(
      start,
      end,
      pointHash,
      manhattanHeuristic(end),
      gridNeighbours(walls, 2, 0),
    );

    expect(result.success).toBe(false);
  });

  it('finds the shortest path around a wall', () => {
    // Grid 3×2, wall at (1,0), must go around via y=1
    const walls = new Set(['1,0']);
    const start = { x: 0, y: 0 };
    const end = { x: 2, y: 0 };
    const result = aStar(
      start,
      end,
      pointHash,
      manhattanHeuristic(end),
      gridNeighbours(walls, 2, 1),
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(4); // down, right, right, up
    expect(result.path[0]).toEqual(start);
    expect(result.path[result.path.length - 1]).toEqual(end);
  });

  it('returns path of length 1 when start equals end', () => {
    const point = { x: 0, y: 0 };
    const result = aStar(
      point,
      point,
      pointHash,
      manhattanHeuristic(point),
      gridNeighbours(new Set(), 5, 5),
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(0);
    expect(result.path).toEqual([point]);
  });

  it('handles weighted edges with unequal costs', () => {
    type Node = string;
    const graph: Record<string, { node: Node; distance: number }[]> = {
      A: [
        { node: 'B', distance: 10 },
        { node: 'C', distance: 2 },
      ],
      B: [{ node: 'D', distance: 2 }],
      C: [{ node: 'D', distance: 10 }],
      D: [],
    };

    const result = aStar<Node>(
      'A',
      'D',
      (n) => n,
      zeroHeuristic as unknown as (n: Node) => number,
      (n) => graph[n] ?? [],
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(12); // A→B→D = 12, A→C→D = 12, both equal
    expect(result.path.length).toBe(3);
    expect(result.path[0]).toBe('A');
    expect(result.path[2]).toBe('D');
  });

  it('returns the optimal (lowest cost) path when multiple routes exist', () => {
    // Issue #1889: max-heap bug caused suboptimal path selection
    // A→B cost 1, B→D cost 1 (total 2) vs A→C cost 5, C→D cost 1 (total 6)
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

    const result = aStar<Node>(
      'A',
      'D',
      (n) => n,
      zeroHeuristic as unknown as (n: Node) => number,
      (n) => graph[n] ?? [],
    );

    expect(result.success).toBe(true);
    expect(result.cost).toBe(2); // A→B→D, not A→C→D (cost 6)
    expect(result.path).toEqual(['A', 'B', 'D']);
  });

  it('path includes all intermediate nodes', () => {
    const start = { x: 0, y: 0 };
    const end = { x: 0, y: 3 };
    const result = aStar(
      start,
      end,
      pointHash,
      manhattanHeuristic(end),
      gridNeighbours(new Set(), 0, 3),
    );

    expect(result.success).toBe(true);
    expect(result.path).toEqual([
      { x: 0, y: 0 },
      { x: 0, y: 1 },
      { x: 0, y: 2 },
      { x: 0, y: 3 },
    ]);
  });
});
