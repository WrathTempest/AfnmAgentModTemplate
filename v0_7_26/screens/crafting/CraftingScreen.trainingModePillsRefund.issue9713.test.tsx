// @vitest-environment jsdom
/**
 * Regression for issue #9713: pills consumed via the quick-access tray in
 * CraftingScreen must not be removed from the inventory when crafting is in
 * trainingMode (Furnace of Ten Thousand Flames).
 */
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import '../../mod/registerModComponents';
import { CraftingScreen } from './CraftingScreen';
import { initCrafting } from '../../store/slices/crafting/craftingSlice';
import { addItem } from '../../store/slices/inventorySlice';
import { createPlayerCraftingEntity } from '../../util/createPlayerCraftingEntity';
import { KeybindingContext, KeyStateContext } from '../../components/hooks/keybinding/KeybindingContext';
import type { KeybindingContextProps } from '../../components/hooks/keybinding/KeybindingContext';
import { GameSettings } from '../../components/contexts/gameSettings/gameSettingsContext';
import { UIVisibilityContext } from '../../components/contexts/uiVisibility/uiVisibilityContext';
import { PlayerEntitiesProvider } from '../../components/contexts/playerEntities/PlayerEntitiesContext';

class StubResizeObserver {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

beforeEach(() => {
  vi.stubGlobal('ResizeObserver', StubResizeObserver);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

vi.mock('../../components/audio/usePlaySfx', () => ({
  usePlaySfx: () => () => {},
}));

vi.mock('../../components/hooks/useDiscordPresence', () => ({
  useDiscordPresence: () => {},
}));

vi.mock('../../components/hooks/useMobileLayout', () => ({
  useMobileLayout: () => false,
}));

vi.mock('../../components/hooks/useGameFlags', () => ({
  useGameFlags: () => ({ flags: {}, flagsJSON: '' }),
  useGameFlagsGetter: () => () => ({ flags: {}, flagsJSON: '' }),
}));

vi.mock('./ActionList', () => ({ MemoActionList: () => null }));
vi.mock('./AvatarComponent', () => ({ default: () => null }));
vi.mock('./BuffArc', () => ({ default: () => null }));
vi.mock('./BuffList', () => ({ default: () => null }));
vi.mock('./BuffRow', () => ({ default: () => null }));
vi.mock('./Cauldron', () => ({ MemoCauldron: () => null }));
vi.mock('./CompletionMaterials', () => ({ MemoCompletionMaterials: () => null }));
vi.mock('./ConditionComponent', () => ({ MemoConditionComponent: () => null }));
vi.mock('./ConsumePillButton', () => ({ MemoConsumePillButton: () => null }));
vi.mock('./FloatingMessage', () => ({ FloatingMessage: () => null }));
vi.mock('./QiPoolBar', () => ({ default: () => null }));
vi.mock('./TitledBar', () => ({ MemoTitledBar: () => null }));
vi.mock('./RecipeDisplay', () => ({ default: () => null }));
vi.mock('./HarmonyTypeComponent', () => ({ HarmonyTypeComponent: () => null }));
vi.mock('./CraftingCompanionComponent', () => ({ default: () => null }));
vi.mock('./CustomThresholdBar', () => ({ default: () => null }));
vi.mock('./CraftingLog', () => ({ default: () => null }));
vi.mock('./CurrentCraftingStatsDialog', () => ({
  CurrentCraftingStatsDialog: () => null,
}));
vi.mock('../tournament/TournamentCrowd', () => ({ TournamentCrowd: () => null }));
vi.mock('../../mod/ModUISlot', () => ({ ModUISlot: () => null }));
vi.mock('../../components/mui/BackgroundImage', () => ({
  default: () => null,
}));

vi.mock('../../util/shouldDisableCraftingQuickAccessItem', () => ({
  shouldDisableCraftingQuickAccessItem: () => false,
}));

const PILL_NAME = 'Calming Mind Pill (I)';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (gdm) => gdm({ serializableCheck: false, immutableCheck: false }),
  });

const keybindings: KeybindingContextProps = {
  registerScope: () => 'scope-test',
  unregisterScope: () => {},
  printScopes: () => {},
};

const keyState = { keyDown: {} as Record<string, boolean> };

const uiVisibility = {
  hideUI: false,
  setHideUI: () => {},
  toggleHideUI: () => {},
};

const gameSettingsValue = {
  appendLegacyPlayerImages: false,
  setAppendLegacyPlayerImages: () => {},
  enableStancePreview: false,
  setEnableStancePreview: () => {},
  removeCombatNumbers: false,
  setRemoveCombatNumbers: () => {},
  fastRewardAnimations: false,
  setFastRewardAnimations: () => {},
  showCraftingRawNumbers: false,
  setShowCraftingRawNumbers: () => {},
  skipSeenDialogue: false,
  setSkipSeenDialogue: () => {},
  skipDialogueMode: 'flash' as const,
  setSkipDialogueMode: () => {},
  skipAllDialogue: false,
  setSkipAllDialogue: () => {},
  hideEmptySlotWarnings: false,
  setHideEmptySlotWarnings: () => {},
  pauseAutoBattleOnLowHealth: false,
  setPauseAutoBattleOnLowHealth: () => {},
  sexuality: 'bisexual' as const,
  setSexuality: () => {},
  eventHistoryLimit: 20,
  setEventHistoryLimit: () => {},
  tooltipLockTimeMs: 1500,
  setTooltipLockTimeMs: () => {},
  combatZoom: 1,
  setCombatZoom: () => {},
  vfxScale: 1,
  setVfxScale: () => {},
  rightClickTravelEnabled: false,
  setRightClickTravelEnabled: () => {},
  hideBugReportButton: false,
  setHideBugReportButton: () => {},
  hideCombatAvatars: false,
  setHideCombatAvatars: () => {},
  confirmUnlockDelayMs: 500,
  setConfirmUnlockDelayMs: () => {},
  useScientificNotation: false,
  setUseScientificNotation: () => {},
};

const renderCrafting = (store: ReturnType<typeof makeStore>) =>
  render(
    createElement(
      Provider as unknown as React.ComponentType<{ store: unknown; children?: React.ReactNode }>,
      { store },
      createElement(PlayerEntitiesProvider, null, createElement(
        KeybindingContext.Provider,
        { value: keybindings },
        createElement(
          KeyStateContext.Provider,
          { value: keyState },
          createElement(
            GameSettings.Provider,
            { value: gameSettingsValue },
            createElement(
              UIVisibilityContext.Provider,
              { value: uiVisibility },
              createElement(CraftingScreen),
            ),
          ),
        ),
      )),
    ),
  );

afterEach(cleanup);

describe('CraftingScreen (issue #9713): quick-access pill tray in training mode', () => {
  it('does not consume pills from the inventory when the furnace training mode is active', () => {
    const store = makeStore();
    const state = store.getState();
    const player = state.player.player;
    const breakthrough = state.breakthrough;
    const characters = state.characters;

    store.dispatch(addItem({ name: PILL_NAME, stacks: 5 }));

    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      state.gameData.flags,
    );
    const known = (player as { knownRecipes?: unknown[] }).knownRecipes;
    const recipe = (known && known[0]) || {
      name: 'testRecipe',
      kind: 'recipe',
      baseItem: { name: 'test', kind: 'material' },
      perfectItem: { name: 'test', kind: 'material' },
      sublimeItem: { name: 'test', kind: 'material' },
      ingredients: [],
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: player.realm,
      realmProgress: player.realmProgress,
      difficulty: 'medium',
    };
    store.dispatch(
      initCrafting({
        player: craftingEntity,
        recipe: recipe as any,
        gameFlags: state.gameData.flags,
        trainingMode: {
          flagKey: 'furnaceTestTier',
          tier: 1,
          recipeTypeId: 'forge',
          conditionName: 'neutral',
        },
      }),
    );

    store.dispatch({
      type: 'player/updatePlayer',
      payload: { ...player, craftingQuickAccess: [PILL_NAME] },
    });

    const before = store
      .getState()
      .inventory.items.find((e) => e.name === PILL_NAME)?.stacks;
    expect(before).toBe(5);

    renderCrafting(store);

    const pillButton = document.querySelector<HTMLElement>(
      `[aria-label*="${PILL_NAME}"]`,
    );
    expect(pillButton).not.toBeNull();
    expect(pillButton!.getAttribute('role')).toBe('button');

    act(() => {
      fireEvent.click(pillButton!);
    });

    expect(store.getState().crafting.consumedPills).toBe(1);

    const after = store
      .getState()
      .inventory.items.find((e) => e.name === PILL_NAME)?.stacks;
    expect(after).toBe(5);
  });
});