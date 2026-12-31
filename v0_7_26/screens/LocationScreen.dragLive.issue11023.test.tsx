// @vitest-environment jsdom
// Location screen placement now uses image-relative coordinates; authoring is in the world-map editor.
import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../store';
import { navigate } from '../store/slices/screenSlice';
import { LocationScreen } from './LocationScreen';
import { nineMountainSect } from '../data/locations/sect/nineMountainSect';
import { locationScenePositions } from '../../world-map-editor/shared/locationScene';

vi.mock('../components/audio/usePlaySfx', () => ({ usePlaySfx: () => () => {} }));
vi.mock('../components/hooks/useDiscordPresence', () => ({ useDiscordPresence: () => {} }));
vi.mock('../components/audio/AudioManagerContext', () => ({
  SfxManagerContext: React.createContext({ playSfx: () => {} }),
}));
vi.mock('./expedition/ExpeditionTeamsDisplay', () => ({ ExpeditionTeamsDisplay: () => null }));
vi.mock('./location/LocationQuestButton', () => ({ LocationQuestButton: () => null }));
vi.mock('../components/game/PlayerComponent', () => ({ default: () => null }));
vi.mock('../components/mui/BackgroundImage', () => ({ default: () => null }));
vi.mock('../components/effects/TwinkleStars', () => ({ default: () => null }));
vi.mock('../components/game/LocationCharacterList', () => ({ default: () => null }));
vi.mock('../components/game/MonthEndDialog', () => ({ MonthEndDialog: () => null }));
vi.mock('../components/game/DemoCompleteDialog', () => ({ DemoCompleteDialog: () => null }));
vi.mock('../components/game/GameDialog', () => ({ GameDialog: () => null }));
vi.mock('./location/ServiceEmblem', () => ({ ServiceEmblem: () => null }));

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

afterEach(() => {
  cleanup();
});

describe('LocationScreen image-relative layout', () => {
  it('keeps building coordinates stable when the viewport changes', () => {
    const store = makeStore();
    store.dispatch(navigate('location'));
    const { container } = render(
      <Provider store={store}>
        <LocationScreen />
      </Provider>,
    );
    const target = container.querySelector<HTMLElement>('.location-building-tile');
    expect(target).not.toBeNull();
    if (!target) throw new Error('No location building rendered');
    const original = getComputedStyle(target);
    const left = original.left,
      top = original.top;
    expect(left).toMatch(/%$/);
    expect(top).toMatch(/%$/);
    act(() => {
      window.dispatchEvent(new Event('resize'));
    });
    expect(getComputedStyle(target).left).toBe(left);
    expect(getComputedStyle(target).top).toBe(top);

    fireEvent.mouseDown(target, { clientX: 100, clientY: 100, button: 0 });

    act(() => {
      window.dispatchEvent(new MouseEvent('mousemove', { clientX: 150, clientY: 130 }));
      window.dispatchEvent(new MouseEvent('mouseup', { clientX: 150, clientY: 130 }));
    });
    expect(getComputedStyle(target).left).toBe(left);
    expect(getComputedStyle(target).top).toBe(top);
  });
  it('renders every custom building using saved coordinates or the seeded fallback', () => {
    const original = nineMountainSect.buildings;
    const base = original ?? [];
    nineMountainSect.buildings = [
      ...base,
      {
        kind: 'custom',
        name: 'Saved building',
        icon: '',
        condition: '1',
        eventSteps: [],
        position: { x: 0.23, y: 0.61 },
      },
      { kind: 'custom', name: 'Seeded building', icon: '', condition: '1', eventSteps: [] },
    ];
    try {
      const expected = locationScenePositions(nineMountainSect.name, nineMountainSect.buildings);
      const store = makeStore();
      store.dispatch(navigate('location'));
      const { container } = render(
        <Provider store={store}>
          <LocationScreen />
        </Provider>,
      );
      for (const index of [base.length, base.length + 1]) {
        const tile = container.querySelector<HTMLElement>(`[data-building-id="custom-${index}"]`);
        expect(tile).not.toBeNull();
        if (!tile) throw new Error('Custom building was omitted');
        expect(parseFloat(getComputedStyle(tile).left)).toBeCloseTo(expected[index].x * 100);
        expect(parseFloat(getComputedStyle(tile).top)).toBeCloseTo(expected[index].y * 100);
      }
    } finally {
      nineMountainSect.buildings = original;
    }
  });
});
