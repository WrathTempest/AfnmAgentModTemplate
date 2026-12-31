import type { ControllerAnalogInput } from '../../components/controller/controllerTypes';
import type { Viewport } from '../../types/reduxState';
import type { MineCanvasHandle, MineCanvasNode, MineCanvasProps } from './MineCanvasTypes';
import { createMineRendererCache } from './MineRendererCache';
import { mineEdgesEqual, mineNodesEqual, mineVaultsEqual } from './mineCanvasEquality';
import { mineFocusTarget } from './mineFocus';
import { createMineCanvasGestures } from './MineCanvasGestures';
import { moveMapCursorViewport } from '../worldMap/worldMapControllerMath';
import {
  centerMineViewport,
  createMineNodeHitIndex,
  fitMineViewport,
  mineBoundsContain,
  mineViewportBounds,
  mineViewportToWorld,
  mineWorldToViewport,
  normalizeMineViewport,
  zoomMineViewport,
  type MineViewBounds,
} from './mineViewport';

interface ControllerOptions {
  element: HTMLElement;
  world: HTMLElement;
  canvas: HTMLElement;
  sceneCache?: ReturnType<typeof createMineRendererCache>;
  props: MineCanvasProps;
  onOverlay(ids: readonly string[]): void;
  onCursorTarget?(node: MineCanvasNode | undefined): void;
}

export interface MineCanvasController {
  handle: MineCanvasHandle;
  update(props: MineCanvasProps): void;
  overlayCommitted(): void;
  focusNode(id: string): void;
  analog(input: ControllerAnalogInput): boolean;
  activate(): void;
  zoomBy(factor: number): void;
  dispose(): void;
}

