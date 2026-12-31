import type { BattlePosition } from '../types/battle';

export const ARENA_WIDTH = 1800;
export const ARENA_HEIGHT = 1000;

export interface BattleCamera {
  x: number;
  y: number;
  zoom: number;
}

// Keep both treasure columns visible while centering the fighting area.
export const initialBattleCamera = (): BattleCamera => ({ x: -135, y: -190, zoom: 1.15 });

export function battleCanvasTransform(width: number, height: number) {
  const scale = Math.min(width / ARENA_WIDTH, height / ARENA_HEIGHT);
  return { scale, x: (width - ARENA_WIDTH * scale) / 2, y: (height - ARENA_HEIGHT * scale) / 2 };
}

export function preparationBattleCamera(
  width: number,
  height: number,
  sidebarWidth: number,
): BattleCamera {
  const viewport = battleCanvasTransform(width, height);
  const available = battleCanvasTransform(Math.max(1, width - sidebarWidth), height);
  const camera = initialBattleCamera();
  const ratio = available.scale / viewport.scale;
  return {
    x: (sidebarWidth + available.x - viewport.x) / viewport.scale + camera.x * ratio,
    y: (available.y - viewport.y) / viewport.scale + camera.y * ratio,
    zoom: camera.zoom * ratio,
  };
}

export function canvasBattlePoint(
  point: BattlePosition,
  width: number,
  height: number,
): BattlePosition {
  const transform = battleCanvasTransform(width, height);
  return {
    x: (point.x - transform.x) / transform.scale,
    y: (point.y - transform.y) / transform.scale,
  };
}

export function cameraBattlePoint(point: BattlePosition, camera: BattleCamera): BattlePosition {
  return { x: (point.x - camera.x) / camera.zoom, y: (point.y - camera.y) / camera.zoom };
}

export function zoomBattleCamera(
  camera: BattleCamera,
  anchor: BattlePosition,
  zoom: number,
): BattleCamera {
  const nextZoom = Math.max(0.5, Math.min(2.5, zoom));
  const ratio = nextZoom / camera.zoom;
  return {
    x: anchor.x - (anchor.x - camera.x) * ratio,
    y: anchor.y - (anchor.y - camera.y) * ratio,
    zoom: nextZoom,
  };
}
