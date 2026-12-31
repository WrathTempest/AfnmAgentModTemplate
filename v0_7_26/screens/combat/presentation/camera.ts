import {
  battleCanvasTransform,
  initialBattleCamera,
  zoomBattleCamera,
  type BattleCamera,
} from '../../../battle/camera';
import type { ArenaPoint } from './motion';

// Keep combat's choreography inside the battle terrain's painted fighting area.
export const COMBAT_FIELD_ORIGIN = { x: 100, y: 100 };

export function initialCombatCamera(zoom = 1, hasWaitingReserves = false): BattleCamera {
  // Leave a visible strip beside the board for the off-field reserve crowd.
  const initial = hasWaitingReserves ? { x: 0, y: -90, zoom: 0.9 } : initialBattleCamera();
  return zoomBattleCamera(initial, { x: 900, y: 500 }, initial.zoom * zoom);
}

/** Shared by the canvas and DOM anchors, including letterboxing, pan, zoom and DPR. */
export function combatCanvasTransform(width: number, height: number, camera: BattleCamera) {
  const viewport = battleCanvasTransform(width, height);
  return {
    scale: viewport.scale * camera.zoom,
    x: viewport.x + (camera.x + COMBAT_FIELD_ORIGIN.x * camera.zoom) * viewport.scale,
    y: viewport.y + (camera.y + COMBAT_FIELD_ORIGIN.y * camera.zoom) * viewport.scale,
  };
}

export function combatScreenPoint(
  point: ArenaPoint,
  rect: { left: number; top: number; width: number; height: number },
  camera: BattleCamera,
): ArenaPoint {
  const transform = combatCanvasTransform(rect.width, rect.height, camera);
  return {
    x: rect.left + transform.x + point.x * transform.scale,
    y: rect.top + transform.y + point.y * transform.scale,
  };
}
