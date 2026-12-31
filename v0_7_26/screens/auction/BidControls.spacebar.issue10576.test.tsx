// @vitest-environment jsdom
// Regression test for issue #10576: spacebar no longer activates the bid button.
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore, type AnyAction, type Middleware } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../../store';
import inventoryReducer from '../../store/slices/inventorySlice';
import playerReducer from '../../store/slices/playerSlice';
import gameDataReducer from '../../store/slices/gameDataSlice';
import breakthroughReducer from '../../store/slices/breakthroughSlice';
import locationReducer from '../../store/slices/locationSlice';
import auctionReducer, { playerBid, setPlayerBowOut } from '../../store/slices/auctionSlice';
import { BidControls } from './BidControls';
import { KeybindingContext } from '../../components/hooks/keybinding/KeybindingContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { VolumeManagerContext } from '../../components/audio/AudioManagerContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { GameDialogDepthContext } from '../../components/game/GameDialogDepthContext';
import type { AuctionItem } from '../../types/auction';

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '{}' }),
}));

vi.mock('../../util/hasRegisteredCss', () => ({
  registerAnimationProperties: () => {},
}));

vi.mock('../../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/tooltip/GameTooltipBox', () => ({
  GameTooltipBox: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../../components/game/AuctionAbilityComponent', () => ({
  AuctionAbilityComponent: () => null,
}));

vi.mock('../../components/tooltip/AuctionResourceTooltip', () => ({
  AuctionResourceTooltip: () => null,
}));

const auctionItem: AuctionItem = {
  item: { name: 'TestItem', stacks: 1 },
  fullPrice: 100,
  startPrice: 100,
  step: 1,
  currentPrice: 100,
};

const buildAuctionState = (needsPlayerSellSelection = false): RootState['auction'] => ({
  lastBidder: -1,
  itemIndex: 0,
  playerIn: true,
  characterIn: [true],
  startPlayerFunds: 0,
  bidPower: 0,
  doneBidSkill: false,
  resources: {},
  wonItems: [],
  playerItemsSold: [],
  totalPlayerSales: 0,
  needsPlayerSellSelection,
  auction: {
    characters: [
      {
        character: {
          name: 'TestChar',
          allegiance: 'TestAllegiance',
          image: 'test.png',
          funds: { min: 0, max: 0 },
          minSpend: 0,
          maxSpend: 0,
          opener: { none: [], low: [], medium: [], high: [] },
          bowOut: [],
          bid: [],
        },
        startFunds: 0,
        remainingFunds: 0,
        bidDesirePenalty: 0,
        abilityDesirePenalty: 0,
      },
    ],
    items: [auctionItem],
  },
});

interface RegisteredScope {
  id: string;
  priority: number;
  bindings: Record<string, () => void>;
  disableSpaceOverride: boolean;
}

const noop = () => {};

const makeStore = (preloadedAuction: RootState['auction']) => {
  const dispatched: AnyAction[] = [];
  const spy: Middleware = () => (next) => (action) => {
    dispatched.push(action as AnyAction);
    return next(action);
  };

  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const inventorySliceInitial = inventoryReducer(undefined, { type: '@@INIT' } as never);
  const gameDataSliceInitial = gameDataReducer(undefined, { type: '@@INIT' } as never);
  const breakthroughSliceInitial = breakthroughReducer(undefined, { type: '@@INIT' } as never);
  const locationSliceInitial = locationReducer(undefined, { type: '@@INIT' } as never);
  const auctionSliceInitial = auctionReducer(undefined, { type: '@@INIT' } as never);

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: { ...playerSliceInitial, player: { ...playerSliceInitial.player, money: 100000 } },
      inventory: { ...inventorySliceInitial, money: 100000 },
      gameData: { ...gameDataSliceInitial, flags: {} },
      breakthrough: breakthroughSliceInitial,
      location: locationSliceInitial,
      auction: preloadedAuction ?? auctionSliceInitial,
    } as unknown as RootState,
    middleware: (gdm) =>
      gdm({ serializableCheck: false, immutableCheck: false }).concat(spy),
  });

  return { store, dispatched };
};

