// @vitest-environment jsdom
import React, { useContext, useEffect } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import ReactFlow, { useStoreApi } from 'reactflow';
import type { ControllerElementActions } from '../../components/controller/controllerTypes';
import { WorldMapController } from './WorldMapController';
import { ControllerContext } from '../../components/controller/ControllerContext';
import type { GameLocation } from '../../types/location';

const actions = vi.hoisted((): { current?: ControllerElementActions; renders: number } => ({
  renders: 0,
}));
vi.mock('../../components/controller/useControllerActions', () => ({
  useControllerActions: (_ref: unknown, value: ControllerElementActions) => {
    actions.renders++;
    actions.current = value;
  },
}));
vi.mock('../../data/locations/locations', () => ({ locationMap: {} }));
vi.mock('../../util/translation', () => ({ t: (text: string) => text }));
vi.mock('react-redux', () => ({ useDispatch: () => vi.fn() }));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  actions.current = undefined;
  actions.renders = 0;
  document.body.replaceChildren();
});

it('hit tests camera updates without rerendering unchanged targets and highlights remounted markers', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const location: GameLocation = {
    name: 'Here',
    description: '',
    image: '',
    icon: '',
    screenEffect: 'sun',
    music: 'Ascending',
    ambience: 'Wind',
    position: { x: 15, y: 15 },
    size: 'tiny',
    unlocks: [],
  };
  const element = document.createElement('div');
  const marker = document.createElement('div');
  marker.className = 'react-flow__node-location';
  marker.dataset.id = location.name;
  element.append(marker);
  document.body.append(element);
  const captured: { store?: ReturnType<typeof useStoreApi> } = {};
  const openQuickAccess = vi.fn();
  function Capture() {
    const store = useStoreApi();
    const context = useContext(ControllerContext);
    useEffect(() => {
      captured.store = store;
      store.setState({ width: 100, height: 100 });
    }, [store]);
    return (
      <ControllerContext.Provider value={{ ...context, active: true }}>
        <WorldMapController
          mapRef={{ current: element }}
          locations={[location]}
          disabled={false}
          onQuickAccess={openQuickAccess}
        />
      </ControllerContext.Provider>
    );
  }
  render(
    <ReactFlow nodes={[]} edges={[]} defaultViewport={{ x: 0, y: 0, zoom: 1 }}>
      <Capture />
    </ReactFlow>,
  );
  await act(async () => {});
  const store = captured.store;
  if (!store) throw new Error('Map not initialized');
  expect(marker.dataset.controllerMapTarget).toBe('true');
  expect(actions.current?.confirm).toBeDefined();
  const renders = actions.renders;
  const queries = vi.spyOn(element, 'querySelectorAll');
  for (let frame = 1; frame <= 30; frame++) {
    act(() => store.setState({ transform: [frame, 0, 1] }));
  }
  expect(actions.renders).toBe(renders);
  expect(queries).not.toHaveBeenCalled();
  const replacement = marker.cloneNode();
  if (!(replacement instanceof HTMLElement)) throw new Error('Invalid marker');
  replacement.removeAttribute('data-controller-map-target');
  marker.replaceWith(replacement);
  act(() => store.setState({ nodeInternals: new Map(store.getState().nodeInternals) }));
  expect(replacement.dataset.controllerMapTarget).toBe('true');
  act(() => store.setState({ transform: [1000, 0, 1] }));
  expect(replacement.hasAttribute('data-controller-map-target')).toBe(false);
  expect(actions.current?.confirm).toBeUndefined();
  expect(actions.current?.alternate?.label).toBe('Quick Access');
  actions.current?.alternate?.run();
  expect(openQuickAccess).toHaveBeenCalledOnce();
});

it('uses the live map dimensions for controller zoom without measuring layout, including after a resize', async () => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      observe() {}
      disconnect() {}
    },
  );
  const element = document.createElement('div');
  const width = vi.fn(() => {
    throw new Error('Forced layout read');
  });
  const height = vi.fn(() => {
    throw new Error('Forced layout read');
  });
  Object.defineProperty(element, 'clientWidth', { get: width });
  Object.defineProperty(element, 'clientHeight', { get: height });
  const captured: { store?: ReturnType<typeof useStoreApi> } = {};
  function Capture() {
    const store = useStoreApi();
    useEffect(() => {
      captured.store = store;
    }, [store]);
    return null;
  }
  const renderMap = (disabled: boolean) => (
    <ReactFlow nodes={[]} edges={[]} defaultViewport={{ x: 100, y: 70, zoom: 0.6 }}>
      <Capture />
      <WorldMapController
        mapRef={{ current: element }}
        locations={[]}
        disabled={disabled}
        onQuickAccess={vi.fn()}
      />
    </ReactFlow>
  );
  const { rerender } = render(renderMap(false));
  await act(async () => {});
  const store = captured.store;
  if (!store) throw new Error('Map not initialized');
  for (const [mapWidth, mapHeight] of [
    [1280, 800],
    [800, 600],
  ]) {
    act(() => {
      store.setState({ width: mapWidth, height: mapHeight });
    });
    const before = store.getState().transform;
    act(() => {
      const analog = actions.current?.analog;
      if (!analog) throw new Error('Controller not registered');
      expect(analog({ moveX: 0, moveY: 0, scrollX: 0, scrollY: -1, elapsed: 16 })).toBe(true);
    });
    const after = store.getState().transform;
    expect(after[2]).toBeGreaterThan(before[2]);
    expect((mapWidth / 2 - after[0]) / after[2]).toBeCloseTo(
      (mapWidth / 2 - before[0]) / before[2],
    );
    expect((mapHeight / 2 - after[1]) / after[2]).toBeCloseTo(
      (mapHeight / 2 - before[1]) / before[2],
    );
  }
  expect(width).not.toHaveBeenCalled();
  expect(height).not.toHaveBeenCalled();
  expect(actions.current?.alternate).toBeDefined();
  rerender(renderMap(true));
  expect(actions.current?.alternate).toBeUndefined();
});
