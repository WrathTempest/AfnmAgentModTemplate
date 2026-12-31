import type { Viewport, XYPosition } from 'reactflow';
import type { ControllerAnalogInput } from '../../components/controller/controllerTypes';
import type { GameLocation } from '../../types/location';
import { getLocationSize } from '../../util/getLocationSize';

function axis(value: number) {
  return Math.sign(value) * Math.max(0, (Math.abs(value) - 0.2) / 0.8);
}

export function moveMapCursorViewport(
  viewport: Viewport,
  input: ControllerAnalogInput,
  cursor: XYPosition,
): Viewport {
  const x = axis(input.moveX),
    y = axis(input.moveY);
  const length = Math.max(1, Math.hypot(x, y));
  const seconds = Math.min(input.elapsed, 40) / 1000;
  const zoom = Math.max(
    0.1,
    Math.min(1.5, viewport.zoom * Math.exp(-axis(input.scrollY) * seconds * 1.35)),
  );
  const ratio = zoom / viewport.zoom;
  return {
    x:
      (zoom === viewport.zoom ? viewport.x : cursor.x - (cursor.x - viewport.x) * ratio) -
      (x / length) * seconds * 480,
    y:
      (zoom === viewport.zoom ? viewport.y : cursor.y - (cursor.y - viewport.y) * ratio) -
      (y / length) * seconds * 480,
    zoom,
  };
}

export function getMapCursorTarget(
  locations: readonly Pick<GameLocation, 'name' | 'position' | 'size'>[],
  viewport: Viewport,
  cursor: XYPosition,
): string | undefined {
  const pointX = (cursor.x - viewport.x) / viewport.zoom;
  const pointY = (cursor.y - viewport.y) / viewport.zoom;
  let target: string | undefined;
  let closest = Infinity;
  for (const location of locations) {
    const radius = getLocationSize(location) / 2;
    const dx = pointX - (location.position.x + radius);
    const dy = pointY - (location.position.y + radius);
    const distance = dx * dx + dy * dy;
    if (distance <= radius * radius && distance < closest) {
      target = location.name;
      closest = distance;
    }
  }
  return target;
}
