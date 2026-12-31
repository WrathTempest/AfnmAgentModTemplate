import { describe, expect, it } from 'vitest';
import { FormationPuzzlePlacement } from '../../../types/formation';
import { formationNodes, formationNodesByGridSymbol } from '../../formations/formationNodes';
import { parseFormationLayout } from '../../../util/parseFormationLayout';
import { simulateBeamGrid } from '../../../util/beamGrid/simulateBeamGrid';
import { puppetFactoryExpansionPuzzle } from './puppetFactoryExpansionQuest';

// Compact symmetric routing witness. Output glyphs are fixed in the puzzle;
// dots include the original console. Every placed node carries an active flow.
// Upper halves recombine 3 + 1 + 3 into the 7 needed by their Apex Sigils.
// Below, a Lotus Dispersal feeds two merging branches: one joins the main
// descending flow, while the other meets a return from the Prism Branch.
// That return raises the current to 7 at a Forged Confluence before it
// splits to the 4-power targets. Both halves also feed the shared 9-power output.
const intendedLayout = `
    H:<   .     B     .     .     M:v   .     .     B     .     G:>
    .     .     K     .     o5:<  B:v   o5:>  .     K     .     .
    .     G     C     H     .     .     .     G     C     H     .
    .     G:<   F     H:>   .     .     .     G:<   F     H:>   .
    D:v   .     G:<   .     F     A     F     .     H:>   .     D:v
    K:v   .     o4    .     X     O     X:>   .     o4    .     K:v
    @:v   G:>   E     o4:>  .     .     .     o4:<  W     H:<   U:v
    J:v   F:v   Z     O     G:>   .     H:<   O     Z     F:v   I:v
    @:v   J:>   E:>   H:>   L:v   M:v   R:v   G:<   W:<   I:<   U:v
    o7:v  .     o3:v  .     .     o9:v  .     .     o3:v  .     o7:v
`;

const puzzle = parseFormationLayout(puppetFactoryExpansionPuzzle.layout);
const intendedRouting = parseFormationLayout(intendedLayout).prePlaced.filter(
  (placement) => formationNodes[placement.nodeId].output,
);
const intendedPlacements = [...puzzle.prePlaced, ...intendedRouting];

const simulate = (placements: FormationPuzzlePlacement[]) =>
  simulateBeamGrid(
    puzzle.cells.map((cell) => cell.id),
    placements.map((placement) => ({ node: formationNodes[placement.nodeId], pos: placement })),
  );

const solvesPuzzle = (placements: FormationPuzzlePlacement[]) => {
  const { activatedNodes } = simulate(placements);
  return puppetFactoryExpansionPuzzle.winCondition.every(
    (goal) =>
      activatedNodes.filter((node) => node.nodeName === formationNodesByGridSymbol[goal.glyph].id)
        .length >= goal.minActivated,
  );
};

// Physical port strengths in clockwise order: up, right, down, left.
// Compare reflected topology rather than node IDs: East/West glyphs and
// rotated confluences can be mirror images while having different IDs.
const rotatePorts = (ports: number[], rotation: number): number[] => {
  const rotated = [0, 0, 0, 0];
  ports.forEach((strength, side) => {
    rotated[(side + rotation) % 4] = strength;
  });
  return rotated;
};

const physicalPorts = (placement: FormationPuzzlePlacement, kind: 'inputs' | 'output') => {
  const ports = formationNodes[placement.nodeId][kind];
  return rotatePorts(
    [ports?.top ?? 0, ports?.right ?? 0, ports?.bottom ?? 0, ports?.left ?? 0],
    placement.rotation,
  );
};

