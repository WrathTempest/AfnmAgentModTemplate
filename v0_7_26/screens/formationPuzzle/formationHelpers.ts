import type { FormationChannelingNodeId, FormationNode } from '../../types/formation';
import { getFormationNode } from '../../data/formations/formationNodes';
import type { Beam } from '../../types/pillarGrid';

type HorizontalMirrorPair = readonly [FormationChannelingNodeId, FormationChannelingNodeId];

const HORIZONTAL_MIRROR_PAIRS: HorizontalMirrorPair[] = [
  ['turnLeft', 'turnRight'],
  ['enhanceLeft', 'enhanceRight'],
  ['enhanceExcessLeft', 'enhanceExcessRight'],
  ['forkLeft', 'forkRight'],
  ['forkAsymmetricLeft', 'forkAsymmetricRight'],
  ['mergeCornerLeft', 'mergeCornerRight'],
];

const HORIZONTAL_MIRROR_IDS = new Map<string, string>();
for (const [leftId, rightId] of HORIZONTAL_MIRROR_PAIRS) {
  HORIZONTAL_MIRROR_IDS.set(leftId, rightId);
  HORIZONTAL_MIRROR_IDS.set(rightId, leftId);
}

/** Return the node id produced by reflecting a channeling node across its vertical axis. */
export const getHorizontalMirrorNodeId = (nodeId: string): string | undefined => {
  const node = getFormationNode(nodeId);
  if (!node?.inputs || !node.output) return undefined;
  return HORIZONTAL_MIRROR_IDS.get(nodeId);
};

/** Wrap the sorted pool into three columns without inserting gaps between groups. */
export const arrangeFormationNodeRows = <T extends { node: FormationNode }>(
  entries: T[],
): (T | undefined)[][] => {
  const rows: (T | undefined)[][] = [];
  for (let i = 0; i < entries.length; i += 3) {
    rows.push([entries[i], entries[i + 1], entries[i + 2]]);
  }
  return rows;
};

/** Reflect a node's facing across its vertical axis, including quarter-turn rotation. */
export const mirrorFormationNode = (
  node: FormationNode,
  rotation: number,
): { nodeId: string; rotation: number } | undefined => {
  const nodeId = getHorizontalMirrorNodeId(node.id);
  if (!nodeId) return undefined;
  return { nodeId, rotation: ((4 - rotation) % 4 + 4) % 4 };
};

type Direction = 'up' | 'down' | 'left' | 'right';

const getBeamsAtPosition = (
  gridX: number,
  gridY: number,
  beams: Beam[],
): { direction: Direction; power: number }[] => {
  const out: { direction: Direction; power: number }[] = [];
  for (const beam of beams) {
    if (beam.power <= 0) continue;
    const isOnBeam =
      (beam.start.x === beam.end.x &&
        beam.start.x === gridX &&
        Math.min(beam.start.y, beam.end.y) <= gridY &&
        gridY <= Math.max(beam.start.y, beam.end.y)) ||
      (beam.start.y === beam.end.y &&
        beam.start.y === gridY &&
        Math.min(beam.start.x, beam.end.x) <= gridX &&
        gridX <= Math.max(beam.start.x, beam.end.x));
    if (!isOnBeam) continue;
    const xDir = Math.sign(beam.end.x - beam.start.x);
    const yDir = Math.sign(beam.end.y - beam.start.y);
    if (Math.abs(xDir) + Math.abs(yDir) !== 1) continue;
    let direction: Direction;
    if (yDir < 0) direction = 'down';
    else if (yDir > 0) direction = 'up';
    else if (xDir < 0) direction = 'right';
    else direction = 'left';
    out.push({ direction, power: beam.power });
  }
  return out;
};

const getRotatedInputDirections = (
  node: FormationNode,
  rotation: number,
): Set<Direction> => {
  const directions = new Set<Direction>();
  const normalized = ((rotation % 4) + 4) % 4;
  if (!node.inputs) return directions;
  const rotationMap: Record<
    number,
    Record<'bottom' | 'left' | 'top' | 'right', Direction>
  > = {
    0: { bottom: 'down', left: 'left', top: 'up', right: 'right' },
    1: { bottom: 'left', left: 'up', top: 'right', right: 'down' },
    2: { bottom: 'up', left: 'right', top: 'down', right: 'left' },
    3: { bottom: 'right', left: 'down', top: 'left', right: 'up' },
  };
  const map = rotationMap[normalized];
  if (node.inputs.bottom) directions.add(map.bottom);
  if (node.inputs.left) directions.add(map.left);
  if (node.inputs.top) directions.add(map.top);
  if (node.inputs.right) directions.add(map.right);
  return directions;
};

const countMatchingInputs = (
  node: FormationNode,
  rotation: number,
  beamsAtPosition: { direction: Direction; power: number }[],
): number => {
  const inputs = getRotatedInputDirections(node, rotation);
  const beamDirs = new Set(beamsAtPosition.map((b) => b.direction));
  let count = 0;
  for (const d of inputs) if (beamDirs.has(d)) count++;
  return count;
};

// Pick the rotation that maximises how many of this node's input directions
// align with the incoming beams. Falls back to the current rotation if
// nothing matches.
export const findBestRotation = (
  node: FormationNode,
  currentRotation: number,
  gridX: number,
  gridY: number,
  beams: Beam[],
): number => {
  if (!node.inputs) return currentRotation;
  const beamsAtPosition = getBeamsAtPosition(gridX, gridY, beams);
  if (beamsAtPosition.length === 0) return currentRotation;
  const totalInputs =
    (node.inputs.bottom ? 1 : 0) +
    (node.inputs.left ? 1 : 0) +
    (node.inputs.top ? 1 : 0) +
    (node.inputs.right ? 1 : 0);
  let best = currentRotation;
  let bestCount = 0;
  for (let r = 0; r < 4; r++) {
    const c = countMatchingInputs(node, r, beamsAtPosition);
    if (c === totalInputs && c > 0) return r;
    if (c > bestCount) {
      bestCount = c;
      best = r;
    }
  }
  return bestCount > 0 ? best : currentRotation;
};
