import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getFormationNode } from '../formations/formationNodes';
import { parseFormationLayout } from '../../util/parseFormationLayout';
import { simulateBeamGrid } from '../../util/beamGrid/simulateBeamGrid';
import type { FormationPuzzlePlacement } from '../../types/formation';

const source = readFileSync(new URL('./replicatingAttunement.ts', import.meta.url), 'utf8');
const layout = source.match(/layout:\s*`([^`]+)`/)?.[1];
if (!layout) throw new Error('Missing attunement puzzle');
const puzzle = parseFormationLayout(layout);
const solution: FormationPuzzlePlacement[] = [
  { nodeId: 'turnRight', x: 2, y: 8, rotation: 0 },
  { nodeId: 'turnLeft', x: 10, y: 8, rotation: 0 },
  { nodeId: 'mergeOpposite', x: 6, y: 8, rotation: 0 },
  { nodeId: 'portalEntranceVermillion', x: 6, y: 6, rotation: 0 },
  { nodeId: 'portalExitVermillion', x: 0, y: 2, rotation: 1 },
  { nodeId: 'portalExitVermillion', x: 4, y: 2, rotation: 3 },
  { nodeId: 'addOne', x: 3, y: 2, rotation: 3 },
  { nodeId: 'portalExitVermillion', x: 10, y: 3, rotation: 0 },
  { nodeId: 'multiplyForward', x: 10, y: 2, rotation: 0 },
];
const run = (placements: FormationPuzzlePlacement[]) => simulateBeamGrid(
  puzzle.cells.map((cell) => cell.id),
  [...puzzle.prePlaced, ...placements].map((placement) => {
    const node = getFormationNode(placement.nodeId);
    if (!node) throw new Error(`Unknown node ${placement.nodeId}`);
    return { node, pos: { x: placement.x, y: placement.y, rotation: placement.rotation } };
  }),
).activatedNodes.map((node) => node.position);

describe('attunement integration puzzle', () => {
  it('has a solution within its node pool', () => {
    for (const placement of solution) {
      expect(puzzle.cells.some((cell) => cell.x === placement.x && cell.y === placement.y)).toBe(true);
      expect(puzzle.prePlaced.some((cell) => cell.x === placement.x && cell.y === placement.y)).toBe(false);
      const count = source.match(new RegExp(`nodeId: '${placement.nodeId}', count: (\\d+)`))?.[1];
      expect(solution.filter((node) => node.nodeId === placement.nodeId).length).toBeLessThanOrEqual(Number(count));
    }
    expect(run(solution)).toEqual(expect.arrayContaining(['2-2', '10-0']));
  });

  it('requires amplification after dividing the shared supply', () => {
    const activated = run(solution.filter((node) => node.nodeId !== 'multiplyForward' && node.nodeId !== 'addOne'));
    expect(activated).not.toContain('2-2');
    expect(activated).not.toContain('10-0');
  });
});
