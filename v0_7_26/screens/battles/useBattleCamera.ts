import { useCallback, useEffect, useRef } from 'react';
import type { PointerEvent, RefObject } from 'react';
import type { BattleCamera } from '../../battle/camera';
import {
  battleCanvasTransform,
  cameraBattlePoint,
  canvasBattlePoint,
  initialBattleCamera,
  zoomBattleCamera,
} from '../../battle/camera';

export function useBattleCamera(
  canvas: RefObject<HTMLCanvasElement | null>,
  camera: RefObject<BattleCamera>,
  onChange?: () => void,
) {
  const pan = useRef<{ x: number; y: number; moved: boolean } | undefined>(undefined);
  const logical = useCallback(
    (clientX: number, clientY: number) => {
      const rect = canvas.current?.getBoundingClientRect();
      return rect
        ? cameraBattlePoint(
            canvasBattlePoint(
              { x: clientX - rect.left, y: clientY - rect.top },
              rect.width,
              rect.height,
            ),
            camera.current,
          )
        : { x: -10000, y: -10000 };
    },
    [canvas, camera],
  );

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = element.getBoundingClientRect();
      const anchor = canvasBattlePoint(
        { x: event.clientX - rect.left, y: event.clientY - rect.top },
        rect.width,
        rect.height,
      );
      camera.current = zoomBattleCamera(
        camera.current,
        anchor,
        camera.current.zoom * Math.exp(-event.deltaY * 0.0015),
      );
      onChange?.();
    };
    element.addEventListener('wheel', wheel, { passive: false });
    return () => element.removeEventListener('wheel', wheel);
  }, [canvas, camera, onChange]);

  const startPan = (event: PointerEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    pan.current = { x: event.clientX, y: event.clientY, moved: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const movePan = (event: PointerEvent<HTMLCanvasElement>) => {
    const current = pan.current;
    if (!current) return false;
    const dx = event.clientX - current.x;
    const dy = event.clientY - current.y;
    current.moved ||= Math.hypot(dx, dy) > 3;
    if (current.moved) {
      const rect = event.currentTarget.getBoundingClientRect();
      const { scale } = battleCanvasTransform(rect.width, rect.height);
      camera.current = {
        ...camera.current,
        x: camera.current.x + dx / scale,
        y: camera.current.y + dy / scale,
      };
      current.x = event.clientX;
      current.y = event.clientY;
      event.currentTarget.style.cursor = 'grabbing';
      onChange?.();
    }
    return true;
  };
  const finishPan = () => {
    const current = pan.current;
    pan.current = undefined;
    return current;
  };
  const reset = () => {
    camera.current = initialBattleCamera();
    onChange?.();
  };
  const zoom = (factor: number) => {
    camera.current = zoomBattleCamera(
      camera.current,
      { x: 900, y: 500 },
      camera.current.zoom * factor,
    );
    onChange?.();
  };
  return { camera, logical, startPan, movePan, finishPan, reset, zoom };
}
