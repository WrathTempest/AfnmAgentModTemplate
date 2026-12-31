import { getMineChamber, MineConfig } from '../types/mineConfig';
import { Point } from '../types/mine';
import { PerMineState } from '../types/reduxState';
import { Translatable } from '../types/translatable';

export const veinDetectionRange = 27;

export interface MineVeinSignal {
  key: string;
  name: Translatable;
  kind: 'vein' | 'goldwalker';
  position: Point;
  offset: Point;
  distance: number;
}

interface IndexedOrigin {
  position: Point;
  index: number;
}

const getSpatialBucketCoordinate = (coordinate: number): number =>
  Math.floor(coordinate / veinDetectionRange);

const getSpatialBucketKey = (x: number, y: number): string => `${x},${y}`;

/** Scan only generated chambers. Detection never reveals routes or marks a chamber reached. */
export const getMineVeinSignals = (
  mine: PerMineState,
  config: Pick<MineConfig, 'chambers' | 'vaults'>,
): MineVeinSignal[] => {
  const chambers = Object.values(mine.tiles).flatMap((tile) =>
    tile.chambers.map((point) => ({
      key: `${tile.x},${tile.y} ${point.x},${point.y}`,
      position: { x: tile.x * 9 + point.x, y: tile.y * 9 + point.y },
      chamber: point.chamber,
    })),
  );
  const reached = new Set(mine.reached);
  const origins = chambers.filter((entry) => reached.has(entry.key)).map((entry) => entry.position);
  if (origins.length === 0) return [];

  const originBuckets = new Map<string, IndexedOrigin[]>();
  origins.forEach((position, index) => {
    const bucketKey = getSpatialBucketKey(
      getSpatialBucketCoordinate(position.x),
      getSpatialBucketCoordinate(position.y),
    );
    const bucket = originBuckets.get(bucketKey);
    const origin = { position, index };
    if (bucket) {
      bucket.push(origin);
    } else {
      originBuckets.set(bucketKey, [origin]);
    }
  });

  const signals: MineVeinSignal[] = [];
  for (const entry of chambers) {
    if (reached.has(entry.key) || mine.extractors?.[entry.key]) continue;
    const definition = getMineChamber(config, entry.chamber);
    if (!definition || (definition.kind !== 'vein' && definition.bellSignal !== 'goldwalker'))
      continue;
    const kind = definition.kind === 'vein' ? 'vein' : definition.bellSignal;
    if (!kind) continue;
    let distanceSquared = Infinity;
    let originIndex = Infinity;
    let offset: Point = { x: 0, y: 0 };

    const bucketX = getSpatialBucketCoordinate(entry.position.x);
    const bucketY = getSpatialBucketCoordinate(entry.position.y);
    for (let xOffset = -1; xOffset <= 1; xOffset++) {
      for (let yOffset = -1; yOffset <= 1; yOffset++) {
        const bucket = originBuckets.get(getSpatialBucketKey(bucketX + xOffset, bucketY + yOffset));
        if (!bucket) continue;
        for (const origin of bucket) {
          const candidate = {
            x: entry.position.x - origin.position.x,
            y: entry.position.y - origin.position.y,
          };
          const candidateDistanceSquared = candidate.x ** 2 + candidate.y ** 2;
          if (
            candidateDistanceSquared < distanceSquared ||
            (candidateDistanceSquared === distanceSquared && origin.index < originIndex)
          ) {
            distanceSquared = candidateDistanceSquared;
            originIndex = origin.index;
            offset = candidate;
          }
        }
      }
    }
    if (distanceSquared > veinDetectionRange ** 2) continue;
    signals.push({
      key: entry.key,
      name: kind === 'vein' ? (definition.displayName ?? definition.name) : 'Goldwalker',
      kind,
      position: entry.position,
      offset,
      distance: Math.hypot(offset.x, offset.y),
    });
  }
  return signals.sort((a, b) => a.distance - b.distance || a.key.localeCompare(b.key));
};
