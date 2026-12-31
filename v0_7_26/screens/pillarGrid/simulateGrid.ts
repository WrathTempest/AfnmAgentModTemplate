import { PillarShardItem, PositionAndRotation } from '../../types';
import { Beam } from '../../types/pillarGrid';
import { simulateBeamGrid } from '../../util/beamGrid/simulateBeamGrid';

export const simulateGrid = (
  grid: string[],
  gridShards: { shard: PillarShardItem; pos: PositionAndRotation; variantIndex?: number }[],
): {
  beams: Beam[];
  activatedShards: { shardId: string; variantIndex?: number; position: string; power?: number }[];
} => {
  const safeGrid = Array.isArray(grid) ? grid : [];
  const result = simulateBeamGrid(
    safeGrid,
    gridShards.map((e) => ({
      node: { ...e.shard, id: e.shard.name },
      pos: e.pos,
      variantIndex: e.variantIndex,
    })),
  );
  return {
    beams: result.beams,
    activatedShards: result.activatedNodes.map((a) => ({
      shardId: a.nodeName,
      variantIndex: a.variantIndex,
      position: a.position,
      power: a.power,
    })),
  };
};
