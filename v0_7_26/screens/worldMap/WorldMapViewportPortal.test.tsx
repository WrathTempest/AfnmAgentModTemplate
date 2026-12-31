// @vitest-environment jsdom
import React, { useSyncExternalStore } from 'react';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { WorldMapViewportPortal } from './WorldMapViewportPortal';

interface State {
  domNode: HTMLElement | null;
  transform: number[];
}
const store = vi.hoisted(() => {
  const state: State = { domNode: null, transform: [0, 0, 1] };
  return { state, listeners: new Set<() => void>() };
});
vi.mock('reactflow', () => ({
  useStore: (selector: (state: State) => HTMLElement | null | undefined) =>
    useSyncExternalStore(
      (listener) => {
        store.listeners.add(listener);
        return () => {
          store.listeners.delete(listener);
        };
      },
      () => selector(store.state),
    ),
}));
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  store.listeners.clear();
});

it('shares the viewport lookup across actor portals and reacquires a replaced viewport', () => {
  const root = document.createElement('div');
  const viewport = document.createElement('div');
  viewport.className = 'react-flow__viewport';
  root.append(viewport);
  document.body.append(root);
  store.state = { domNode: root, transform: [0, 0, 1] };
  const query = vi.spyOn(root, 'querySelector');
  render(
    <>
      <WorldMapViewportPortal>
        <span>Player</span>
      </WorldMapViewportPortal>
      <WorldMapViewportPortal>
        <span>Followers</span>
      </WorldMapViewportPortal>
    </>,
  );
  for (let index = 0; index < 120; index++)
    act(() => {
      store.state = { ...store.state, transform: [index, 0, 1] };
      for (const listener of store.listeners) listener();
    });
  expect(query).toHaveBeenCalledOnce();
  expect(viewport.textContent).toBe('PlayerFollowers');
  const replacement = document.createElement('div');
  replacement.className = 'react-flow__viewport';
  act(() => {
    viewport.replaceWith(replacement);
    for (const listener of store.listeners) listener();
  });
  expect(query).toHaveBeenCalledTimes(2);
  expect(replacement.textContent).toBe('PlayerFollowers');
});
