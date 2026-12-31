import { PillarShardItem } from '../../types';
import { Beam } from '../../types/pillarGrid';

// Minimal shape of a held shard that the rotation logic needs. Mirrors the
// private LiftedShard interface in ShardGrid.tsx so the helper can be tested
// in isolation (the component closure is not available from a .test.ts run).
export interface LiftedShardLike {
  shard: PillarShardItem;
  ox: number;
  oy: number;
  rotation: number;
  variantIndex?: number;
}

type ShardInputSide = 'bottom' | 'left' | 'top' | 'right';
type BeamDirection = 'up' | 'down' | 'left' | 'right';
const shardInputSides: ShardInputSide[] = ['bottom', 'left', 'top', 'right'];

const inputDirectionByRotation: Record<number, Record<ShardInputSide, BeamDirection>> = {
  0: { bottom: 'down', left: 'left', top: 'up', right: 'right' },
  1: { bottom: 'left', left: 'up', top: 'right', right: 'down' },
  2: { bottom: 'up', left: 'right', top: 'down', right: 'left' },
  3: { bottom: 'right', left: 'down', top: 'left', right: 'up' },
};

// With no remaining tiles, use the pillar's center as the single re-entry
// point. Treating every cell as adjacent to an empty grid makes tile placement
// cover the entire virtual board.
export const isCellAdjacentToGrid = (
  grid: ReadonlySet<string>,
  gridX: number,
  gridY: number,
): boolean => {
  if (grid.size === 0) return gridX === 0 && gridY === 0;

  return (
    grid.has(`${gridX - 1}-${gridY}`) ||
    grid.has(`${gridX + 1}-${gridY}`) ||
    grid.has(`${gridX}-${gridY - 1}`) ||
    grid.has(`${gridX}-${gridY + 1}`)
  );
};

// Rotate (x, y) around the origin by `steps` quarter-turns clockwise. Steps
// are taken modulo 4; negative or larger values are folded down silently.
export const rotatePoint90 = (x: number, y: number, steps: number): { x: number; y: number } => {
  let rx = x;
  let ry = y;
  const n = ((steps % 4) + 4) % 4;
  for (let i = 0; i < n; i++) {
    const tmp = rx;
    rx = -ry;
    ry = tmp;
  }
  return { x: rx, y: ry };
};

// Rotate the whole lifted block 90 degrees clockwise around the anchor shard.
// The anchor stays put while every other shard's offset from the anchor turns
// with it, so multi-shard groups rotate as a rigid unit. Held rotation
// accumulates unbounded here (matching the existing in-component behaviour);
// callers normalise it on placement.
//
// Returns the input array unchanged when nothing is lifted. The caller is
// responsible for the React state update.
export const rotateLiftedShardsBlock = <T extends LiftedShardLike>(
  liftedShards: T[],
  anchorIndex: number,
): T[] => {
  if (liftedShards.length === 0) return liftedShards;
  const anchor = liftedShards[anchorIndex];
  return liftedShards.map((entry) => {
    const rotated = rotatePoint90(entry.ox - anchor.ox, entry.oy - anchor.oy, 1);
    return {
      ...entry,
      ox: anchor.ox + rotated.x,
      oy: anchor.oy + rotated.y,
      rotation: entry.rotation + 1,
    };
  });
};

// Decide whether a keydown event should trigger the "rotate held shard" action
// in the pillar (soul pillar) grid. Returns true only when the event is the
// 'R' key (case-insensitive), at least one shard is held, and the focus is not
// inside an editable input/textarea/contentEditable element.
//
// Mirrors the gating already applied by FormationGrid's own 'R' handler so the
// two grids behave identically (formations rotate on R; the soul pillar used
// to only rotate on right-click, see issue #8251).
export const tryHandleShardGridRotateKey = (
  e: KeyboardEvent,
  liftedCount: number,
): boolean => {
  if (e.key.toLowerCase() !== 'r') return false;
  if (liftedCount === 0) return false;
  const target = e.target as HTMLElement | null;
  if (
    target?.tagName === 'INPUT' ||
    target?.tagName === 'TEXTAREA' ||
    target?.contentEditable === 'true'
  ) {
    return false;
  }
  return true;
};