describe('manufactory expansion formation', () => {
  it('surrounds the original console with three tiles on every side and adds no sources', () => {
    const width = Math.max(...puzzle.cells.map((cell) => cell.x)) + 1;
    const height = Math.max(...puzzle.cells.map((cell) => cell.y)) + 1;
    // Anchor on the original sources. Additional fixed targets may occupy
    // formerly empty console cells without changing its five-by-four footprint.
    const sources = puzzle.prePlaced.filter((placement) => placement.nodeId.startsWith('source'));
    const left = Math.min(...sources.map((placement) => placement.x)) - 1;
    const right = width - (left + 5);
    const top = Math.min(...sources.map((placement) => placement.y)) - 3;
    const bottom = height - (top + 4);
    expect([left, right, top, bottom]).toEqual([3, 3, 3, 3]);
    expect(puzzle.prePlaced).toHaveLength(19);
    expect(
      puzzle.prePlaced.filter((placement) => placement.nodeId.startsWith('source')),
    ).toHaveLength(3);
    expect(
      puppetFactoryExpansionPuzzle.pool.nodes.some(
        (entry) => entry.nodeId.startsWith('source') || entry.nodeId === 'multiplyForward',
      ),
    ).toBe(false);
  });

  it('fills at least 70% of the compact board with active solution placements', () => {
    expect(puzzle.cells).toHaveLength(110);
    expect(intendedPlacements).toHaveLength(78);
    expect(intendedPlacements.length / puzzle.cells.length).toBeGreaterThanOrEqual(0.7);
    const { activatedNodes } = simulate(intendedPlacements);
    expect(new Set(activatedNodes.map((node) => node.position)).size).toBe(
      intendedPlacements.length,
    );
  });

  it('has a physically mirror-symmetric intended solution, including rotations and power ratios', () => {
    for (const placement of intendedPlacements) {
      const reflected = intendedPlacements.find(
        (other) => other.x === 10 - placement.x && other.y === placement.y,
      );
      if (!reflected) throw new Error(`Missing reflection of ${placement.x},${placement.y}`);
      for (const kind of ['inputs', 'output'] satisfies Array<'inputs' | 'output'>) {
        const ports = physicalPorts(placement, kind);
        expect(
          physicalPorts(reflected, kind),
          `${placement.nodeId} ${kind} at ${placement.x},${placement.y}`,
        ).toEqual([ports[0], ports[3], ports[2], ports[1]]);
      }
      expect(formationNodes[reflected.nodeId].output?.mode).toBe(
        formationNodes[placement.nodeId].output?.mode,
      );
    }
  });

  it('depends on all three original sources and on the shared upper and lower merges', () => {
    expect(solvesPuzzle(intendedPlacements)).toBe(true);
    const required = intendedPlacements.filter(
      (placement) =>
        placement.nodeId.startsWith('source') ||
        placement.nodeId === 'mergeThree' ||
        placement.nodeId === 'mergeOpposite',
    );
    expect(required).toHaveLength(7);
    for (const placement of required) {
      expect(
        solvesPuzzle(intendedPlacements.filter((other) => other !== placement)),
        `removing ${placement.nodeId} at ${placement.x},${placement.y}`,
      ).toBe(false);
    }
  });

  it('preserves the original console and fixes the reduced output targets in place', () => {
    const original = parseFormationLayout(`
      . o2 o5 o2 .
      . . . . .
      o3:< . . . o3:>
      . s2 s5 s2 .
    `);
    const expanded = parseFormationLayout(puppetFactoryExpansionPuzzle.layout);
    for (const placement of original.prePlaced) {
      expect(expanded.prePlaced).toContainEqual({
        ...placement,
        x: placement.x + 3,
        y: placement.y + 3,
      });
    }
    expect(
      puppetFactoryExpansionPuzzle.winCondition.reduce((sum, goal) => sum + goal.minActivated, 0),
    ).toBe(16);
    expect(puppetFactoryExpansionPuzzle.pool.glyphs).toEqual([]);
    const fixedGlyphs = puzzle.prePlaced.filter(
      (placement) => !formationNodes[placement.nodeId].output,
    );
    expect(fixedGlyphs).toHaveLength(16);
    expect(fixedGlyphs.every((placement) => placement.locked)).toBe(true);
    for (const glyph of parseFormationLayout(intendedLayout).prePlaced.filter(
      (placement) => !formationNodes[placement.nodeId].output,
    )) {
      expect(fixedGlyphs).toContainEqual(glyph);
    }
  });

  it('can power all 16 glyphs simultaneously using only the supplied pool', () => {
    const { cells, prePlaced } = parseFormationLayout(puppetFactoryExpansionPuzzle.layout);
    const solution = intendedRouting;

    const available = [
      ...puppetFactoryExpansionPuzzle.pool.nodes,
      ...puppetFactoryExpansionPuzzle.pool.glyphs,
    ];
    const used = new Map<string, number>();
    const occupied = new Set(prePlaced.map((p) => `${p.x}-${p.y}`));
    const grid = cells.map((cell) => cell.id);
    for (const placement of solution) {
      const position = `${placement.x}-${placement.y}`;
      expect(grid).toContain(position);
      expect(occupied.has(position), `overlap at ${position}`).toBe(false);
      occupied.add(position);
      used.set(placement.nodeId, (used.get(placement.nodeId) ?? 0) + 1);
    }
    for (const [nodeId, count] of used) {
      expect(count, nodeId).toBeLessThanOrEqual(
        available.find((entry) => entry.nodeId === nodeId)?.count ?? 0,
      );
    }
    const { activatedNodes } = simulateBeamGrid(
      grid,
      [...prePlaced, ...solution].map((placement) => ({
        node: formationNodes[placement.nodeId],
        pos: placement,
      })),
    );
    expect(new Set(activatedNodes.map((node) => node.position)).size).toBe(
      prePlaced.length + solution.length,
    );
    for (const goal of puppetFactoryExpansionPuzzle.winCondition) {
      expect(
        activatedNodes.filter((node) => node.nodeName === formationNodesByGridSymbol[goal.glyph].id)
          .length,
        goal.glyph,
      ).toBeGreaterThanOrEqual(goal.minActivated);
    }
  });
});
