import type { BattleEncounter, BattleUnit } from '../types/battle';
import type { BattleSnapshot } from '../types/battleSimulation';
import { projectBattlePosition } from './arenaGeometry';

/** Persistent cross-side threads show which enemy is bearing a friendly unit's damage. */
export function drawBattleFateLinks(
  ctx: CanvasRenderingContext2D,
  snapshot: BattleSnapshot,
  units: readonly BattleUnit[],
  encounter: BattleEncounter,
  time: number,
  wallTime: number,
): void {
  const positions = new Map(units.map((unit) => [unit.id, unit]));
  for (const actor of snapshot.actors) {
    const ally = positions.get(actor.id);
    if (!ally || ally.hp <= 0) continue;
    for (const link of actor.modifiers) {
      if (link.kind !== 'intercept' || link.context.art.school !== 'fate' || link.expires <= time)
        continue;
      const remaining = link.budgetKey ? snapshot.interceptBudgets?.[link.budgetKey] : link.budget;
      if (remaining !== undefined && remaining <= 0) continue;
      const enemy = positions.get(link.interceptor);
      if (!enemy || enemy.hp <= 0 || enemy.side === ally.side) continue;
      const start = projectBattlePosition(ally.position, encounter);
      const end = projectBattlePosition(enemy.position, encounter);
      const sway = Math.sin(wallTime * 0.0018 + link.id) * 7;
      const bend = Math.min(45, Math.abs(end.x - start.x) * 0.1) + sway;
      ctx.save();
      ctx.globalAlpha = 0.65;
      for (const offset of [-2, 2]) {
        ctx.beginPath();
        ctx.moveTo(start.x, start.y - 68 + offset);
        ctx.bezierCurveTo(
          start.x + (end.x - start.x) * 0.33,
          start.y - 68 + bend + offset,
          start.x + (end.x - start.x) * 0.67,
          end.y - 68 + bend - offset,
          end.x,
          end.y - 68 - offset,
        );
        ctx.strokeStyle = offset < 0 ? '#a82d49' : '#f0a08d';
        ctx.lineWidth = offset < 0 ? 1.8 : 0.8;
        ctx.stroke();
      }
      for (const point of [start, end]) {
        ctx.beginPath();
        ctx.arc(point.x, point.y - 68, 3.5, 0, Math.PI * 2);
        ctx.strokeStyle = '#e79a85';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }
      ctx.restore();
    }
  }
}
