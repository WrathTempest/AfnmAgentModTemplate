// @vitest-environment jsdom
// Regression for issue #10922: Completion tooltip on overcraft recipes
// must display the current Perfection Boost alongside the current reclaim.
import React, { createElement } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';

import { rootReducer } from '../../store';
import '../../mod/registerModComponents';
import { CraftingScreen } from './CraftingScreen';
import { initCrafting, setCraftingProgress } from '../../store/slices/crafting/craftingSlice';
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

const captured = vi.hoisted(() => ({
  bars: [] as Array<{ title?: string; tooltip?: string }>,
}));

vi.mock('./TitledBar', () => ({
  MemoTitledBar: (props: { title?: string; tooltip?: string }) => {
    captured.bars.push({ title: props.title, tooltip: props.tooltip });
    return null;
  },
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
afterEach(() => {
  captured.bars.length = 0;
});

describe('CraftingScreen (issue #10922): Completion tooltip shows current Perfection Boost', () => {
  it('includes the current perfection boost alongside the current reclaim percentage', () => {
    captured.bars.length = 0;
    const store = makeStore();
    const state = store.getState();
    const player = state.player.player;
    const breakthrough = state.breakthrough;
    const characters = state.characters;

    const craftingEntity = createPlayerCraftingEntity(
      player,
      breakthrough,
      characters,
      undefined,
      state.gameData.flags,
    );
    const recipe = {
      name: 'testOvercraftRecipe',
      kind: 'recipe',
      baseItem: { name: 'test', kind: 'material' },
      perfectItem: { name: 'test', kind: 'material' },
      ingredients: [],
      description: '',
      icon: '',
      stacks: 1,
      rarity: 'mundane',
      realm: player.realm,
      realmProgress: player.realmProgress,
      difficulty: 'medium',
      canOvercraft: true,
    };

    store.dispatch(
      initCrafting({
        player: craftingEntity,
        recipe: recipe as never,
        gameFlags: state.gameData.flags,
        recipeStatsOverride: {
          completion: 50,
          perfection: 50,
          stability: 100,
        },
      }),
    );

    // recipeStats.completion=50, progress.completion=200 -> guaranteed=3
    // -> reclaim=(3-1)*20=40%, perfectionBoost=(3-1)*10=20%.
    store.dispatch(setCraftingProgress({ completion: 200, perfection: 0 }));

    renderCrafting(store);

    const completionBar = captured.bars.find((b) => b.title === 'Completion');
    expect(completionBar).toBeDefined();
    expect(completionBar!.tooltip).toBeDefined();

    expect(completionBar!.tooltip).toContain('40%');
    expect(completionBar!.tooltip).toMatch(/Current reclaim percentage is[^0-9]*40%/);

    expect(completionBar!.tooltip).toMatch(/Current perfection boost is[^0-9]*20%/);
  });
});