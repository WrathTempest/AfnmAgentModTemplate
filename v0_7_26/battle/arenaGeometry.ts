import type { BattleEncounter, BattlePosition } from '../types/battle';
import { UNIT_RADIUS } from './rules';

// Playable rows follow the painted terrain's outward taper in the 1800 × 1000 arena.
const rear = { x: 260, y: 440, width: 1280 };
const front = { x: 120, y: 780, width: 1560 };
// Keep painted floor beside the fighting area for the two treasure lanes.
const TREASURE_LANE_WIDTH = 72;

export function projectBattlePosition(
  position: BattlePosition,
  encounter: Pick<BattleEncounter, 'width' | 'depth'>,
): BattlePosition {
  const depth = position.y / encounter.depth;
  const left = rear.x + (front.x - rear.x) * depth + TREASURE_LANE_WIDTH;
  const width = rear.width + (front.width - rear.width) * depth - TREASURE_LANE_WIDTH * 2;
  return {
    x: left + (width * position.x) / encounter.width,
    y: rear.y + (front.y - rear.y) * depth,
  };
}

export function unprojectBattlePosition(
  position: BattlePosition,
  encounter: Pick<BattleEncounter, 'width' | 'depth'>,
): BattlePosition {
  const depth = (position.y - rear.y) / (front.y - rear.y);
  const left = rear.x + (front.x - rear.x) * depth + TREASURE_LANE_WIDTH;
  const width = rear.width + (front.width - rear.width) * depth - TREASURE_LANE_WIDTH * 2;
  return {
    x: ((position.x - left) / width) * encounter.width,
    y: depth * encounter.depth,
  };
}

/** Replacement targets use the same ground circle as formation placement. */
export function isBattlePlacementHit(
  point: BattlePosition,
  unit: BattlePosition,
  encounter: Pick<BattleEncounter, 'width' | 'depth'>,
): boolean {
  const worldPoint = unprojectBattlePosition(point, encounter);
  return Math.hypot(worldPoint.x - unit.x, worldPoint.y - unit.y) <= UNIT_RADIUS;
}

/** Direction of the paving's depth lines at a world position, in projected pixels. */
export function battleFloorShear(
  position: BattlePosition,
  encounter: Pick<BattleEncounter, 'width' | 'depth'>,
): number {
  const from = projectBattlePosition(position, encounter);
  const to = projectBattlePosition({ x: position.x, y: position.y + 1 }, encounter);
  return (to.x - from.x) / (to.y - from.y);
}
