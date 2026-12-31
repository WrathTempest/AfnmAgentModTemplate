// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createMineCanvasController, type MineCanvasController } from './MineCanvasController';
import type { MineCanvasFrame, MineCanvasNode, MineCanvasProps } from './MineCanvasTypes';
import { mineViewportToWorld } from './mineViewport';

const scene = vi.hoisted(() => ({
  render: vi.fn<(frame: MineCanvasFrame) => void>(),
  dispose: vi.fn(),
}));
vi.mock('./visuals/MineSceneRenderer', () => ({ createMineSceneRenderer: () => scene }));

let frames: Map<number, FrameRequestCallback>;
let nextFrame = 0;
let controllers: MineCanvasController[];

const makeNode = (id: string, x: number, y: number): MineCanvasNode => ({
  id,
  name: id,
  position: { x, y },
  size: 55,
  reached: false,
  unique: false,
  kind: 'ore',
  icon: '',
  rarity: 'mundane',
});
function pointer(
  type: string,
  id: number,
  x: number,
  y: number,
  pointerType = 'mouse',
): MouseEvent {
  const event = new MouseEvent(type, {
    clientX: x,
    clientY: y,
    button: 0,
    bubbles: true,
    cancelable: true,
  });
  Object.defineProperties(event, { pointerId: { value: id }, pointerType: { value: pointerType } });
  return event;
}
function paint(time = 16): void {
  const pending = [...frames.values()];
  frames.clear();
  for (const callback of pending) callback(time);
}
function setup(overrides: Partial<MineCanvasProps> = {}) {
  const element = document.createElement('div'),
    world = document.createElement('div'),
    canvas = document.createElement('div');
  element.tabIndex = 0;
  element.append(canvas, world);
  document.body.append(element);
  Object.defineProperties(element, { clientWidth: { value: 800 }, clientHeight: { value: 600 } });
  element.getBoundingClientRect = () => new DOMRect(10, 20, 800, 600);
  element.setPointerCapture = vi.fn();
  element.releasePointerCapture = vi.fn();
  element.hasPointerCapture = () => false;
  const props: MineCanvasProps = {
    mineId: 'mine-a',
    nodes: [makeNode('first', 100, 100)],
    edges: [],
    vaults: [],
    strata: [],
    quality: 'off',
    defaultViewport: { x: 0, y: 0, zoom: 1 },
    onViewportChange: vi.fn(),
    onReady: vi.fn(),
    renderNode: () => null,
    onNodeActivate: vi.fn(),
    controllerActive: false,
    ...overrides,
  };
  const overlay = vi.fn((ids: readonly string[]) => {
    world.replaceChildren();
    for (const id of ids) {
      const wrapper = document.createElement('div'),
        button = document.createElement('button');
      wrapper.dataset.mineNode = id;
      button.textContent = id;
      wrapper.append(button);
      world.append(wrapper);
    }
  });
  const cursorTarget = vi.fn<(node: MineCanvasNode | undefined) => void>();
  const controller = createMineCanvasController({
    element,
    world,
    canvas,
    props,
    onOverlay: overlay,
    onCursorTarget: cursorTarget,
  });
  controllers.push(controller);
  paint();
  return { controller, element, world, canvas, props, overlay, cursorTarget };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  frames = new Map();
  controllers = [];
  vi.spyOn(document, 'hidden', 'get').mockReturnValue(false);
  vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
    const id = ++nextFrame;
    frames.set(id, callback);
    return id;
  });
  vi.stubGlobal('cancelAnimationFrame', (id: number) => frames.delete(id));
  vi.stubGlobal('matchMedia', () => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  }));
  vi.stubGlobal('IntersectionObserver', undefined);
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  for (const controller of controllers) controller.dispose();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('mine canvas interaction lifecycle', () => {
  it('keeps the original default view instead of automatically fitting the discovered graph', () => {
    const { controller, props } = setup({ defaultViewport: undefined, nodes: [] });
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
    controller.update({ ...props, nodes: [makeNode('deep', 2000, 6000)] });
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
  });
  it('allows dragging to deeper explored areas without imposing new pan limits', () => {
    const { controller, element } = setup({ nodes: [makeNode('deep', 100, 6000)] });
    element.dispatchEvent(pointer('pointerdown', 1, 500, 400));
    element.dispatchEvent(pointer('pointermove', 1, 500, -5600));
    element.dispatchEvent(pointer('pointerup', 1, 500, -5600));
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: -6000, zoom: 1 });
    paint();
    expect(scene.render.mock.lastCall?.[0].viewport.y).toBe(-6000);
  });
  it('restores double-click zoom and Shift-double-click zoom out at the cursor', () => {
    const { controller, element } = setup({ defaultViewport: { x: 0, y: 0, zoom: 0.5 } });
    const anchor = { x: 200, y: 300 },
      original = mineViewportToWorld(anchor, controller.handle.getViewport());
    element.dispatchEvent(
      new MouseEvent('dblclick', { clientX: 210, clientY: 320, cancelable: true }),
    );
    paint(performance.now() + 300);
    expect(controller.handle.getZoom()).toBe(1);
    expect(mineViewportToWorld(anchor, controller.handle.getViewport())).toEqual(original);
    element.dispatchEvent(
      new MouseEvent('dblclick', { clientX: 210, clientY: 320, shiftKey: true, cancelable: true }),
    );
    paint(performance.now() + 300);
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 0.5 });
  });
  it('pauses idle motion after one frozen frame and resumes on invalidation', () => {
    const { controller, props } = setup({ quality: 'high' });
    expect(frames.size).toBe(1);
    scene.render.mockClear();
    controller.update({ ...props, paused: true });
    paint(32);
    expect(scene.render).toHaveBeenCalledOnce();
    expect(scene.render.mock.lastCall?.[0].motion).toBe(false);
    expect(frames.size).toBe(0);
    paint(64);
    expect(scene.render).toHaveBeenCalledOnce();
    controller.update({ ...props, paused: false });
    expect(frames.size).toBe(1);
    paint(96);
    expect(scene.render.mock.lastCall?.[0].motion).toBe(true);
    expect(frames.size).toBe(1);
  });
  it('preserves zero viewport, maps extractor coordinates and disposes its handle', () => {
    const { controller, props } = setup();
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(controller.handle.flowToScreenPosition({ x: 100, y: 200 })).toEqual({ x: 110, y: 220 });
    expect(props.onReady).toHaveBeenCalledWith(controller.handle);
    controller.dispose();
    controllers = [];
    expect(props.onReady).toHaveBeenLastCalledWith(undefined);
    expect(scene.dispose).toHaveBeenCalledOnce();
    expect(frames.size).toBe(0);
  });
  it('zooms on ordinary scroll around the cursor and coalesces persistence', () => {
    const { controller, element, props } = setup();
    const anchor = { x: 137, y: 311 },
      original = mineViewportToWorld(anchor, controller.handle.getViewport());
    for (let index = 0; index < 12; index++)
      element.dispatchEvent(
        new WheelEvent('wheel', {
          deltaY: 10,
          clientX: anchor.x + 10,
          clientY: anchor.y + 20,
          cancelable: true,
        }),
      );
    expect(props.onViewportChange).not.toHaveBeenCalled();
    expect(controller.handle.getZoom()).toBeCloseTo(Math.pow(2, -0.24));
    const before = mineViewportToWorld(anchor, controller.handle.getViewport());
    expect(before.x).toBeCloseTo(original.x);
    expect(before.y).toBeCloseTo(original.y);
    element.dispatchEvent(
      new WheelEvent('wheel', {
        ctrlKey: true,
        deltaY: -100,
        clientX: anchor.x + 10,
        clientY: anchor.y + 20,
        cancelable: true,
      }),
    );
    const after = mineViewportToWorld(anchor, controller.handle.getViewport());
    expect(after.x).toBeCloseTo(before.x);
    expect(after.y).toBeCloseTo(before.y);
    vi.advanceTimersByTime(180);
    expect(props.onViewportChange).toHaveBeenCalledOnce();
  });
  it.each([
    { deltaMode: 0, deltaY: -100 },
    { deltaMode: 1, deltaY: -4 },
    { deltaMode: 2, deltaY: -0.2 },
  ])('keeps the original zoom sensitivity for wheel delta mode $deltaMode', (delta) => {
    const { controller, element } = setup();
    element.dispatchEvent(new WheelEvent('wheel', { ...delta, cancelable: true }));
    expect(controller.handle.getZoom()).toBeCloseTo(Math.pow(2, 0.2));
    element.dispatchEvent(new WheelEvent('wheel', { deltaY: -10000, cancelable: true }));
    expect(controller.handle.getZoom()).toBe(1.5);
    element.dispatchEvent(new WheelEvent('wheel', { deltaY: 10000, cancelable: true }));
    expect(controller.handle.getZoom()).toBe(0.1);
  });
  it('pans imperatively without reculling inside overscan, flushes at gesture end and suppresses node clicks', () => {
    const { controller, element, world, props, overlay } = setup();
    const initial = overlay.mock.calls.length;
    element.dispatchEvent(pointer('pointerdown', 1, 500, 400));
    element.dispatchEvent(pointer('pointermove', 1, 560, 430));
    paint();
    expect(overlay).toHaveBeenCalledTimes(initial);
    expect(world.style.transform).toContain('60px, 30px');
    element.dispatchEvent(pointer('pointerup', 1, 560, 430));
    expect(props.onViewportChange).toHaveBeenCalledOnce();
    const button = world.querySelector('button');
    if (!button) throw new Error('No node overlay');
    const click = vi.fn();
    button.addEventListener('click', click);
    button.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    expect(click).not.toHaveBeenCalled();
    expect(controller.handle.getViewport()).toEqual({ x: 60, y: 30, zoom: 1 });
  });
  it('preserves node clicks when pointer jitter stays below the pan threshold', () => {
    const { controller, element, world } = setup();
    const button = world.querySelector('button');
    if (!button) throw new Error('No node overlay');
    const click = vi.fn();
    button.addEventListener('click', click);
    button.dispatchEvent(pointer('pointerdown', 1, 110, 120));
    button.dispatchEvent(pointer('pointermove', 1, 114, 124));
    button.dispatchEvent(pointer('pointerup', 1, 114, 124));
    const clickEvent = new MouseEvent('click', { detail: 1, bubbles: true, cancelable: true });
    button.dispatchEvent(clickEvent);
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
    expect(click).toHaveBeenCalledOnce();
    expect(clickEvent.defaultPrevented).toBe(false);
  });
  it('does not suppress map controls after a drag and never activates a cancelled touch', () => {
    const { element, props } = setup();
    element.dispatchEvent(pointer('pointerdown', 1, 137, 147, 'touch'));
    element.dispatchEvent(pointer('pointercancel', 1, 137, 147, 'touch'));
    expect(props.onNodeActivate).not.toHaveBeenCalled();
    element.dispatchEvent(pointer('pointerdown', 2, 500, 400));
    element.dispatchEvent(pointer('pointermove', 2, 550, 400));
    element.dispatchEvent(pointer('pointerup', 2, 550, 400));
    const controls = document.createElement('div'),
      button = document.createElement('button'),
      click = vi.fn();
    controls.dataset.mineControls = '';
    controls.append(button);
    element.append(controls);
    button.addEventListener('click', click);
    button.dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
    expect(click).toHaveBeenCalledOnce();
  });
  it('supports a two-finger pinch with a stable world anchor and no chamber activation', () => {
    const { controller, element, props } = setup();
    const anchor = mineViewportToWorld({ x: 340, y: 230 }, controller.handle.getViewport());
    element.dispatchEvent(pointer('pointerdown', 1, 250, 250, 'touch'));
    element.dispatchEvent(pointer('pointerdown', 2, 450, 250, 'touch'));
    element.dispatchEvent(pointer('pointermove', 1, 200, 250, 'touch'));
    expect(controller.handle.getZoom()).toBeCloseTo(1.25);
    const current = mineViewportToWorld({ x: 315, y: 230 }, controller.handle.getViewport());
    expect(current.x).toBeCloseTo(anchor.x);
    expect(current.y).toBeCloseTo(anchor.y);
    element.dispatchEvent(pointer('pointerup', 1, 200, 250, 'touch'));
    element.dispatchEvent(pointer('pointerup', 2, 450, 250, 'touch'));
    expect(props.onNodeActivate).not.toHaveBeenCalled();
  });
  it('keeps overlays bounded over ten thousand nodes and activates an unmounted chamber', () => {
    const nodes = Array.from({ length: 10000 }, (_, index) =>
      makeNode(String(index), (index % 100) * 75, Math.floor(index / 100) * 75),
    );
    const { element, world, props, overlay } = setup({
      nodes,
      defaultViewport: { x: 0, y: 0, zoom: 0.1 },
    });
    expect(world.children.length).toBeLessThanOrEqual(4);
    expect(world.querySelector('[data-mine-node]')?.getAttribute('data-mine-node')).toBe('4053');
    element.dispatchEvent(pointer('pointerdown', 1, 12.75, 22.75));
    element.dispatchEvent(pointer('pointerup', 1, 12.75, 22.75));
    expect(props.onNodeActivate).toHaveBeenCalledWith(nodes[0]);
    for (const [ids] of overlay.mock.calls) expect(ids.length).toBeLessThanOrEqual(256);
  });
  it('pans continuously through empty space while keeping focus on the map', () => {
    const { controller, element, world } = setup({
      controllerActive: true,
      nodes: [makeNode('first', 100, 100), makeNode('distant', 20000, 100)],
    });
    world.querySelector('button')?.focus();
    for (let index = 0; index < 10; index++)
      expect(controller.analog({ moveX: 1, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 })).toBe(
        true,
      );
    expect(document.activeElement).toBe(element);
    expect(controller.handle.getViewport().x).toBeCloseTo(-76.8);
    expect(controller.handle.getViewport().y).toBe(0);
    expect(controller.analog({ moveX: 0, moveY: 1, scrollX: 0, scrollY: 0, elapsed: 40 })).toBe(
      true,
    );
    expect(controller.handle.getViewport().y).toBeCloseTo(-19.2);
    expect(document.activeElement).toBe(element);
    paint();
    expect(scene.render.mock.lastCall?.[0].pointer).toMatchObject({ active: true });
  });
  it('does not expose signal hints to overlays, hit testing or crosshair activation', () => {
    const { controller, element, world, props } = setup({
      controllerActive: true,
      nodes: [{ ...makeNode('hint', 372.5, 272.5), signal: true }, makeNode('real', 5000, 100)],
    });
    expect(world.querySelector('[data-mine-node="hint"]')).toBeNull();
    element.dispatchEvent(pointer('pointerdown', 1, 137, 147));
    element.dispatchEvent(pointer('pointerup', 1, 137, 147));
    expect(props.onNodeActivate).not.toHaveBeenCalled();
    controller.activate();
    expect(props.onNodeActivate).not.toHaveBeenCalled();
    controller.handle.setCenter(5027.5, 127.5);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenCalledWith(props.nodes[1]);
  });
  it('zooms about the crosshair and applies the world map dead zone and diagonal speed', () => {
    const { controller } = setup({
      controllerActive: true,
      defaultViewport: { x: 100, y: 70, zoom: 0.6 },
    });
    const original = controller.handle.getViewport();
    controller.analog({ moveX: 0.1, moveY: -0.1, scrollX: 0, scrollY: 0.1, elapsed: 16 });
    expect(controller.handle.getViewport()).toEqual(original);
    const center = { x: 400, y: 300 };
    const anchor = mineViewportToWorld(center, original);
    controller.analog({ moveX: 0, moveY: 0, scrollX: 0, scrollY: -1, elapsed: 16 });
    expect(controller.handle.getZoom()).toBeGreaterThan(original.zoom);
    const zoomed = controller.handle.getViewport();
    expect(mineViewportToWorld(center, zoomed).x).toBeCloseTo(anchor.x);
    expect(mineViewportToWorld(center, zoomed).y).toBeCloseTo(anchor.y);
    controller.analog({ moveX: 1, moveY: 1, scrollX: 0, scrollY: 0, elapsed: 16 });
    const moved = controller.handle.getViewport();
    expect(Math.hypot(moved.x - zoomed.x, moved.y - zoomed.y)).toBeCloseTo(7.68);
  });
  it('anchors controller lighting to the crosshair during panning and zooming, then restores the mouse light', () => {
    const { controller, element, props } = setup({ controllerActive: true });
    expect(scene.render.mock.lastCall?.[0].pointer).toMatchObject({ x: 400, y: 300, active: true });
    element.dispatchEvent(pointer('pointermove', 1, 110, 220));
    paint();
    expect(scene.render.mock.lastCall?.[0].pointer).toMatchObject({ x: 400, y: 300, active: true });
    controller.analog({ moveX: 1, moveY: -1, scrollX: 0, scrollY: -1, elapsed: 16 });
    paint();
    const center = mineViewportToWorld({ x: 400, y: 300 }, controller.handle.getViewport());
    expect(scene.render.mock.lastCall?.[0].pointer).toMatchObject({ ...center, active: true });
    controller.update({ ...props, controllerActive: false });
    paint();
    const mouse = mineViewportToWorld({ x: 100, y: 200 }, controller.handle.getViewport());
    expect(scene.render.mock.lastCall?.[0].pointer).toMatchObject({ ...mouse, active: true });
  });
  it('retargets the crosshair immediately and activates only the current unfinished chamber', () => {
    const first = makeNode('first', 372.5, 272.5);
    const second = makeNode('second', 472.5, 272.5);
    const { controller, props, cursorTarget } = setup({
      controllerActive: true,
      nodes: [first, second],
    });
    expect(cursorTarget).toHaveBeenLastCalledWith(first);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenLastCalledWith(first);
    controller.handle.setViewport({ x: -100, y: 0, zoom: 1 });
    expect(cursorTarget).toHaveBeenLastCalledWith(second);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenLastCalledWith(second);
    const completed = { ...second, reached: true };
    controller.update({ ...props, nodes: [first, completed] });
    expect(cursorTarget).toHaveBeenLastCalledWith(undefined);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenCalledTimes(2);
    controller.update({ ...props, paused: true });
    const viewport = controller.handle.getViewport();
    expect(controller.analog({ moveX: 1, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 })).toBe(
      false,
    );
    controller.activate();
    expect(controller.handle.getViewport()).toEqual(viewport);
    expect(props.onNodeActivate).toHaveBeenCalledTimes(2);
  });
  it('activates an installed extractor on a reached vein', () => {
    const vein = { ...makeNode('vein', 372.5, 272.5), reached: true, extracting: true };
    const { controller, props } = setup({ controllerActive: true, nodes: [vein] });
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenCalledWith(vein);
  });
  it('pins the crosshair target in the bounded overview overlay and clears it on mode changes', () => {
    const nodes = Array.from({ length: 10000 }, (_, index) =>
      makeNode(String(index), (index % 100) * 75, Math.floor(index / 100) * 75),
    );
    const { controller, props, world, cursorTarget } = setup({
      nodes,
      controllerActive: true,
      defaultViewport: { x: 0, y: 0, zoom: 0.1 },
    });
    controller.handle.setCenter(27.5, 27.5);
    expect(cursorTarget).toHaveBeenLastCalledWith(nodes[0]);
    expect(world.querySelector('[data-mine-node="0"]')).not.toBeNull();
    expect(world.children.length).toBeLessThanOrEqual(4);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenCalledWith(nodes[0]);
    controller.update({ ...props, controllerActive: false });
    expect(cursorTarget).toHaveBeenLastCalledWith(undefined);
    controller.activate();
    expect(props.onNodeActivate).toHaveBeenCalledOnce();
  });
  it('flushes pending changes through the old mine callback during a mine switch', () => {
    const { controller, props } = setup();
    const other = vi.fn();
    controller.handle.setViewport({ x: -150, y: -400, zoom: 0.5 });
    controller.update({ ...props, mineId: 'mine-b', onViewportChange: other });
    controller.dispose();
    controllers = [];
    expect(props.onViewportChange).toHaveBeenCalledWith({ x: -150, y: -400, zoom: 0.5 });
    expect(other).not.toHaveBeenCalled();
  });
  it('skips map work for equivalent visual props while retaining the latest activation callback', () => {
    const { controller, element, props } = setup();
    const renders = scene.render.mock.calls.length;
    const activate = vi.fn();
    const next = {
      ...props,
      nodes: props.nodes.map((node) => ({ ...node, position: { ...node.position } })),
      onNodeActivate: activate,
    };
    controller.update(next);
    paint();
    expect(scene.render).toHaveBeenCalledTimes(renders);
    element.dispatchEvent(pointer('pointerdown', 1, 137, 147));
    element.dispatchEvent(pointer('pointerup', 1, 137, 147));
    expect(activate).toHaveBeenCalledWith(next.nodes[0]);
    expect(props.onNodeActivate).not.toHaveBeenCalled();
  });
  it('stops idle animation at overview zoom while still drawing input and camera animations', () => {
    const { controller, element } = setup({
      quality: 'high',
      defaultViewport: { x: 0, y: 0, zoom: 0.1 },
    });
    expect(frames.size).toBe(0);
    const renders = scene.render.mock.calls.length;
    element.dispatchEvent(pointer('pointermove', 1, 300, 300));
    paint(32);
    expect(scene.render).toHaveBeenCalledTimes(renders + 1);
    expect(frames.size).toBe(0);
    controller.handle.setViewport({ x: -300, y: -300, zoom: 0.1 }, { duration: 250 });
    paint(performance.now() + 100);
    expect(frames.size).toBeGreaterThan(0);
    paint(performance.now() + 300);
    paint(performance.now() + 320);
    expect(frames.size).toBe(0);
  });
  it('continues a drag whose first movement leaves the map and ignores unrelated window moves', () => {
    const { controller, element, props } = setup();
    window.dispatchEvent(pointer('pointermove', 99, 100, 100));
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
    element.dispatchEvent(pointer('pointerdown', 1, 805, 400));
    window.dispatchEvent(pointer('pointermove', 1, 860, 430));
    window.dispatchEvent(pointer('pointerup', 1, 860, 430));
    expect(controller.handle.getViewport()).toEqual({ x: 55, y: 30, zoom: 1 });
    expect(props.onNodeActivate).not.toHaveBeenCalled();
    expect(props.onViewportChange).toHaveBeenCalledOnce();
    paint();
    expect(scene.render.mock.lastCall?.[0].pointer?.active).toBe(false);
  });
  it('does not resurrect viewport updates or timers through a disposed handle', () => {
    const { controller, props } = setup();
    controller.dispose();
    const viewport = controller.handle.getViewport();
    controller.handle.setCenter(5000, 5000, { duration: 500 });
    controller.handle.setViewport({ x: -300, y: -500, zoom: 0.5 });
    controller.zoomBy(1.2);
    vi.runAllTimers();
    expect(controller.handle.getViewport()).toEqual(viewport);
    expect(props.onViewportChange).not.toHaveBeenCalled();
    expect(frames.size).toBe(0);
  });
  it('pans controller focus clear of measured HUD panels without moving already visible nodes', () => {
    const { controller } = setup({ controllerActive: true });
    controller.focusNode('first');
    expect(controller.handle.getViewport()).toEqual({ x: 0, y: 0, zoom: 1 });
    const panel = document.createElement('div');
    panel.dataset.mineOccluder = '';
    panel.getBoundingClientRect = () => new DOMRect(25, 35, 210, 220);
    document.body.append(panel);
    controller.focusNode('first');
    expect(controller.handle.flowToScreenPosition({ x: 127.5, y: 127.5 })).toEqual({
      x: 410,
      y: 320,
    });
    const viewport = controller.handle.getViewport();
    controller.focusNode('first');
    expect(controller.handle.getViewport()).toEqual(viewport);
  });
});
