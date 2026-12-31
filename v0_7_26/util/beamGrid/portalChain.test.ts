import { describe, it, expect } from 'vitest';
import { simulateBeamGrid, BeamGridNode, BeamGridPlacement } from './simulateBeamGrid';

function makeGrid(w: number, h: number): string[] {
  const o: string[] = [];
  for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) o.push(`${x}-${y}`);
  return o;
}

const entrance = (id: string): BeamGridNode => ({
  id,
  portal: { type: 'entrance' },
  inputs: { top: 1, bottom: 1, left: 1, right: 1 },
  anyInputSuffices: true,
});

const target: BeamGridNode = { id: 'target', inputs: { bottom: 1 } };

// Red chain: source(redPower) into red entrance, red exit emits LEFT into blue entrance.
// Blue chain: source(base) into blue entrance (which also catches red's left beam),
// blue exit emits UP into target.
// Expected: red fires first, blue ends with base + red output, target lit by blue.
function run(redPower: number, blueBase: number) {
  const grid = makeGrid(3, 6);

  const redSource: BeamGridNode = {
    id: 'redSource',
    output: { mode: 'flat', left: 0, right: 0, top: 0, bottom: redPower },
  };
  const redExit: BeamGridNode = {
    id: 'redExit',
    portal: { type: 'exit' },
    output: { mode: 'multiply', left: 1, right: 0, top: 0, bottom: 0 },
  };
  const blueSource: BeamGridNode = {
    id: 'blueSource',
    output: { mode: 'flat', left: 0, right: 0, top: blueBase, bottom: 0 },
  };
  const blueExit: BeamGridNode = {
    id: 'blueExit',
    portal: { type: 'exit' },
    output: { mode: 'multiply', left: 0, right: 0, top: 1, bottom: 0 },
  };

  const placements: BeamGridPlacement[] = [
    { node: redSource, pos: { x: 2, y: 0, rotation: 0 } },
    { node: entrance('redEntrance'), pos: { x: 2, y: 1, rotation: 0 }, variantIndex: 0 },
    { node: redExit, pos: { x: 2, y: 2, rotation: 0 }, variantIndex: 0 },

    { node: blueSource, pos: { x: 0, y: 4, rotation: 0 } },
    { node: entrance('blueEntrance'), pos: { x: 0, y: 2, rotation: 0 }, variantIndex: 1 },
    { node: blueExit, pos: { x: 0, y: 1, rotation: 0 }, variantIndex: 1 },
    { node: target, pos: { x: 0, y: 0, rotation: 0 } },
  ];

  const result = simulateBeamGrid(grid, placements);
  const t = result.activatedNodes.find((a) => a.position === '0-0');
  return t?.power;
}

describe('portal ordering: a feeder portal fires before the portal it feeds', () => {
  it('scenario A: red(9) above blueBase(5), target reflects base plus red output', () => {
    // blue entrance total = 5 + 9 = 14, exit emission capped at 9
    expect(run(9, 5)).toBe(9);
  });

  it('scenario B: blueBase(9) ties red(9), red index0 wins tiebreak, still feeds blue', () => {
    expect(run(9, 9)).toBe(9);
  });

  it('scenario C: red(4) feeds blue but blueBase(5) is higher, blue must still wait for red', () => {
    // Correct dependency order: red first, blue = 5 + 4 = 9, target = 9.
    // Broken highest-first order: blue(5) first, red ignored, target = 5.
    expect(run(4, 5)).toBe(9);
  });
});

describe('portal ordering: dependency carried through a channeling node', () => {
  it('red exit redirected through a channeling node into blue still orders red first', () => {
    const grid = makeGrid(3, 6);

    // Red exit emits LEFT at row 2; a channeling node at (1,2) takes that beam
    // (right input) and redirects it DOWN into blue entrance at (1,4).
    const redSource: BeamGridNode = {
      id: 'redSource',
      output: { mode: 'flat', left: 0, right: 0, top: 0, bottom: 4 },
    };
    const redExit: BeamGridNode = {
      id: 'redExit',
      portal: { type: 'exit' },
      output: { mode: 'multiply', left: 1, right: 0, top: 0, bottom: 0 },
    };
    const router: BeamGridNode = {
      id: 'router',
      inputs: { right: 1 },
      output: { mode: 'flat', left: 0, right: 0, top: 0, bottom: 4 },
    };
    const blueSource: BeamGridNode = {
      id: 'blueSource',
      output: { mode: 'flat', left: 5, right: 0, top: 0, bottom: 0 },
    };
    const blueExit: BeamGridNode = {
      id: 'blueExit',
      portal: { type: 'exit' },
      output: { mode: 'multiply', left: 0, right: 0, top: 1, bottom: 0 },
    };

    const placements: BeamGridPlacement[] = [
      { node: redSource, pos: { x: 2, y: 0, rotation: 0 } },
      { node: entrance('redEntrance'), pos: { x: 2, y: 1, rotation: 0 }, variantIndex: 0 },
      { node: redExit, pos: { x: 2, y: 2, rotation: 0 }, variantIndex: 0 },
      { node: router, pos: { x: 1, y: 2, rotation: 0 } },
      { node: blueSource, pos: { x: 2, y: 4, rotation: 0 } },
      { node: entrance('blueEntrance'), pos: { x: 1, y: 4, rotation: 0 }, variantIndex: 1 },
      { node: blueExit, pos: { x: 1, y: 1, rotation: 0 }, variantIndex: 1 },
      { node: target, pos: { x: 1, y: 0, rotation: 0 } },
    ];

    const { activatedNodes } = simulateBeamGrid(grid, placements);
    // blue entrance = base 5 + red 4 (through the router) = 9, exit caps at 9.
    expect(activatedNodes.find((a) => a.position === '1-0')?.power).toBe(9);
  });
});
