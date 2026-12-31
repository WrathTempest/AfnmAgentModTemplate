// @vitest-environment jsdom
import React, { useEffect } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReactFlow, { useReactFlow, useStoreApi } from 'reactflow';
import { applyWorldMapControllerInput } from './applyWorldMapControllerInput';

const cursor = { x: 640, y: 350 };
const idle = { moveX: 0, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 };

beforeEach(() => {
  vi.useFakeTimers();
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 1280, 800),
  );
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

async function map() {
  const captured: {
    store: ReturnType<typeof useStoreApi> | null;
    flow: ReturnType<typeof useReactFlow> | null;
  } = { store: null, flow: null };
  function Capture() {
    const store = useStoreApi();
    const flow = useReactFlow();
    useEffect(() => {
      captured.store = store;
      captured.flow = flow;
    }, [store, flow]);
    return null;
  }
  render(
    <ReactFlow nodes={[]} edges={[]} defaultViewport={{ x: 100, y: 70, zoom: 0.6 }}>
      <Capture />
    </ReactFlow>,
  );
  await act(async () => {});
  if (!captured.store || !captured.flow) throw new Error('Map not initialized');
  return { store: captured.store, flow: captured.flow };
}

describe('controller camera updates through React Flow', () => {
  it('uses resize-observed dimensions without reading layout and restores the mouse gesture extent', async () => {
    const { store, flow } = await map();
    store.setState({ width: 1280, height: 800 });
    const zoom = store.getState().d3Zoom;
    if (!zoom) throw new Error('Zoom not initialized');
    const extent = zoom.extent();
    const width = vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get');
    const height = vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get');
    act(() => {
      for (let frame = 0; frame < 180; frame++) {
        applyWorldMapControllerInput(store.getState(), { ...idle, moveX: 1, scrollY: -1 }, cursor);
      }
    });
    expect(width).not.toHaveBeenCalled();
    expect(height).not.toHaveBeenCalled();
    expect(zoom.extent()).toBe(extent);
    expect(flow.getViewport().zoom).toBeGreaterThan(0.6);
  });

  it('updates D3 and the live viewport in the same frame, once per held-stick step', async () => {
    const { store, flow } = await map();
    const initial = flow.getViewport();
    let updates = 0;
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.transform !== previous.transform) updates++;
    });
    act(() => {
      for (let frame = 1; frame <= 180; frame++) {
        expect(applyWorldMapControllerInput(store.getState(), { ...idle, moveX: 1 }, cursor)).toBe(
          true,
        );
        const expected = initial.x - frame * 7.68;
        expect(flow.getViewport().x).toBeCloseTo(expected);
        expect(store.getState().d3Selection?.property('__zoom')).toMatchObject({
          x: expect.closeTo(expected),
          y: initial.y,
          k: initial.zoom,
        });
      }
    });
    expect(updates).toBe(180);
    unsubscribe();
  });

  it('applies combined zoom and pan atomically and anchors zoom-only input at the cursor', async () => {
    const { store, flow } = await map();
    const before = flow.getViewport();
    act(() => {
      applyWorldMapControllerInput(store.getState(), { ...idle, scrollY: -1 }, cursor);
    });
    const zoomed = flow.getViewport();
    expect(zoomed.zoom).toBeGreaterThan(before.zoom);
    expect((cursor.x - zoomed.x) / zoomed.zoom).toBeCloseTo((cursor.x - before.x) / before.zoom);
    expect((cursor.y - zoomed.y) / zoomed.zoom).toBeCloseTo((cursor.y - before.y) / before.zoom);
    let updates = 0;
    const unsubscribe = store.subscribe((state, previous) => {
      if (state.transform !== previous.transform) updates++;
    });
    act(() => {
      applyWorldMapControllerInput(store.getState(), { ...idle, moveX: 1, scrollY: -1 }, cursor);
    });
    expect(updates).toBe(1);
    unsubscribe();
  });

  it('interrupts a pending camera animation and leaves idle input without queued transitions', async () => {
    const { store, flow } = await map();
    act(() => {
      flow.setViewport({ x: 2000, y: 1000, zoom: 1 }, { duration: 500 });
      applyWorldMapControllerInput(store.getState(), { ...idle, moveX: 1 }, cursor);
    });
    const stopped = flow.getViewport();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(1000);
    });
    expect(flow.getViewport()).toEqual(stopped);
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);
    act(() => {
      applyWorldMapControllerInput(store.getState(), idle, cursor);
    });
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });
});
