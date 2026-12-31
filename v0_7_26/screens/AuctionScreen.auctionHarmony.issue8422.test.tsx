// @vitest-environment jsdom
/**
 * Regression test for issue #8422:
 *   "Harmony flies off after buying at auction"
 *
 * When the player wins the bidding for an auction item whose ItemDesc carries
 * a `harmonyAugment`, `dropQuality` or `hiddenPotential`, those fields were
 * being dropped on the way into the inventory. The auction's `currentItem.item`
 * (an `ItemDesc`) is the source of those fields, and `inventorySlice.addItem`'s
 * reducer copies them through. The bug lived in `AuctionScreen.tsx`, which
 * built the `addItem` payload by hand and only carried `name`, `stacks`, and
 * `enchantment`; every other `ItemDesc` field was silently discarded.
 *
 * The fix spreads `currentItem.item` (with the same three fields pinned to the
 * runtime values) into the payload so the harmony survives. The test asserts
 * on the dispatched `inventory/addItem` action via a Redux middleware spy,
 * which makes the failure specific to the call site (the reducer alone already
 * preserves harmonyAugment when it is supplied; the bug is that AuctionScreen
 * was not supplying it).
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore, type AnyAction, type Middleware } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../store';
import inventoryReducer from '../store/slices/inventorySlice';
import playerReducer from '../store/slices/playerSlice';
import gameDataReducer from '../store/slices/gameDataSlice';
import breakthroughReducer from '../store/slices/breakthroughSlice';
import locationReducer from '../store/slices/locationSlice';
import { AuctionScreen } from './AuctionScreen';
import { addItem } from '../store/slices/inventorySlice';
import { TooltipSystemContext } from '../components/tooltip/TooltipSystemContext';
import { KeybindingContext } from '../components/hooks/keybinding/KeybindingContext';
import { GameSettings } from '../components/contexts/gameSettings/gameSettingsContext';
import { VolumeManagerContext } from '../components/audio/AudioManagerContext';
import { UIVisibilityContext } from '../components/contexts/uiVisibility/uiVisibilityContext';
import type { AuctionItem } from '../types/auction';
import { harmonyStatUpgrade } from '../util/harmonyUpgradeHelpers';
import type { TalismanItem } from '../types';
import icon from '../assets/item/talisman/martyredZealTalisman.png';

vi.mock('../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: { auctionSellingUnlocked: 1 }, flagsJSON: '{}' }),
  useGameFlagsGetter: () => () => ({ auctionSellingUnlocked: 1 }),
}));

vi.mock('../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../components/game/PlayerComponent', () => ({
  default: () => null,
}));

vi.mock('./auction/CharacterComponent', () => ({
  CharacterComponent: () => null,
}));

vi.mock('./auction/AuctionPlayerComponent', () => ({
  AuctionPlayerComponent: () => null,
}));

vi.mock('./auction/LastBidderIndicator', () => ({
  LastBidderIndicator: () => null,
}));

vi.mock('./auction/CurrentItemDisplay', () => ({
  CurrentItemDisplay: () => null,
}));

vi.mock('./auction/UpcomingItemsSidebar', () => ({
  UpcomingItemsSidebar: () => null,
}));

vi.mock('./auction/BidControls', () => ({
  BidControls: () => null,
}));

vi.mock('./auction/AuctionCompleteDialog', () => ({
  AuctionCompleteDialog: () => null,
}));

vi.mock('./auction/AuctionItemSelectionDialog', () => ({
  AuctionItemSelectionDialog: () => null,
}));

vi.mock('./auction/LeavePromptDialog', () => ({
  LeavePromptDialog: () => null,
}));

vi.mock('../components/tooltip/GameTooltip', () => ({
  GameTooltip: ({ children }: { children: React.ReactNode }) =>
    createElement(React.Fragment, null, children),
}));

vi.mock('../util/hasRegisteredCss', () => ({
  registerAnimationProperties: () => {},
}));

// Minimal talisman template with a defined `dropHarmonies` pool so the
// reducer's `resolveDropHarmonyAugment` helper has a stable target to roll
// against if the test ever drops the harmony on purpose. Stays cheap because
// the AuctionScreen only looks up the auction item by name.
const talismanTemplate: TalismanItem = {
  kind: 'talisman',
  name: 'AuctionHarmonyTalisman',
  description: 'test',
  icon,
  stacks: 1,
  rarity: 'incandescent',
  realm: 'coreFormation',
  buffs: [],
  upgradeHarmonies: {
    forge: harmonyStatUpgrade('protection', 'Protection', {
        tooltip: 'test',
      }),
  },
};

// The auction's current item: a real `ItemDesc` carrying a harmony augment
// plus a drop quality and hidden potential. This is the input the
// `AuctionScreen` reads when it builds the `addItem` payload.
const auctionItem: AuctionItem = {
  item: {
    name: talismanTemplate.name,
    stacks: 1,
    harmonyAugment: { type: 'forge', quality: 4 },
    dropQuality: 4,
    hiddenPotential: 10,
  },
  fullPrice: 100,
  startPrice: 100,
  step: 1,
  currentPrice: 100,
};

// Build an `auction` slice state where the player is the only bidder left
// in the round. `playerIn` is true and the single `characterIn` entry is
// false, which is the condition the big `useEffect` in `AuctionScreen`
// matches to dispatch the win flow (`remainingIn.length === 0`).
const buildAuctionState = (): RootState['auction'] => ({
  lastBidder: -1,
  itemIndex: 0,
  playerIn: true,
  characterIn: [false],
  startPlayerFunds: 0,
  bidPower: 0,
  doneBidSkill: false,
  resources: {},
  wonItems: [],
  playerItemsSold: [],
  totalPlayerSales: 0,
  needsPlayerSellSelection: false,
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

const noop = () => {};

const makeStore = (preloadedAuction: RootState['auction']) => {
  // Capture every dispatched action so the test can assert on what
  // `AuctionScreen` actually hands to `inventorySlice.addItem`. The reducer
  // is the system under observation here: the auction flow funnels into it.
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

  const store = configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: { ...playerSliceInitial, player: { ...playerSliceInitial.player, money: 1000 } },
      inventory: { ...inventorySliceInitial },
      gameData: gameDataSliceInitial,
      breakthrough: breakthroughSliceInitial,
      location: locationSliceInitial,
      auction: preloadedAuction,
    } as unknown as RootState,
    middleware: (gdm) =>
      gdm({ serializableCheck: false, immutableCheck: false }).concat(spy),
  });

  return { store, dispatched };
};

const renderAuctionScreen = (store: ReturnType<typeof configureStore>) => {
  const tooltipSystem = {
    getSlotRefs: () => ({ main: { current: null }, aux: { current: null } }),
    isLocked: false,
    activeTooltipIds: new Set<string>(),
    onTooltipActive: noop,
    onTooltipInactive: noop,
  } as unknown as React.ContextType<typeof TooltipSystemContext>;

  const keybindings = {
    registerScope: () => 0,
    unregisterScope: noop,
  } as unknown as React.ContextType<typeof KeybindingContext>;

  return render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(
        KeybindingContext.Provider,
        { value: keybindings },
        createElement(
          TooltipSystemContext.Provider,
          { value: tooltipSystem },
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
                    setMuted: noop,
                    setMuteItemSounds: noop,
                    playSfx: () => {},
                    playAmbience: () => {},
                    stopAmbience: noop,
                  } as unknown as React.ContextType<typeof VolumeManagerContext>,
                },
                createElement(AuctionScreen),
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

describe('AuctionScreen harmony transfer (issue #8422)', () => {
  it('passes harmonyAugment, dropQuality, and hiddenPotential to inventorySlice.addItem', () => {
    // Sanity guard: the input has the values the test asserts on. If the
    // fixture ever drifts (e.g. someone removes the harmonyAugment line), the
    // assertion below would trivially pass. Force the test to fail loudly
    // first.
    expect(auctionItem.item.harmonyAugment).toEqual({ type: 'forge', quality: 4 });
    expect(auctionItem.item.dropQuality).toBe(4);
    expect(auctionItem.item.hiddenPotential).toBe(10);

    const { store, dispatched } = makeStore(buildAuctionState());

    act(() => {
      renderAuctionScreen(store);
    });

    // The player is the only remaining bidder (characterIn=[false], playerIn=true).
    // On the first render the big useEffect dispatches playerWinItem and then
    // addItem directly, so no extra dispatch is required.

    const addItemCalls = dispatched.filter((a) => a.type === addItem.type);
    expect(
      addItemCalls.length,
      'auction should dispatch addItem when the player wins',
    ).toBeGreaterThan(0);

    const payload = (addItemCalls[0] as unknown as { payload: ReturnType<typeof addItem>['payload'] }).payload;

    // The bug from issue #8422: the harmony was dropped. The fix carries
    // every `ItemDesc` field that affects identity or rendering through to
    // the inventory reducer.
    expect(payload.harmonyAugment).toEqual({ type: 'forge', quality: 4 });
    expect(payload.dropQuality).toBe(4);
    expect(payload.hiddenPotential).toBe(10);
    expect(payload.name).toBe(talismanTemplate.name);
    expect(payload.stacks).toBe(1);
  });
});
