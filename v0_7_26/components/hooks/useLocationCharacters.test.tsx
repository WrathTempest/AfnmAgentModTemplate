// @vitest-environment jsdom
import React, { type PropsWithChildren } from 'react';
import { cleanup, renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, expect, it, vi } from 'vitest';
import { rootReducer } from '../../store';
import { createInitialSectState } from '../../store/slices/sectSlice';
import { useLocationCharacters } from './useLocationCharacters';
import * as sectCharacters from '../../util/sectWorldCharacters';
import { invalidatePlayerEntityCaches } from '../../util/playerEntityCacheRevision';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('reuses generated map definitions across flag changes and remounts, then refreshes after registry changes', () => {
  const initial = rootReducer(undefined, { type: 'test' });
  const sect = structuredClone(createInitialSectState());
  const store = configureStore({
    reducer: rootReducer,
    preloadedState: { ...initial, sect },
    middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
  });
  const build = vi.spyOn(sectCharacters, 'buildGeneratedSectCharacter');
  function Wrapper({ children }: PropsWithChildren) {
    return <Provider store={store}>{children}</Provider>;
  }
  const view = renderHook(({ signature }) => useLocationCharacters({}, signature), {
    initialProps: { signature: '{}' },
    wrapper: Wrapper,
  });
  const count = sect.worldDisciples?.filter((world) => world.location).length ?? 0;
  expect(count).toBeGreaterThan(0);
  expect(build).toHaveBeenCalledTimes(count);
  view.rerender({ signature: '{"unrelated":1}' });
  expect(build).toHaveBeenCalledTimes(count);
  view.unmount();
  const second = renderHook(() => useLocationCharacters({}, '{}'), { wrapper: Wrapper });
  expect(build).toHaveBeenCalledTimes(count);
  invalidatePlayerEntityCaches();
  second.rerender();
  expect(build).toHaveBeenCalledTimes(count * 2);
});

it('refreshes a generated map definition when its immutable roster inputs change', () => {
  const initial = rootReducer(undefined, { type: 'test' });
  const sect = structuredClone(createInitialSectState());
  const build = vi.spyOn(sectCharacters, 'buildGeneratedSectCharacter');
  const createStore = (state = sect) =>
    configureStore({
      reducer: rootReducer,
      preloadedState: { ...initial, sect: state },
      middleware: (getDefault) => getDefault({ serializableCheck: false, immutableCheck: false }),
    });
  let store = createStore();
  function Wrapper({ children }: PropsWithChildren) {
    return <Provider store={store}>{children}</Provider>;
  }
  const first = renderHook(() => useLocationCharacters({}, '{}'), { wrapper: Wrapper });
  const count = build.mock.calls.length;
  expect(count).toBeGreaterThan(0);
  first.unmount();
  // Encounter cooldowns do not change a character's presentation definition.
  store = createStore({
    ...sect,
    worldDisciples: sect.worldDisciples?.map((world) => ({
      ...world,
      sparCooldown: world.sparCooldown + 1,
    })),
  });
  const unchanged = renderHook(() => useLocationCharacters({}, '{}'), { wrapper: Wrapper });
  expect(build).toHaveBeenCalledTimes(count);
  unchanged.unmount();
  store = createStore(structuredClone(sect));
  renderHook(() => useLocationCharacters({}, '{}'), { wrapper: Wrapper });
  expect(build).toHaveBeenCalledTimes(count * 2);
});
