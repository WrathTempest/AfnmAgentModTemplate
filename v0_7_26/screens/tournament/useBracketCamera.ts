import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CameraState } from './bracketTypes';

export interface BracketCamera {
  camera: CameraState;
  setCamera: React.Dispatch<React.SetStateAction<CameraState>>;
  vp: { w: number; h: number };
  containerRef: React.RefObject<HTMLDivElement | null>;
  /** The zoom the camera settles on when framing a single match/column. */
  focusScale: number;
  /** A pulled-back zoom used for migration / between-column moves. */
  overviewScale: number;
  /** Screen-space translation for the world layer, derived from camera + viewport. */
  tx: number;
  ty: number;
  dragging: boolean;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
}

/**
 * Owns the transform-camera mechanics for the bracket: viewport measurement, the
 * scripted-move camera state, zoom-to-cursor wheel handling, and drag-to-pan. The
 * playback sequencer drives scripted moves through the returned `setCamera`.
 */
export function useBracketCamera(layoutWidth: number, layoutHeight: number): BracketCamera {
  const [camera, setCamera] = useState<CameraState>({ cx: 0, cy: 0, scale: 0.6, ms: 0 });
  const [vp, setVp] = useState({ w: 0, h: 0 });
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const [dragging, setDragging] = useState(false);

  const focusScale = useMemo(() => Math.min(0.88, Math.max(0.36, vp.h / 1200)), [vp.h]);
  const overviewScale = focusScale * 0.52;

  // Keep manual zoom within [fit-the-whole-bracket, comfortably-close].
  const clampScale = useCallback(
    (s: number): number => {
      const fit = vp.w > 0 && vp.h > 0 ? Math.min(vp.w / layoutWidth, vp.h / layoutHeight) : 0.1;
      const min = Math.max(0.03, Math.min(fit * 0.85, 0.6));
      return Math.max(min, Math.min(1.8, s));
    },
    [vp.w, vp.h, layoutWidth, layoutHeight],
  );

  // Measure the viewport so the camera transform can centre a world point. Runs as a
  // layout effect so the first measurement lands before the first paint: the camera can
  // then be positioned correctly straight away instead of flashing at its default origin.
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => setVp({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Wheel zoom toward the cursor. Native + non-passive so preventDefault stops the
  // page from scrolling, and so the point under the cursor stays put while zooming.
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const rect = el.getBoundingClientRect();
      const sx = e.clientX - rect.left - rect.width / 2;
      const sy = e.clientY - rect.top - rect.height / 2;
      setCamera((c) => {
        const newScale = clampScale(c.scale * Math.exp(-e.deltaY * 0.0015));
        return {
          cx: c.cx + sx / c.scale - sx / newScale,
          cy: c.cy + sy / c.scale - sy / newScale,
          scale: newScale,
          ms: 0,
        };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [clampScale]);

  const tx = vp.w / 2 - camera.cx * camera.scale;
  const ty = vp.h / 2 - camera.cy * camera.scale;

  // Drag to pan. Skips drags that begin on a button (e.g. the Skip control), and drags
  // whose target is not physically inside the bracket: React events bubble through the
  // React tree, so a click in a portalled dialog rendered by the bracket (the
  // between-rounds overlay) arrives here too. Capturing that pointer would retarget the
  // mouseup and swallow the dialog's click.
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.target as Node)) return;
    if ((e.target as HTMLElement).closest('button')) return;
    dragRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = dragRef.current;
    if (!d.active) return;
    const dx = e.clientX - d.lastX;
    const dy = e.clientY - d.lastY;
    d.lastX = e.clientX;
    d.lastY = e.clientY;
    setCamera((c) => ({ cx: c.cx - dx / c.scale, cy: c.cy - dy / c.scale, scale: c.scale, ms: 0 }));
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    setDragging(false);
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return {
    camera,
    setCamera,
    vp,
    containerRef,
    focusScale,
    overviewScale,
    tx,
    ty,
    dragging,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  };
}
