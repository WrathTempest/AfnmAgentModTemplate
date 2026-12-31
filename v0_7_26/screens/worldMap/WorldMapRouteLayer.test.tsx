// @vitest-environment jsdom
import React, { useEffect } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { ReactFlowProvider, useStoreApi, type Edge, type Node } from 'reactflow';
import { WorldMapRouteLayer } from './WorldMapRouteLayer';

const context = {
  resetTransform: vi.fn(),
  setTransform: vi.fn(),
  clearRect: vi.fn(),
  setLineDash: vi.fn(),
  stroke: vi.fn(),
  lineDashOffset: 0,
} satisfies Partial<CanvasRenderingContext2D>;
const curves = vi.fn();
const callbacks = new Map<number, FrameRequestCallback>();
let nextFrame = 0;
let originalContext: PropertyDescriptor | undefined;
let store: ReturnType<typeof useStoreApi>;

beforeEach(() => {
  vi.clearAllMocks();
  callbacks.clear();
  originalContext = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext');
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value: () => context,
  });
  vi.stubGlobal(
    'Path2D',
    class {
      constructor(data: string) {
        curves(data);
      }
    },
  );
  vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
    callbacks.set(++nextFrame, callback);
    return nextFrame;
  });
  vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => callbacks.delete(id));
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  if (originalContext)
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', originalContext);
});

function frame(time: number) {
  const pending = [...callbacks.values()];
  callbacks.clear();
  act(() => {
    for (const callback of pending) callback(time);
  });
}

function scene(current: 'source' | 'target' | undefined = undefined) {
  const edges: Edge[] = [{ id: 'route', source: 'source', target: 'target' }];
  function Scene() {
    const api = useStoreApi();
    useEffect(() => {
      store = api;
    }, [api]);
    return <WorldMapRouteLayer edges={edges} />;
  }
  const view = render(
    <ReactFlowProvider>
      <Scene />
    </ReactFlowProvider>,
  );
  const nodes: Node<{ isCurrent: boolean }>[] = ['source', 'target'].map((id, index) => ({
    id,
    position: { x: index * 100000, y: 0 },
    positionAbsolute: { x: index * 100000, y: 0 },
    width: 130,
    height: 130,
    data: { isCurrent: id === current },
  }));
  const root = document.createElement('div');
  act(() =>
    store.setState({
      nodeInternals: new Map(nodes.map((node) => [node.id, node])),
      width: 1366,
      height: 853,
      transform: [0, 0, 0.25],
      domNode: root,
    }),
  );
  return { view, root };
}

it('bounds raster size to the screen and reuses curves while panning', () => {
  const { view } = scene();
  frame(100);
  const canvas = view.container.querySelector('canvas');
  expect(canvas?.width).toBe(Math.round(1366 * Math.min(devicePixelRatio, 2)));
  expect(canvas?.height).toBe(Math.round(853 * Math.min(devicePixelRatio, 2)));
  expect(curves).toHaveBeenCalledTimes(1);
  act(() => store.setState({ transform: [120, -80, 0.5] }));
  frame(120);
  expect(curves).toHaveBeenCalledTimes(1);
  const ratio = Math.min(devicePixelRatio, 2);
  expect(context.setTransform).toHaveBeenLastCalledWith(
    ratio * 0.5,
    0,
    0,
    ratio * 0.5,
    ratio * 120,
    ratio * -80,
  );
  expect(context.stroke).toHaveBeenCalledTimes(4);
  frame(200);
  expect(context.stroke).toHaveBeenCalledTimes(4);
});

it.each(['source', 'target'] as const)(
  'flows away from the current %s and pauses during camera motion',
  (current) => {
    const { root } = scene(current);
    frame(100);
    const initial = context.lineDashOffset;
    frame(150);
    expect(Math.sign(context.lineDashOffset - initial)).toBe(current === 'source' ? -1 : 1);
    root.setAttribute('data-map-camera-moving', 'true');
    const paused = context.lineDashOffset;
    act(() => store.setState({ transform: [10, 20, 0.25] }));
    frame(200);
    expect(context.lineDashOffset).toBe(paused);
    const strokes = context.stroke.mock.calls.length;
    frame(250);
    expect(context.stroke).toHaveBeenCalledTimes(strokes);
    root.removeAttribute('data-map-camera-moving');
    frame(300);
    expect(context.lineDashOffset).not.toBe(paused);
  },
);

it('drops hidden routes and stops scheduled work on unmount', () => {
  const { view } = scene();
  frame(100);
  act(() =>
    store.setState({
      nodeInternals: new Map(
        [...store.getState().nodeInternals].map(([id, node]) => [id, { ...node, hidden: true }]),
      ),
    }),
  );
  frame(150);
  expect(context.clearRect).toHaveBeenCalledTimes(2);
  expect(context.stroke).toHaveBeenCalledTimes(2);
  view.unmount();
  expect(callbacks.size).toBe(0);
});
