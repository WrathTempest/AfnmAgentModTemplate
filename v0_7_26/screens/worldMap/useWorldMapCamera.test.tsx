// @vitest-environment jsdom
import React, { useLayoutEffect } from 'react';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ReactFlow, { useReactFlow, useStoreApi, type Node } from 'reactflow';
import type { GameLocation } from '../../types/location';
import { getLocationCenter } from '../../util/getLocationSize';
import { useWorldMapCamera } from './useWorldMapCamera';
import { getMapCursorTarget } from './worldMapControllerMath';
import { applyWorldMapControllerInput } from './applyWorldMapControllerInput';

type Location = Pick<GameLocation, 'name' | 'position' | 'size'>;
const home: Location = { name: 'Home', position: { x: 100, y: 200 }, size: 'large' };
const destination: Location = { name: 'Destination', position: { x: 900, y: 600 }, size: 'tiny' };
const playerFitNodes: Node[] = [{ id: home.name, position: home.position, data: {} }];
const cursor = { x: 640, y: 400 };

beforeEach(() => {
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
});

async function fixture(controllerActive = true) {
  const captured: {
    flow: ReturnType<typeof useReactFlow> | null;
    store: ReturnType<typeof useStoreApi> | null;
  } = { flow: null, store: null };

  function Camera({ location, active }: { location: Location; active: boolean }) {
    const flow = useReactFlow();
    const store = useStoreApi();
    useLayoutEffect(() => {
      store.setState({ width: 1280, height: 800 });
      captured.flow = flow;
      captured.store = store;
    }, [flow, store]);
    const center = getLocationCenter(location);
    useWorldMapCamera(
      flow,
      playerFitNodes,
      location,
      { x: center.x - 50, y: location.position.y - 50 },
      active,
    );
    return null;
  }

  function Scene({ location = home, active = controllerActive, open = true }) {
    return open ? (
      <ReactFlow nodes={[]} edges={[]} defaultViewport={{ x: -900, y: -700, zoom: 0.6 }}>
        <Camera location={location} active={active} />
      </ReactFlow>
    ) : null;
  }

  const view = render(<Scene />);
  await act(async () => {});
  if (!captured.flow || !captured.store) throw new Error('Map not initialized');
  return { ...view, captured, flow: captured.flow, store: captured.store, Scene };
}

function expectCentered(flow: ReturnType<typeof useReactFlow>, location: Location) {
  const viewport = flow.getViewport();
  const center = getLocationCenter(location);
  expect(center.x * viewport.zoom + viewport.x).toBeCloseTo(cursor.x);
  expect(center.y * viewport.zoom + viewport.y).toBeCloseTo(cursor.y);
  expect(getMapCursorTarget([location], viewport, cursor)).toBe(location.name);
  expect(viewport.zoom).toBe(0.6);
}

describe('world map camera with a controller', () => {
  it('centers the location on opening and after returning from inside a location', async () => {
    const { rerender, captured, flow, Scene } = await fixture();
    await waitFor(() => expectCentered(flow, home));
    rerender(<Scene open={false} />);
    rerender(<Scene />);
    await waitFor(() => {
      if (!captured.flow) throw new Error('Map not initialized');
      expectCentered(captured.flow, home);
    });
  });

  it('centers the destination after travel and keeps that viewport when movement resumes', async () => {
    const { rerender, flow, store, Scene } = await fixture();
    await waitFor(() => expectCentered(flow, home));
    rerender(<Scene location={destination} />);
    await waitFor(() => expectCentered(flow, destination));
    const before = flow.getViewport();
    act(() => {
      applyWorldMapControllerInput(
        store.getState(),
        { moveX: 1, moveY: 0, scrollX: 0, scrollY: 0, elapsed: 16 },
        cursor,
      );
    });
    expect(flow.getViewport()).toEqual({ ...before, x: expect.closeTo(before.x - 7.68) });
    const moved = flow.getViewport();
    rerender(<Scene location={destination} />);
    expect(flow.getViewport()).toEqual(moved);
  });

  it('centers the location when switching from mouse input to a controller', async () => {
    const { rerender, flow, Scene } = await fixture(false);
    rerender(<Scene active />);
    await waitFor(() => expectCentered(flow, home));
  });

  it('keeps the player icon centered during mouse travel', async () => {
    const { rerender, flow, Scene } = await fixture(false);
    rerender(<Scene location={destination} active={false} />);
    await waitFor(() => {
      const viewport = flow.getViewport();
      const center = getLocationCenter(destination);
      expect(center.x * viewport.zoom + viewport.x).toBeCloseTo(cursor.x);
      expect(destination.position.y * viewport.zoom + viewport.y).toBeCloseTo(cursor.y);
      expect(viewport.zoom).toBe(0.6);
    });
  });
});