// Helper function to get all beams passing through a specific position
export const getBeamsAtPosition = (
  gridX: number,
  gridY: number,
  beams: Beam[],
): { direction: 'up' | 'down' | 'left' | 'right'; power: number }[] => {
  const beamsAtPosition: { direction: 'up' | 'down' | 'left' | 'right'; power: number }[] = [];

  for (const beam of beams) {
    if (beam.power <= 0) continue;

    // traceBeam extends the end of a beam one cell past a wall so the
    // rendered beam is always at least two cells long (visible strength
    // label). That extension cell sits one step beyond the last cell the
    // beam physically reached, so it must not be treated as part of the
    // beam's path for game logic (auto-rotation, activation). Pull the
    // extension back to the wall cell when computing the on-beam range.
    // Beams that hit a node already stop at the node and need no shift.
    let rangeEndX = beam.end.x;
    let rangeEndY = beam.end.y;
    if (!beam.isConnected) {
      const stepX = Math.sign(beam.end.x - beam.start.x);
      const stepY = Math.sign(beam.end.y - beam.start.y);
      rangeEndX -= stepX;
      rangeEndY -= stepY;
    }

    const isOnBeam =
      (beam.start.x === rangeEndX &&
        beam.start.x === gridX &&
        Math.min(beam.start.y, rangeEndY) <= gridY &&
        gridY <= Math.max(beam.start.y, rangeEndY)) ||
      (beam.start.y === rangeEndY &&
        beam.start.y === gridY &&
        Math.min(beam.start.x, rangeEndX) <= gridX &&
        gridX <= Math.max(beam.start.x, rangeEndX));

    if (isOnBeam) {
      const xDir = Math.sign(beam.end.x - beam.start.x);
      const yDir = Math.sign(beam.end.y - beam.start.y);

      if (Math.abs(xDir) + Math.abs(yDir) !== 1) continue;

      let direction: 'up' | 'down' | 'left' | 'right';
      if (yDir < 0) direction = 'down';
      else if (yDir > 0) direction = 'up';
      else if (xDir < 0) direction = 'right';
      else direction = 'left';

      beamsAtPosition.push({ direction, power: beam.power });
    }
  }

  return beamsAtPosition;
};

// Helper function to get the actual input directions for a shard at a given rotation
export const getRotatedInputDirections = (
  shard: PillarShardItem,
  rotation: number,
): Set<BeamDirection> => {
  const directions = new Set<BeamDirection>();
  const normalizedRotation = ((rotation % 4) + 4) % 4;

  if (!shard.inputs) return directions;

  const map = inputDirectionByRotation[normalizedRotation];
  for (const side of shardInputSides) {
    if (shard.inputs[side]) directions.add(map[side]);
  }

  return directions;
};

// Helper function to count how many inputs of a shard at a given rotation match incoming beams
export const countMatchingInputs = (
  shard: PillarShardItem,
  rotation: number,
  beamsAtPosition: { direction: 'up' | 'down' | 'left' | 'right'; power: number }[],
): number => {
  const inputDirections = getRotatedInputDirections(shard, rotation);
  const beamDirections = new Set(beamsAtPosition.map((b) => b.direction));

  let matches = 0;
  for (const inputDir of inputDirections) {
    if (beamDirections.has(inputDir)) {
      matches++;
    }
  }

  return matches;
};

// Find the best rotation for a shard at a given position. Score orientations using
// the same summed-power and per-input thresholds used by the beam-grid simulator,
// then keep the current orientation when candidates are equally useful.
export const findBestRotation = (
  shard: PillarShardItem,
  currentRotation: number,
  gridX: number,
  gridY: number,
  beams: Beam[],
): number => {
  if (!shard.inputs) return currentRotation;

  const beamsAtPosition = getBeamsAtPosition(gridX, gridY, beams);
  if (beamsAtPosition.length === 0) return currentRotation;

  const inputSides = shardInputSides.filter(
    (side) => (shard.inputs?.[side] ?? 0) > 0,
  );
  if (inputSides.length === 0) return currentRotation;

  const powerByDirection = new Map<BeamDirection, number>();
  for (const beam of beamsAtPosition) {
    powerByDirection.set(
      beam.direction,
      (powerByDirection.get(beam.direction) ?? 0) + beam.power,
    );
  }

  const requiredAnyInputPower = Math.max(
    ...inputSides.map((side) => shard.inputs?.[side] ?? 0),
  );
  const scoreRotation = (rotation: number) => {
    const directionMap = inputDirectionByRotation[rotation];
    let matchedInputCount = 0;
    let satisfiedInputCount = 0;
    let receivedPower = 0;
    for (const side of inputSides) {
      const power = powerByDirection.get(directionMap[side]) ?? 0;
      const threshold = shard.inputs?.[side] ?? 0;
      if (power > 0) matchedInputCount++;
      if (power >= threshold) satisfiedInputCount++;
      receivedPower += power;
    }

    const activates = shard.anyInputSuffices
      ? receivedPower >= requiredAnyInputPower
      : satisfiedInputCount === inputSides.length;
    return { activates, satisfiedInputCount, matchedInputCount, receivedPower };
  };

  const normalizedCurrentRotation = ((currentRotation % 4) + 4) % 4;
  let bestRotation = normalizedCurrentRotation;
  let bestScore = scoreRotation(normalizedCurrentRotation);

  for (let rotation = 0; rotation < 4; rotation++) {
    const score = scoreRotation(rotation);
    const isBetter =
      Number(score.activates) > Number(bestScore.activates) ||
      (score.activates === bestScore.activates &&
        (score.satisfiedInputCount > bestScore.satisfiedInputCount ||
          (score.satisfiedInputCount === bestScore.satisfiedInputCount &&
            (score.matchedInputCount > bestScore.matchedInputCount ||
              (score.matchedInputCount === bestScore.matchedInputCount &&
                score.receivedPower > bestScore.receivedPower)))));
    if (isBetter) {
      bestRotation = rotation;
      bestScore = score;
    }
  }

  return bestScore.matchedInputCount > 0 ? bestRotation : currentRotation;
};
