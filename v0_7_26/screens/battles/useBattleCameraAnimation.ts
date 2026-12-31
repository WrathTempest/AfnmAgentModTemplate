import { useCallback, useEffect, useLayoutEffect, useRef } from 'react';
import type { RefObject } from 'react';
import type { BattleCamera } from '../../battle/camera';
import {
  initialBattleCamera,
  preparationBattleCamera,
  zoomBattleCamera,
} from '../../battle/camera';

export function useBattleCameraAnimation(
  camera: RefObject<BattleCamera>,
  viewport: RefObject<HTMLDivElement | null>,
  sidebarWidth: number,
) {
  const defaultCamera = useRef(initialBattleCamera());
  const initialized = useRef(false);
  const animation = useRef<
    { request: number; target: BattleCamera; current: BattleCamera } | undefined
  >(undefined);

  useEffect(
    () => () => {
      if (animation.current) cancelAnimationFrame(animation.current.request);
      animation.current = undefined;
    },
    [],
  );

  const animate = useCallback(
    (target: BattleCamera) => {
      if (animation.current) cancelAnimationFrame(animation.current.request);
      const from = camera.current;
      const start = performance.now();
      const active = { request: 0, target, current: from };
      animation.current = active;
      const frame = (now: number) => {
        if (animation.current !== active) return;
        // Direct camera input takes over from the animation.
        if (camera.current !== active.current) {
          animation.current = undefined;
          return;
        }
        const progress = Math.min(1, Math.max(0, (now - start) / 200));
        const eased = 1 - (1 - progress) ** 3;
        camera.current =
          progress === 1
            ? target
            : {
                x: from.x + (target.x - from.x) * eased,
                y: from.y + (target.y - from.y) * eased,
                zoom: from.zoom + (target.zoom - from.zoom) * eased,
              };
        active.current = camera.current;
        if (progress < 1) active.request = requestAnimationFrame(frame);
        else animation.current = undefined;
      };
      active.request = requestAnimationFrame(frame);
    },
    [camera],
  );

  useLayoutEffect(() => {
    const element = viewport.current;
    if (!element) return;
    let width = 0;
    let height = 0;
    const resize = () => {
      const rect = element.getBoundingClientRect();
      if (!rect.width || !rect.height || (rect.width === width && rect.height === height)) return;
      width = rect.width;
      height = rect.height;
      const target = sidebarWidth
        ? preparationBattleCamera(width, height, sidebarWidth)
        : initialBattleCamera();
      defaultCamera.current = target;
      if (initialized.current) animate(target);
      else {
        camera.current = target;
        initialized.current = true;
      }
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [camera, viewport, sidebarWidth, animate]);

  const zoom = (factor: number) => {
    const active = animation.current;
    const target = active?.current === camera.current ? active.target : camera.current;
    animate(zoomBattleCamera(target, { x: 900, y: 500 }, target.zoom * factor));
  };
  const reset = (immediate = false) => {
    if (!immediate) {
      animate(defaultCamera.current);
      return;
    }
    if (animation.current) cancelAnimationFrame(animation.current.request);
    animation.current = undefined;
    camera.current = defaultCamera.current;
  };
  return { zoom, reset };
}
