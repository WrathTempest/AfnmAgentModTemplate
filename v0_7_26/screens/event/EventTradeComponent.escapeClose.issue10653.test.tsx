// @vitest-environment jsdom
// Regression test for issue #10653: EventTradeComponent's GameDialog must
// register an Escape binding so Esc dismisses the trade shop, matching
// the MarketScreen wrapper behaviour.
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer } from '../../store';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';
// Side-effect import registers GameDialog into the mod registry.
import '../../mod/registerModComponents';
import {
  KeybindingContext,
  type KeybindingContextProps,
} from '../../components/hooks/keybinding/KeybindingContext';

interface CapturedScope {
  id: string;
  priority: number;
  bindings: Record<string, (e?: unknown) => void>;
}

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;

class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', StubResizeObserver);
  Element.prototype.getBoundingClientRect = function () {
    return {
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    } as DOMRect;
  };
});

afterEach(() => {
  Element.prototype.getBoundingClientRect = realGetBoundingClientRect;
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

vi.mock('../audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('./ShopComponent', () => ({
  ShopComponent: () => <div data-testid="shop-stub" />,
}));

vi.mock('../../util/translation', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../../util/translation')>();
  return {
    ...actual,
    t: (s: string) => s,
    tr: (s: string) => s,
  };
});

vi.mock('../../data/characters/characters', () => ({
  characterMap: {
    'formation-master': {
      name: 'formation-master',
      displayName: 'Formation Master',
      definitions: [
        {
          kind: 'neutral',
          shopInteraction: [
            {
              condition: '1',
              costMultiplier: 1,
              stock: {
                mundane: [
                  {
                    name: 'Sample Item',
                    displayName: 'Sample Item',
                    kind: 'material',
                    rarity: 'mundane',
                    realm: 'mundane',
                    stacks: 1,
                  },
                ],
                bodyForging: [],
                meridianOpening: [],
                qiCondensation: [],
                coreFormation: [],
                pillarCreation: [],
                lifeFlourishing: [],
                worldShaping: [],
                innerGenesis: [],
                soulAscension: [],
              },
            },
          ],
        },
      ],
    },
  },
}));

vi.mock('./useEventData', () => ({
  default: vi.fn(),
}));

import useEventData from './useEventData';
import EventTradeComponent from './EventTradeComponent';

const buildScopeCapture = () => {
  const scopes: CapturedScope[] = [];
  const keybindings: KeybindingContextProps = {
    registerScope: (priority, bindings) => {
      const id = `scope-${scopes.length}`;
      scopes.push({ id, priority, bindings });
      return id;
    },
    unregisterScope: (id) => {
      const idx = scopes.findIndex((s) => s.id === id);
      if (idx >= 0) scopes.splice(idx, 1);
    },
    printScopes: () => {},
  };
  return { scopes, keybindings };
};

const buildStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const installUseEventDataMock = (store: ReturnType<typeof buildStore>) => {
  vi.mocked(useEventData).mockImplementation(() => ({
    dispatch: store.dispatch,
    currentStep: {
      kind: 'tradeWithCharacter',
      character: 'formation-master',
    },
    player: store.getState().player.player,
    flags: {},
    eventData: store.getState().gameEvent,
    calendar: store.getState().calendar,
    inventory: store.getState().inventory,
    characters: {
      characterData: {
        'formation-master': { defIndex: 0, boughtShopStock: {} },
      },
    } as unknown as ReturnType<typeof buildStore>['getState'] extends () => infer S
      ? S extends { characters: infer C }
        ? C
        : never
      : never,
    breakthrough: store.getState().breakthrough,
    playtime: 0,
    expedition: store.getState().expedition,
    playSfx: () => {},
    analytics: {
      analyticsConsent: false,
      setAnalyticsConsent: () => {},
      addErrorEvent: () => {},
      addDesignEvent: () => {},
      addProgressionEvent: () => {},
      addDeathEvent: () => {},
      trackScreenView: () => {},
      trackScreenTime: () => {},
    },
    actions: {
      advanceEvent: () => store.dispatch({ type: 'event/advanceEvent' }),
      appendToHistory: () => store.dispatch({ type: 'noop' } as never),
      endEvent: () => store.dispatch({ type: 'noop' } as never),
      pickChoice: () => store.dispatch({ type: 'noop' } as never),
      setFlag: () => store.dispatch({ type: 'noop' } as never),
      addItem: () => store.dispatch({ type: 'noop' } as never),
      addItemBatch: () => store.dispatch({ type: 'noop' } as never),
      removeMoney: () => store.dispatch({ type: 'noop' } as never),
      markExplored: () => store.dispatch({ type: 'noop' } as never),
      addCraftingTechnique: () => store.dispatch({ type: 'noop' } as never),
      addTechnique: () => store.dispatch({ type: 'noop' } as never),
      markQuestEventComplete: () => store.dispatch({ type: 'noop' } as never),
    },
  }));
};

describe('EventTradeComponent Esc close (issue #10653)', () => {
  it('registers an Escape keybinding on the trade dialog so Esc dismisses the shop', () => {
    const store = buildStore();
    installUseEventDataMock(store);

    const { scopes, keybindings } = buildScopeCapture();

    render(
      createElement(
        Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
        { store },
        createElement(
          PlayerEntitiesProvider,
          null,
          createElement(
            KeybindingContext.Provider,
            { value: keybindings },
            createElement(EventTradeComponent),
          ),
        ),
      ),
    );

    const escapeScope = scopes.find((s) => typeof s.bindings.Escape === 'function');

    expect(
      escapeScope,
      'EventTradeComponent must register an Escape binding on its GameDialog wrapper so ' +
        'pressing Esc dismisses the trade screen (matches MarketScreen behaviour).',
    ).toBeDefined();
  });
});
