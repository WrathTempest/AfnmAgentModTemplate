import type { Point } from '../../types/mine';
import type { Viewport } from '../../types/reduxState';
import type { MineCanvasHandle, MineCanvasNode } from './MineCanvasTypes';
import { mineViewportToWorld, normalizeMineViewport, zoomMineViewport } from './mineViewport';

const DRAG_START_DISTANCE = 8;

interface GestureOptions {
  element: HTMLElement;
  pointer: Point & { active: boolean };
  camera: Pick<MineCanvasHandle, 'getViewport' | 'setViewport'>;
  applyViewport(viewport: Viewport): void;
  cancelAnimation(): void;
  onViewportEnd(): void;
  hit(point: Point, minimumRadius: number): MineCanvasNode | undefined;
  onHover(id: string | undefined): void;
  onActivate(node: MineCanvasNode): void;
  invalidate(): void;
}

type Gesture =
  | { kind: 'drag'; start: Point; viewport: Viewport; active: boolean }
  | { kind: 'pinch'; distance: number; anchor: Point; zoom: number };

/** Pointer capture, drag/pinch state and wheel input share one disposable lifecycle. */
export function createMineCanvasGestures(options: GestureOptions) {
  const {
    element,
    pointer,
    camera,
    applyViewport,
    cancelAnimation,
    onViewportEnd,
    hit,
    onHover,
    onActivate,
    invalidate,
  } = options;
  const pointers = new Map<number, Point>();
  let gesture: Gesture | undefined;
  let hoveredNode: string | undefined, downNode: string | undefined;
  let downInteractive = false,
    suppressClickUntil = 0;
  function local(event: { clientX: number; clientY: number }): Point {
    const rectangle = element.getBoundingClientRect();
    return { x: event.clientX - rectangle.left, y: event.clientY - rectangle.top };
  }
  function capture(id: number): void {
    try {
      element.setPointerCapture(id);
    } catch {
      /* The pointer may already have ended. */
    }
  }
  function down(event: PointerEvent): void {
    const viewport = camera.getViewport();
    if (
      event.button > 1 ||
      event.ctrlKey ||
      (event.target instanceof Element && event.target.closest('[data-mine-controls]'))
    )
      return;
    cancelAnimation();
    const point = local(event);
    pointers.set(event.pointerId, point);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.active = event.pointerType !== 'touch';
    if (pointers.size === 1) {
      gesture = { kind: 'drag', start: point, viewport: { ...viewport }, active: false };
      const wrapper =
        event.target instanceof Element
          ? event.target.closest<HTMLElement>('[data-mine-node]')
          : null;
      downInteractive = Boolean(wrapper);
      downNode =
        wrapper?.dataset.mineNode ??
        hit(mineViewportToWorld(point, viewport), 8 / viewport.zoom)?.id;
    } else {
      downNode = undefined;
      const [first, second] = [...pointers.values()];
      if (!first || !second) return;
      gesture = {
        kind: 'pinch',
        distance: Math.max(1, Math.hypot(second.x - first.x, second.y - first.y)),
        anchor: mineViewportToWorld(
          { x: (first.x + second.x) / 2, y: (first.y + second.y) / 2 },
          viewport,
        ),
        zoom: viewport.zoom,
      };
      suppressClickUntil = performance.now() + 400;
      for (const id of pointers.keys()) capture(id);
    }
    invalidate();
  }
  function pointerMove(event: PointerEvent): void {
    const viewport = camera.getViewport();
    if (
      !pointers.has(event.pointerId) &&
      event.target instanceof Element &&
      event.target.closest('[data-mine-controls]')
    )
      return;
    const point = local(event);
    pointer.x = point.x;
    pointer.y = point.y;
    pointer.active = event.pointerType !== 'touch';
    if (pointers.has(event.pointerId)) {
      pointers.set(event.pointerId, point);
      if (gesture?.kind === 'drag') {
        const dx = point.x - gesture.start.x,
          dy = point.y - gesture.start.y;
        if (
          !gesture.active &&
          dx * dx + dy * dy >= DRAG_START_DISTANCE * DRAG_START_DISTANCE
        ) {
          gesture.active = true;
          capture(event.pointerId);
        }
        if (gesture.active) {
          suppressClickUntil = performance.now() + 400;
          applyViewport({
            ...gesture.viewport,
            x: gesture.viewport.x + dx,
            y: gesture.viewport.y + dy,
          });
        }
      } else if (gesture?.kind === 'pinch') {
        const [first, second] = [...pointers.values()];
        if (!first || !second) return;
        const zoom = normalizeMineViewport({
          ...viewport,
          zoom:
            (gesture.zoom * Math.hypot(second.x - first.x, second.y - first.y)) / gesture.distance,
        }).zoom;
        applyViewport({
          x: (first.x + second.x) / 2 - gesture.anchor.x * zoom,
          y: (first.y + second.y) / 2 - gesture.anchor.y * zoom,
          zoom,
        });
        suppressClickUntil = performance.now() + 400;
      }
    }
    if (!pointers.size) {
      const node = hit(mineViewportToWorld(point, viewport), 8 / viewport.zoom);
      if (hoveredNode !== node?.id) {
        hoveredNode = node?.id;
        onHover(hoveredNode);
      }
    }
    invalidate();
  }
  function outsidePointerMove(event: PointerEvent): void {
    if (
      !pointers.has(event.pointerId) ||
      (event.target instanceof Node && element.contains(event.target))
    )
      return;
    pointerMove(event);
  }
  function end(event: PointerEvent): void {
    const viewport = camera.getViewport();
    if (!pointers.has(event.pointerId)) return;
    const activate =
      event.type === 'pointerup' &&
      event.button === 0 &&
      gesture?.kind === 'drag' &&
      !gesture.active &&
      !downInteractive &&
      downNode;
    if (activate) {
      const node = hit(mineViewportToWorld(local(event), viewport), 8 / viewport.zoom);
      if (node?.id === activate) {
        suppressClickUntil = performance.now() + 400;
        onActivate(node);
      }
    }
    pointers.delete(event.pointerId);
    if (element.hasPointerCapture(event.pointerId)) element.releasePointerCapture(event.pointerId);
    const [remaining] = [...pointers.values()];
    gesture = remaining
      ? { kind: 'drag', start: remaining, viewport: { ...viewport }, active: true }
      : undefined;
    if (!pointers.size) {
      const point = local(event);
      if (
        event.type !== 'pointerup' ||
        point.x < 0 ||
        point.y < 0 ||
        point.x > element.clientWidth ||
        point.y > element.clientHeight
      )
        pointer.active = false;
      onViewportEnd();
    }
    invalidate();
  }
  function leave(): void {
    if (!pointers.size) {
      pointer.active = false;
      if (hoveredNode) {
        hoveredNode = undefined;
        onHover(hoveredNode);
      }
    }
    invalidate();
  }
  function click(event: MouseEvent): void {
    if (event.target instanceof Element && event.target.closest('[data-mine-controls]')) return;
    if (event.detail > 0 && performance.now() < suppressClickUntil) {
      event.preventDefault();
      event.stopPropagation();
    }
  }
  function wheel(event: WheelEvent): void {
    const viewport = camera.getViewport();
    if (event.target instanceof Element && event.target.closest('[data-mine-controls]')) return;
    event.preventDefault();
    cancelAnimation();
    // Match the former chart's wheel sensitivity and cursor-anchored zoom.
    const multiplier = event.deltaMode === 1 ? 0.05 : event.deltaMode === 2 ? 1 : 0.002;
    const pinchFactor = event.ctrlKey && navigator.userAgent.includes('Mac') ? 10 : 1;
    applyViewport(
      zoomMineViewport(
        viewport,
        viewport.zoom * Math.pow(2, -event.deltaY * multiplier * pinchFactor),
        local(event),
      ),
    );
  }
  function doubleClick(event: MouseEvent): void {
    const viewport = camera.getViewport();
    if (event.ctrlKey || event.button > 1) return;
    if (event.target instanceof Element && event.target.closest('[data-mine-controls]')) return;
    event.preventDefault();
    camera.setViewport(
      zoomMineViewport(viewport, viewport.zoom * (event.shiftKey ? 0.5 : 2), local(event)),
      { duration: 250 },
    );
  }

  element.addEventListener('pointerdown', down);
  element.addEventListener('pointermove', pointerMove);
  element.addEventListener('pointerup', end);
  element.addEventListener('pointercancel', end);
  element.addEventListener('lostpointercapture', end);
  element.addEventListener('pointerleave', leave);
  element.addEventListener('click', click, true);
  element.addEventListener('wheel', wheel, { passive: false });
  element.addEventListener('dblclick', doubleClick);
  window.addEventListener('pointermove', outsidePointerMove);
  window.addEventListener('pointerup', end);
  window.addEventListener('pointercancel', end);
  function cancel(): void {
    gesture = undefined;
    pointers.clear();
    pointer.active = false;
  }
  return {
    dragging: () => gesture?.kind === 'pinch' || Boolean(gesture?.active),
    cancel,
    dispose(): void {
      cancel();
      element.removeEventListener('pointerdown', down);
      element.removeEventListener('pointermove', pointerMove);
      element.removeEventListener('pointerup', end);
      element.removeEventListener('pointercancel', end);
      element.removeEventListener('lostpointercapture', end);
      element.removeEventListener('pointerleave', leave);
      element.removeEventListener('click', click, true);
      element.removeEventListener('wheel', wheel);
      element.removeEventListener('dblclick', doubleClick);
      window.removeEventListener('pointermove', outsidePointerMove);
      window.removeEventListener('pointerup', end);
      window.removeEventListener('pointercancel', end);
    },
  };
}
