import { projectBattlePosition } from '../../battle/arenaGeometry';
import { UNIT_RADIUS } from '../../battle/rules';
import type { ControllerDirection } from '../../components/controller/controllerTypes';
import type { BattleEncounter, BattlePosition, BattleUnit } from '../../types/battle';

export function nextBattleControllerUnit(
  units: readonly BattleUnit[],
  selected: number | undefined,
  direction: ControllerDirection,
  encounter: BattleEncounter,
) {
  const living = units.filter((unit) => unit.hp > 0);
  const current = living.find((unit) => unit.id === selected);
  if (!current) return living[0];
  const origin = projectBattlePosition(current.position, encounter);
  const axis = direction === 'left' || direction === 'right' ? 'x' : 'y';
  const cross = axis === 'x' ? 'y' : 'x';
  const sign = direction === 'left' || direction === 'up' ? -1 : 1;
  return living
    .filter((unit) => unit !== current)
    .map((unit) => {
      const point = projectBattlePosition(unit.position, encounter);
      const forward = (point[axis] - origin[axis]) * sign;
      return { unit, forward, score: forward + Math.abs(point[cross] - origin[cross]) * 2 };
    })
    .filter((candidate) => candidate.forward > 0)
    .sort((a, b) => a.score - b.score)[0]?.unit;
}

export function moveBattleControllerPlacement(
  position: BattlePosition,
  x: number,
  y: number,
  encounter: BattleEncounter,
): BattlePosition {
  const area = encounter.deploymentArea;
  return {
    x: Math.max(area.x + UNIT_RADIUS, Math.min(area.x + area.width - UNIT_RADIUS, position.x + x)),
    y: Math.max(area.y + UNIT_RADIUS, Math.min(area.y + area.depth - UNIT_RADIUS, position.y + y)),
  };
}
