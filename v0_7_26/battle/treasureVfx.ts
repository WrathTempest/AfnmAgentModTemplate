import type { BattlePosition } from '../types/battle';
import type { BattleSnapshot } from '../types/battleSimulation';
import { projectBattlePosition } from './arenaGeometry';
import { battleVfxEvents, selectBattleArtVfx } from './vfx';
import { drawVfxAction } from '../screens/combat/vfx/vfxRenderer';
import { COMBAT_VFX_TEMPO_MS } from '../screens/combat/vfx/techniquePlayback';
import type { BattleActionDraw } from './actionRenderer';

/** Treasure releases use the same painted choreography as battle arts. */
export function drawBattleTreasureVfx(
  ctx: CanvasRenderingContext2D,
  snapshot: BattleSnapshot,
  time: number,
  wallTime: number,
  unitScale: BattlePosition,
  events = battleVfxEvents(snapshot.visuals, snapshot.actors),
  draw: BattleActionDraw = (...args) => drawVfxAction(ctx, ...args),
): void {
  const activations = snapshot.visuals
    .filter((event) => event.treasure && event.kind === 'treasure')
    .map((event) => ({ event, support: true }));
  const effects = events.filter(
    ({ event }) => event.treasure,
  );
  ctx.save();
  ctx.scale(unitScale.x, unitScale.y);
  for (const { event, support } of [...activations, ...effects]) {
    const sourcePulse = event.kind === 'treasure';
    const from = projectBattlePosition(event.from, snapshot.encounter);
    const to = projectBattlePosition(event.to, snapshot.encounter);
    const source = { x: from.x / unitScale.x, y: (from.y - 40) / unitScale.y };
    const target = sourcePulse ? source : { x: to.x / unitScale.x, y: to.y / unitScale.y - 50 };
    const age = (time - event.time) / (COMBAT_VFX_TEMPO_MS / 1000);
    for (const selection of selectBattleArtVfx(event.art, support)) {
      if (age < 0 || age > selection.choreography.duration) continue;
      draw(
        selection,
        {
          id: event.id,
          recipient: sourcePulse || support ? 'self' : 'other',
          x: sourcePulse || support ? target.x : source.x,
          y: sourcePulse || support ? target.y : source.y,
          tx: target.x,
          ty: target.y,
          sourceSize: sourcePulse ? 72 : 90,
          targetSize: sourcePulse ? 72 : 90,
          projectileDensity: 0.6,
        },
        age,
        false,
        wallTime,
      );
    }
  }
  ctx.restore();
}
