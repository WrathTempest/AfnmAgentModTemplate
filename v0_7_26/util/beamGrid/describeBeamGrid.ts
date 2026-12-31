import type { Beam } from '../../types/pillarGrid';

// === Beam-geometry description helpers ====================================
//
// Beam-routing puzzles (formation grids, pillar grids) are fundamentally
// spatial: power flows along straight beams that nodes redirect by rotation. A
// node's name and rotation alone tell a screen reader nothing about WHERE its
// power goes or why a node is unlit. These helpers translate a node's faces
// (after rotation) and the simulated beams into plain compass directions so
// the routing can be reasoned about without sight. Shared by every grid that
// runs through simulateBeamGrid.

// Minimal structural shape both formation nodes and pillar shards satisfy.
export interface BeamFaceNode {
  inputs?: {
    left?: number;
    right?: number;
    bottom?: number;
    top?: number;
  };
  output?: {
    left: number;
    top: number;
    right: number;
    bottom: number;
  };
  anyInputSuffices?: boolean;
}

type Face = 'left' | 'right' | 'top' | 'bottom';

// Outward normal of each node-local face in grid space at rotation 0. Grid y
// increases downward, so `top` points north (negative y) and `bottom` south.
const FACE_BASE: Record<Face, { x: number; y: number }> = {
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
  top: { x: 0, y: -1 },
  bottom: { x: 0, y: 1 },
};

// Rotate a face vector into grid space. Mirrors rotateVector in
// simulateBeamGrid exactly: each quarter turn maps (x, y) to (negative y, x).
const rotateFace = (v: { x: number; y: number }, rotation: number): { x: number; y: number } => {
  let { x, y } = v;
  for (let i = 0; i < rotation; i++) {
    const temp = x;
    x = -y;
    y = temp;
  }
  return { x, y };
};

// Compass word for a grid-space unit vector (beams are axis aligned, so only
// one component is ever non-zero).
export const directionWord = (dx: number, dy: number): string => {
  if (dx > 0) return 'east';
  if (dx < 0) return 'west';
  if (dy < 0) return 'north';
  if (dy > 0) return 'south';
  return '';
};

const ORDERED_FACES: Face[] = ['top', 'right', 'bottom', 'left'];

// "emits north and east": the grid directions this node sends power, after its
// current rotation is applied.
export const describeOutputs = (node: BeamFaceNode, rotation: number): string => {
  if (!node.output) return '';
  const dirs = ORDERED_FACES.filter((s) => node.output![s] > 0).map((s) => {
    const r = rotateFace(FACE_BASE[s], rotation);
    return directionWord(r.x, r.y);
  });
  return dirs.length ? `emits ${dirs.join(' and ')}` : '';
};

// "needs 3 from the south": the grid directions power must arrive from, with
// each side's threshold. anyInputSuffices nodes light from any one side, so
// the requirements are joined with "or" rather than "and".
export const describeInputs = (node: BeamFaceNode, rotation: number): string => {
  if (!node.inputs) return '';
  const parts = ORDERED_FACES.filter((s) => (node.inputs![s] ?? 0) > 0).map((s) => {
    const r = rotateFace(FACE_BASE[s], rotation);
    return `${node.inputs![s]} from the ${directionWord(r.x, r.y)}`;
  });
  if (!parts.length) return '';
  return `needs ${parts.join(node.anyInputSuffices ? ' or ' : ' and ')}`;
};

// Where the cell at (x, y) sends beams and where it receives them from, drawn
// from the live simulation so the user can trace cause and effect. Outgoing
// beams report their landing (a named node, or the grid edge); incoming
// connected beams report the power and the direction it arrives from.
export const describeBeams = (
  x: number,
  y: number,
  beams: Beam[],
  nameAt: (cx: number, cy: number) => string | null,
): string => {
  const parts: string[] = [];
  for (const b of beams) {
    if (b.start.x === x && b.start.y === y) {
      const dir = directionWord(Math.sign(b.end.x - b.start.x), Math.sign(b.end.y - b.start.y));
      if (!dir) continue;
      if (b.isConnected) {
        const target = nameAt(b.end.x, b.end.y);
        parts.push(`sends ${b.power} power ${dir} into ${target ?? 'a node'}`);
      } else {
        parts.push(`a ${b.power} power beam goes ${dir} and dissipates against the edge`);
      }
    } else if (b.isConnected && b.end.x === x && b.end.y === y) {
      const from = directionWord(Math.sign(b.start.x - b.end.x), Math.sign(b.start.y - b.end.y));
      const src = nameAt(b.start.x, b.start.y);
      parts.push(`receives ${b.power} power from the ${from}${src ? `, from ${src}` : ''}`);
    }
  }
  return parts.join('. ');
};

// Total connected power currently arriving at the cell, summed across incoming
// beams. Used to report progress on placed-but-unlit nodes.
export const receivedPowerAt = (x: number, y: number, beams: Beam[]): number => {
  let total = 0;
  for (const b of beams) {
    if (b.isConnected && b.end.x === x && b.end.y === y) total += b.power;
  }
  return total;
};
