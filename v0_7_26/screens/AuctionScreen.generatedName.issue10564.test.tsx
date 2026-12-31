// @vitest-environment jsdom
/**
 * Regression test for issue #10564. The auction win toast for generated
 * sect disciples must show the readable `displayName`, not the raw ID.
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { rootReducer, type RootState } from '../store';
import inventoryReducer from '../store/slices/inventorySlice';
import playerReducer from '../store/slices/playerSlice';
import gameDataReducer from '../store/slices/gameDataSlice';
import breakthroughReducer from '../store/slices/breakthroughSlice';
import locationReducer from '../store/slices/locationSlice';
import { AuctionScreen } from './AuctionScreen';
import { TooltipSystemContext } from '../components/tooltip/TooltipSystemContext';
import { KeybindingContext } from '../components/hooks/keybinding/KeybindingContext';
import { GameSettings } from '../components/contexts/gameSettings/gameSettingsContext';
import { VolumeManagerContext } from '../components/audio/AudioManagerContext';
import { UIVisibilityContext } from '../components/contexts/uiVisibility/uiVisibilityContext';
import type { AuctionItem } from '../types/auction';
import { GENERATED_SECT_CHARACTER_PREFIX } from '../util/sectWorldCharacters';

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

// Capture `soldTo` so the test can assert the toast uses the readable name.
const soldToValues: (string | undefined)[] = [];
vi.mock('./auction/CurrentItemDisplay', () => ({
  CurrentItemDisplay: ({ soldTo }: { soldTo: string | undefined }) => {
    soldToValues.push(soldTo);
    return null;
  },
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

const auctionItem: AuctionItem = {
  item: { name: 'TestItem', stacks: 1 },
  fullPrice: 100,
  startPrice: 100,
  step: 1,
  currentPrice: 100,
};

// Player is OUT, single generated sect disciple is the last bidder.
const DISCIPLE_ID = 'nine-mountain-disciple-0185';
const buildAuctionState = (): RootState['auction'] => ({
  lastBidder: 1,
  itemIndex: 0,
  playerIn: false,
  characterIn: [true],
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
          name: `${GENERATED_SECT_CHARACTER_PREFIX}${DISCIPLE_ID}`,
          displayName: 'Dong Danyu',
          allegiance: 'Nine Mountains',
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
  const playerSliceInitial = playerReducer(undefined, { type: '@@INIT' } as never);
  const inventorySliceInitial = inventoryReducer(undefined, { type: '@@INIT' } as never);
  const gameDataSliceInitial = gameDataReducer(undefined, { type: '@@INIT' } as never);
  const breakthroughSliceInitial = breakthroughReducer(undefined, { type: '@@INIT' } as never);
  const locationSliceInitial = locationReducer(undefined, { type: '@@INIT' } as never);

  return configureStore({
    reducer: rootReducer,
    preloadedState: {
      player: { ...playerSliceInitial, player: { ...playerSliceInitial.player, money: 1000 } },
      inventory: { ...inventorySliceInitial },
      gameData: gameDataSliceInitial,
      breakthrough: breakthroughSliceInitial,
      location: locationSliceInitial,
      auction: preloadedAuction,
    } as unknown as RootState,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });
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
                  setCombatZoom: 1 as unknown as typeof noop,
                  vfxScale: 1,
                  setVfxScale: 1 as unknown as typeof noop,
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
  soldToValues.length = 0;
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

describe('AuctionScreen generated sect disciple name (issue #10564)', () => {
  it('uses the displayName, not the internal ID, in the sold-to toast', () => {
    const store = makeStore(buildAuctionState());

    act(() => {
      renderAuctionScreen(store);
    });

    const soldToStrings = soldToValues.filter((v): v is string => typeof v === 'string');
    expect(soldToStrings.length, 'AuctionScreen should set soldTo when a character wins').toBeGreaterThan(0);

    const lastSoldTo = soldToStrings[soldToStrings.length - 1];

    expect(lastSoldTo).toBe('Dong Danyu of the Nine Mountains');
    expect(lastSoldTo).not.toContain(GENERATED_SECT_CHARACTER_PREFIX);
    expect(lastSoldTo).not.toContain(DISCIPLE_ID);
  });
});
