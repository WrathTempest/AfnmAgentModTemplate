import type { BattleEncounter } from '../types/battle';
import type { BattleVisualEvent } from '../types/battleSimulation';
import { projectBattlePosition } from './arenaGeometry';
import { clamp } from './rules';

export const BATTLE_DEATH_DURATION = 0.7;

/** Cosmetic displacement uses the impact's saved origin, never the attacker's later movement. */
export function battleDeathMotion(
  event: Pick<BattleVisualEvent, 'time' | 'from' | 'to'>,
  time: number,
  encounter: Pick<BattleEncounter, 'width' | 'depth'>,
) {
  const progress = clamp((time - event.time) / BATTLE_DEATH_DURATION, 0, 1);
  const target = projectBattlePosition(event.to, encounter);
  const source = projectBattlePosition(event.from, encounter);
  const dx = target.x - source.x;
  const dy = target.y - source.y;
  const distance = Math.hypot(dx, dy);
  const travel = 110 * (1 - (1 - progress) ** 2);
  const launched = distance > 0.001;
  return {
    x: launched ? (dx / distance) * travel : 0,
    y: launched ? (dy / distance) * travel : 0,
    lift: launched ? 48 * 4 * progress * (1 - progress) : 0,
    rotation: launched ? Math.sign(dx || dy) * 0.6 * progress : 0,
    opacity: 1 - progress,
  };
}
