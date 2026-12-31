// @vitest-environment jsdom
/** Regression test for issue #9369: pins that the compress button is hidden
 *  when state.screen.screen has moved past 'altar' during the fade. */

import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { CompressionAltarScreen } from './CompressionAltarScreen';
import { coreDemonPill } from '../../data/items/breakthrough/coreDemonPill';
import { addItem } from '../../store/slices/inventorySlice';
import { setInHouse, setActiveAltarHouse } from '../../store/slices/houseSlice';
import { navigate } from '../../store/slices/screenSlice';
import { changeCurrentLocation } from '../../store/slices/locationSlice';

vi.mock('../../components/mui/GameButton', () => ({
  GameButton: ({
    children,
    disabled,
  }: {
    children?: React.ReactNode;
    disabled?: boolean;
  }) => <button disabled={disabled}>{children}</button>,
}));

vi.mock('../../components/game/GameDialog', () => ({
  GameDialog: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../components/game/PlayerComponent', () => ({
  default: () => null,
}));

vi.mock('../../components/mui/BackgroundImage', () => ({
  default: () => null,
  BackgroundImageVisual: () => null,
}));

vi.mock('../../components/mui/ArcLayout', () => ({
  ArcLayout: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../components/game/ItemComponent', () => ({
  default: () => null,
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../components/tooltip/BuffTooltip', () => ({
  BuffTooltip: () => null,
}));

vi.mock('../../components/tooltip/ItemTooltip', () => ({
  ItemTooltip: () => null,
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../components/tooltip/TooltipLine', () => ({
  TooltipLine: ({ children }: { children?: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '{}' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '{}' }),
}));

vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function () {
    return {
      x: 0, y: 0, top: 0, left: 0, bottom: 0, right: 0, width: 100, height: 100,
      toJSON: () => ({}),
    } as DOMRect;
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
});

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const seedInventoryAndPlayer = (store: ReturnType<typeof buildStore>) => {
  store.dispatch(addItem({ name: coreDemonPill.name, stacks: 1 }));
  store.dispatch({
    type: 'player/updatePlayerState',
    payload: {
      player: {
        realm: 'coreFormation',
        injured: false,
        stances: [{ name: 'test-stance', techniques: [] }],
      },
      knownManuals: [],
      numStancesSeen: 0,
    },
  });
};

const compressButtons = () =>
  Array.from(document.querySelectorAll('button')).filter((b) =>
    (b.textContent ?? '').includes('Attempt Compression'),
  );

describe('CompressionAltarScreen, stale render guard (issue #9369)', () => {
  it('hides the compress button while the router is transitioning away from the altar screen', () => {
    const store = buildStore();
    store.dispatch(navigate('altar'));
    store.dispatch(setInHouse(true));
    store.dispatch(setActiveAltarHouse('someHouse'));
    store.dispatch(changeCurrentLocation('First Mountain'));
    seedInventoryAndPlayer(store);

    const { unmount } = render(
      <Provider store={store}>
        <CompressionAltarScreen />
      </Provider>,
    );
    expect(compressButtons().length).toBeGreaterThan(0);
    unmount();

    store.dispatch(navigate('location'));
    store.dispatch(setActiveAltarHouse(undefined));

    render(
      <Provider store={store}>
        <CompressionAltarScreen />
      </Provider>,
    );

    expect(compressButtons()).toHaveLength(0);
  });

  it('still renders the compress button when in house mode and the screen is still altar', () => {
    const store = buildStore();
    store.dispatch(navigate('altar'));
    store.dispatch(setInHouse(true));
    store.dispatch(setActiveAltarHouse('someHouse'));
    store.dispatch(changeCurrentLocation('First Mountain'));
    seedInventoryAndPlayer(store);

    render(
      <Provider store={store}>
        <CompressionAltarScreen />
      </Provider>,
    );

    expect(compressButtons().length).toBeGreaterThan(0);
  });
});