export function createMineCanvasController(options: ControllerOptions): MineCanvasController {
  const { element, world, canvas, onOverlay } = options;
  let props = options.props;
  const mineId = props.mineId;
  const readyCallback = props.onReady;
  let viewport = normalizeMineViewport(props.defaultViewport);
  let width = 0,
    height = 0,
    disposed = false,
    dirty = true,
    frame: number | undefined;
  let inView = true,
    lastRender = -Infinity;
  let coverage: MineViewBounds | undefined,
    overlayNodes = props.nodes;
  let publishedOverlay: readonly string[] = [],
    overlayDetailed = viewport.zoom >= 0.28;
  let cursorTarget: MineCanvasNode | undefined,
    cursorInitialized = false;
  let hoveredNode: string | undefined;
  let hitIndex = createMineNodeHitIndex(props.nodes);
  let saveTimer: ReturnType<typeof setTimeout> | undefined,
    viewportDirty = false;
  let animation: { from: Viewport; to: Viewport; start: number; duration: number } | undefined;
  const pointer = { x: 0, y: 0, active: false };
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const sceneCache = options.sceneCache ?? createMineRendererCache();
  const scene = sceneCache.acquire(mineId, invalidate);
  const renderer = scene.renderer;
  canvas.appendChild(scene.canvas);

  function visible(): boolean {
    return !disposed && inView && !document.hidden && width > 0 && height > 0;
  }
  function moving(): boolean {
    return (
      viewport.zoom > 0.27 &&
      !props.paused &&
      !reduced.matches &&
      (props.quality === 'medium' || props.quality === 'high')
    );
  }
  function queue(): void {
    if (frame === undefined && visible()) frame = requestAnimationFrame(paint);
  }
  function invalidate(): void {
    dirty = true;
    queue();
  }
  function flush(): void {
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = undefined;
    if (viewportDirty) {
      viewportDirty = false;
      props.onViewportChange({ ...viewport });
    }
  }
  function saveSoon(): void {
    viewportDirty = true;
    if (saveTimer !== undefined) clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 180);
  }
  function transform(): void {
    world.style.transform = `translate3d(${viewport.x}px, ${viewport.y}px, 0) scale(${viewport.zoom})`;
  }
  function apply(next: Viewport, persist = true): void {
    if (disposed) return;
    const value = normalizeMineViewport(next);
    if (value.x === viewport.x && value.y === viewport.y && value.zoom === viewport.zoom) return;
    viewport = value;
    transform();
    if (refreshCursorTarget()) recull(true);
    if (persist) saveSoon();
    invalidate();
  }
  function setViewport(next: Viewport, settings?: { duration?: number }): void {
    if (disposed) return;
    animation = undefined;
    const to = normalizeMineViewport(next),
      duration = reduced.matches ? 0 : Math.max(0, settings?.duration ?? 0);
    if (duration && visible()) {
      animation = { from: { ...viewport }, to, start: performance.now(), duration };
      viewportDirty = true;
      invalidate();
    } else apply(to);
  }
  function recull(force = false): void {
    if (disposed || !width || !height) return;
    const current = mineViewportBounds(viewport, width, height);
    if (
      !force &&
      coverage &&
      overlayNodes === props.nodes &&
      overlayDetailed === viewport.zoom >= 0.28 &&
      mineBoundsContain(coverage, current)
    )
      return;
    coverage = mineViewportBounds(viewport, width, height, 220);
    overlayNodes = props.nodes;
    overlayDetailed = viewport.zoom >= 0.28;
    const active =
      document.activeElement instanceof HTMLElement
        ? document.activeElement.closest<HTMLElement>('[data-mine-node]')?.dataset.mineNode
        : undefined;
    const pinned = new Set([cursorTarget?.id, active, hoveredNode]);
    const centre = mineViewportToWorld({ x: width / 2, y: height / 2 }, viewport);
    const candidates = hitIndex.within(coverage);
    const distance = (node: MineCanvasNode): number =>
      (node.position.x - centre.x) ** 2 + (node.position.y - centre.y) ** 2;
    let selected: MineCanvasNode[];
    if (viewport.zoom < 0.28) {
      let nearest: MineCanvasNode | undefined;
      for (const node of candidates) {
        if ((!node.reached || node.extracting) && (!nearest || distance(node) < distance(nearest)))
          nearest = node;
      }
      selected = nearest ? [nearest] : [];
    } else {
      candidates.sort((a, b) => distance(a) - distance(b));
      selected = candidates.slice(0, 252);
    }
    const ids = new Set(selected.map((node) => node.id));
    for (const id of pinned) if (id && hitIndex.get(id)) ids.add(id);
    const nextOverlay = [...ids];
    if (
      nextOverlay.length === publishedOverlay.length &&
      nextOverlay.every((id, index) => id === publishedOverlay[index])
    )
      return;
    publishedOverlay = nextOverlay;
    onOverlay(nextOverlay);
  }
  function refreshCursorTarget(): boolean {
    const node =
      props.controllerActive && !props.paused && width > 0 && height > 0
        ? hitIndex.hit(
            mineViewportToWorld({ x: width / 2, y: height / 2 }, viewport),
            8 / viewport.zoom,
          )
        : undefined;
    const target = node?.reached && !node.extracting ? undefined : node;
    if (cursorInitialized && cursorTarget === target) return false;
    cursorInitialized = true;
    cursorTarget = target;
    options.onCursorTarget?.(target);
    return true;
  }
  function overlayCommitted(): void {
    if (!disposed && refreshCursorTarget()) recull(true);
  }
  function focusNode(id: string): void {
    if (disposed) return;
    const node = props.nodes.find((candidate) => candidate.id === id);
    if (!node) return;
    const position = mineWorldToViewport(
      { x: node.position.x + node.size / 2, y: node.position.y + node.size / 2 },
      viewport,
    );
    const rect = element.getBoundingClientRect();
    const occluders = [
      ...(element.parentElement?.querySelectorAll<HTMLElement>('[data-mine-occluder]') ?? []),
    ]
      .filter((panel) => !panel.hidden)
      .map((panel) => {
        const bounds = panel.getBoundingClientRect();
        return {
          left: bounds.left - rect.left,
          top: bounds.top - rect.top,
          right: bounds.right - rect.left,
          bottom: bounds.bottom - rect.top,
        };
      });
    const target = mineFocusTarget(
      position,
      (node.size * viewport.zoom) / 2,
      { width, height },
      occluders,
    );
    if (target) {
      animation = undefined;
      apply({
        ...viewport,
        x: viewport.x + target.x - position.x,
        y: viewport.y + target.y - position.y,
      });
      recull();
    }
  }
  function analog(input: ControllerAnalogInput): boolean {
    if (disposed || props.paused) return false;
    if (document.activeElement !== element) element.focus({ preventScroll: true });
    animation = undefined;
    apply(moveMapCursorViewport(viewport, input, { x: width / 2, y: height / 2 }));
    invalidate();
    return true;
  }
  function zoomBy(factor: number): void {
    animation = undefined;
    apply(zoomMineViewport(viewport, viewport.zoom * factor, { x: width / 2, y: height / 2 }));
  }
  const handle: MineCanvasHandle = {
    getViewport: () => ({ ...viewport }),
    getZoom: () => viewport.zoom,
    setViewport,
    setCenter: (x, y, settings) =>
      setViewport(
        centerMineViewport({ x, y }, width, height, settings?.zoom ?? viewport.zoom),
        settings,
      ),
    fitView: (settings) => setViewport(fitMineViewport(props.nodes, width, height), settings),
    zoomTo: (zoom, settings) =>
      setViewport(zoomMineViewport(viewport, zoom, { x: width / 2, y: height / 2 }), settings),
    flowToScreenPosition: (point) => {
      const rect = element.getBoundingClientRect(),
        screen = mineWorldToViewport(point, viewport);
      return { x: rect.left + screen.x, y: rect.top + screen.y };
    },
  };
  const gestures = createMineCanvasGestures({
    element,
    pointer,
    camera: handle,
    applyViewport: apply,
    cancelAnimation: () => {
      animation = undefined;
    },
    onViewportEnd: flush,
    hit: (point, radius) => hitIndex.hit(point, radius),
    onHover: (id) => {
      hoveredNode = id;
      recull(true);
    },
    onActivate: (node) => props.onNodeActivate(node),
    invalidate,
  });
  function paint(time: number): void {
    frame = undefined;
    if (!visible()) return;
    if (animation) {
      const fraction = Math.min(1, (time - animation.start) / animation.duration),
        eased = 1 - (1 - fraction) ** 3;
      apply(
        {
          x: animation.from.x + (animation.to.x - animation.from.x) * eased,
          y: animation.from.y + (animation.to.y - animation.from.y) * eased,
          zoom: animation.from.zoom + (animation.to.zoom - animation.from.zoom) * eased,
        },
        false,
      );
      if (fraction >= 1) {
        animation = undefined;
        flush();
      }
    }
    recull();
    overlayCommitted();
    const motion = moving(),
      interval = props.quality === 'high' ? 1000 / 45 : 1000 / 30;
    if (dirty || time - lastRender >= interval) {
      dirty = false;
      lastRender = time;
      const controllerPointer = props.controllerActive;
      const position = mineViewportToWorld(
        controllerPointer ? { x: width / 2, y: height / 2 } : pointer,
        viewport,
      );
      renderer.render({
        nodes: props.nodes,
        edges: props.edges,
        vaults: props.vaults,
        strata: props.strata,
        viewport,
        width,
        height,
        time,
        motion,
        quality: props.quality,
        pointer: {
          ...position,
          active: controllerPointer || pointer.active,
          dragging: gestures.dragging(),
        },
      });
    }
    if (motion || animation) queue();
  }
  function resize(): void {
    if (disposed) return;
    width = element.clientWidth;
    height = element.clientHeight;
    transform();
    refreshCursorTarget();
    recull(true);
    invalidate();
  }
  function visibility(): void {
    if (!visible() && frame !== undefined) {
      cancelAnimationFrame(frame);
      frame = undefined;
    }
    if (document.hidden) {
      gestures.cancel();
      flush();
    }
    invalidate();
  }
  function blur(): void {
    gestures.cancel();
    flush();
    invalidate();
  }
  function preferences(): void {
    if (reduced.matches && animation) {
      const destination = animation.to;
      animation = undefined;
      apply(destination, false);
      flush();
    }
    visibility();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(element);
  const intersection =
    typeof IntersectionObserver === 'undefined'
      ? undefined
      : new IntersectionObserver((entries) => {
          inView = entries.some((entry) => entry.isIntersecting);
          visibility();
        });
  intersection?.observe(element);
  document.addEventListener('visibilitychange', visibility);
  window.addEventListener('blur', blur);
  reduced.addEventListener('change', preferences);
  resize();
  readyCallback(handle);
  return {
    handle,
    overlayCommitted,
    focusNode,
    zoomBy,
    analog,
    activate: () => {
      if (disposed || props.paused || !props.controllerActive) return;
      refreshCursorTarget();
      if (cursorTarget) props.onNodeActivate(cursorTarget);
    },
    update: (next) => {
      if (next.mineId !== mineId || disposed) return;
      const recalculate = !mineNodesEqual(props.nodes, next.nodes);
      const changed =
        recalculate ||
        !mineEdgesEqual(props.edges, next.edges) ||
        !mineVaultsEqual(props.vaults, next.vaults) ||
        props.strata !== next.strata ||
        props.quality !== next.quality ||
        props.controllerActive !== next.controllerActive ||
        props.paused !== next.paused;
      props = next;
      if (!recalculate) overlayNodes = props.nodes;
      if (recalculate) hitIndex = createMineNodeHitIndex(props.nodes);
      if (refreshCursorTarget() || recalculate) recull(true);
      if (changed) invalidate();
    },
    dispose: () => {
      if (disposed) return;
      disposed = true;
      animation = undefined;
      gestures.dispose();
      if (frame !== undefined) cancelAnimationFrame(frame);
      flush();
      resizeObserver.disconnect();
      intersection?.disconnect();
      scene.release();
      if (!options.sceneCache) sceneCache.dispose();
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', blur);
      reduced.removeEventListener('change', preferences);
      readyCallback(undefined);
    },
  };
}
