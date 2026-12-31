import { z } from 'zod';
import type {
  FormationPuzzleActiveState,
  FormationPuzzlePlacementState,
} from '../types/reduxState';
import type { FormationNode } from '../types/formation';
import { simulateBeamGrid } from '../util/beamGrid/simulateBeamGrid';
import { defineGameFlow } from './gameFlows';

export function formationFlow(config: {
  puzzle: FormationPuzzleActiveState;
  placements: FormationPuzzlePlacementState[];
  getNode: (id: string) => FormationNode | undefined;
  busy: boolean;
  commit: (placements: FormationPuzzlePlacementState[]) => void;
}) {
  const pool = [...config.puzzle.pool.nodes, ...config.puzzle.pool.glyphs];
  const locked = config.placements.filter((placement) => placement.locked);
  const mechanics = (id: string) => {
    const node = config.getNode(id);
    return (
      node && {
        symbol: node.gridSymbol,
        inputs: node.inputs,
        output: node.output,
        anyInputSuffices: node.anyInputSuffices,
        portal: node.portal,
      }
    );
  };
  return defineGameFlow(
    z
      .object({
        placements: z
          .array(
            z
              .object({
                nodeId: z.string().min(1),
                x: z.number().int(),
                y: z.number().int(),
                rotation: z.number().int().min(0).max(3),
              })
              .strict(),
          )
          .max(200),
      })
      .strict(),
    {
      name: 'formation_layout',
      description:
        'Set all player-placed nodes in a formation puzzle in one validated action. Locked nodes remain fixed. Coordinates use x right, y down, rotation in clockwise quarter-turns. Search options for cell or pool. Dry runs simulate the proposed layout and report goal progress without changing the board. Complete the puzzle separately after reviewing the result.',
      priority: 0,
      state: {
        puzzle: config.puzzle.displayName,
        goals: config.puzzle.winCondition,
        busy: config.busy,
      },
      options: [
        ...config.puzzle.cells.map((cell) => {
          const placement = config.placements.find(
            (entry) => entry.x === cell.x && entry.y === cell.y,
          );
          return {
            kind: 'cell',
            ...cell,
            placement,
            ...(placement ? mechanics(placement.nodeId) : {}),
          };
        }),
        ...pool.map((entry) => ({
          kind: 'pool',
          id: entry.nodeId,
          count: entry.count,
          ...mechanics(entry.nodeId),
        })),
      ],
      plan: ({ placements }) => {
        if (config.busy) throw new Error('Finish the current board interaction first.');
        const cells = new Set(config.puzzle.cells.map((cell) => `${cell.x},${cell.y}`));
        const usedCells = new Set(locked.map((placement) => `${placement.x},${placement.y}`));
        const counts = new Map<string, number>();
        for (const placement of placements) {
          const key = `${placement.x},${placement.y}`;
          if (!cells.has(key) || usedCells.has(key))
            throw new Error(`Invalid, duplicate or locked cell: ${key}`);
          usedCells.add(key);
          const count = (counts.get(placement.nodeId) ?? 0) + 1;
          const allowance = pool
            .filter((entry) => entry.nodeId === placement.nodeId)
            .reduce((sum, entry) => sum + entry.count, 0);
          if (count > allowance || !config.getNode(placement.nodeId))
            throw new Error(`Insufficient or unavailable node: ${placement.nodeId}`);
          counts.set(placement.nodeId, count);
        }
        const simulation = simulateBeamGrid(
          config.puzzle.cells.map((cell) => cell.id),
          [...locked, ...placements].flatMap((placement) => {
            const node = config.getNode(placement.nodeId);
            return node
              ? [{ node, pos: { x: placement.x, y: placement.y, rotation: placement.rotation } }]
              : [];
          }),
        );
        const active = new Set(simulation.activatedNodes.map((entry) => entry.position));
        const goals = config.puzzle.winCondition.map((goal) => ({
          ...goal,
          activated: [...locked, ...placements].filter(
            (placement) =>
              config.getNode(placement.nodeId)?.gridSymbol === goal.glyph &&
              active.has(`${placement.x}-${placement.y}`),
          ).length,
        }));
        return {
          summary: {
            placedNodes: placements.length,
            goals,
            solved: goals.length > 0 && goals.every((goal) => goal.activated >= goal.minActivated),
          },
          commit: () => config.commit(placements),
        };
      },
    },
  );
}