const renderBidControls = (
  store: ReturnType<typeof configureStore>,
  scopes: { current: RegisteredScope[] },
) => {
  const keybindingCtx: React.ContextType<typeof KeybindingContext> = {
    registerScope: (priority, bindings, disableSpaceOverride) => {
      const id = `scope-${scopes.current.length}`;
      scopes.current.push({ id, priority, bindings, disableSpaceOverride });
      return id;
    },
    unregisterScope: (id) => {
      scopes.current = scopes.current.filter((s) => s.id !== id);
    },
    printScopes: noop,
  };

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        KeybindingContext.Provider,
        { value: keybindingCtx },
        createElement(
          GameDialogDepthContext.Provider,
          { value: { depth: 0, priority: 1 } },
          createElement(
            UIVisibilityContext.Provider,
            { value: { hideUI: false, setHideUI: noop, toggleHideUI: noop } },
            createElement(
              GameSettings.Provider,
              {
                value: {
                  appendLegacyPlayerImages: false,
                  setAppendLegacyPlayerImages: noop,
                  enableStancePreview: false,
                  setEnableStancePreview: noop,
                  removeCombatNumbers: false,
                  setRemoveCombatNumbers: noop,
                  fastRewardAnimations: false,
                  setFastRewardAnimations: noop,
                  showCraftingRawNumbers: false,
                  setShowCraftingRawNumbers: noop,
                  skipSeenDialogue: false,
                  setSkipSeenDialogue: noop,
                  skipAllDialogue: false,
                  setSkipAllDialogue: noop,
                  skipDialogueMode: 'flash',
                  setSkipDialogueMode: noop,
                  hideEmptySlotWarnings: false,
                  setHideEmptySlotWarnings: noop,
                  pauseAutoBattleOnLowHealth: false,
                  setPauseAutoBattleOnLowHealth: noop,
                  sexuality: 'bisexual',
                  setSexuality: noop,
                  eventHistoryLimit: 20,
                  setEventHistoryLimit: noop,
                  tooltipLockTimeMs: 1500,
                  setTooltipLockTimeMs: noop,
                  combatZoom: 1,
                  setCombatZoom: noop,
                  vfxScale: 1,
                  setVfxScale: noop,
                  rightClickTravelEnabled: false,
                  setRightClickTravelEnabled: noop,
                  hideBugReportButton: false,
                  setHideBugReportButton: noop,
                  hideCombatAvatars: false,
                  setHideCombatAvatars: noop,
                  confirmUnlockDelayMs: 500,
                  setConfirmUnlockDelayMs: noop,
                  useScientificNotation: false,
                  setUseScientificNotation: noop,
                },
              },
              createElement(
                VolumeManagerContext.Provider,
                {
                  value: {
                    volume: 1,
                    muted: false,
                    muteItemSounds: false,
                    setVolume: noop,
                    setMuteItemSounds: noop,
                    muteItem: noop,
                    playSfx: () => {},
                    playAmbience: () => {},
                    stopAmbience: noop,
                  } as unknown as React.ContextType<typeof VolumeManagerContext>,
                },
                createElement(BidControls, {
                  inRound: false,
                  leavePrompt: false,
                  soldTo: undefined,
                  stepMult: 1,
                  onBidStart: noop,
                  onBidComplete: noop,
                }),
              ),
            ),
          ),
        ),
      ),
    ),
  );
};

const realGetBoundingClientRect = Element.prototype.getBoundingClientRect;
beforeEach(() => {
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
});

describe('BidControls spacebar activates the bid button (issue #10576)', () => {
  it('registers a scope that fires the bid handler when Enter (space alias) is pressed', () => {
    const scopes: { current: RegisteredScope[] } = { current: [] };
    const { store, dispatched } = makeStore(buildAuctionState());

    renderBidControls(store, scopes);

    const bidScope = scopes.current.find(
      (s) => typeof s.bindings.Enter === 'function',
    );

    expect(
      bidScope,
      'BidControls must register a keybinding scope with an Enter binding so the bid button activates on spacebar/Enter',
    ).toBeDefined();

    const before = dispatched.filter((a) => a.type === playerBid.type).length;
    act(() => {
      bidScope!.bindings.Enter();
    });
    const after = dispatched.filter((a) => a.type === playerBid.type).length;

    expect(after).toBe(before + 1);

    const skipAfter = dispatched.filter((a) => a.type === setPlayerBowOut.type).length;
    expect(skipAfter).toBe(0);
  });

  it('disables bidding while the auction item selection dialog is open', () => {
    const scopes: { current: RegisteredScope[] } = { current: [] };
    const { store } = makeStore(buildAuctionState(true));

    const view = renderBidControls(store, scopes);

    expect(view.getByRole('button', { name: /^Bid/ }).getAttribute('disabled')).not.toBeNull();
    expect(view.getByRole('button', { name: 'Auto Bid' }).getAttribute('disabled')).not.toBeNull();
    expect(scopes.current.some((scope) => typeof scope.bindings.Enter === 'function')).toBe(false);
  });
});
