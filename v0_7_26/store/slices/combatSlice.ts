import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { CombatEntity } from '../../types';
import { CombatState, GuidanceTrialPerformance } from '../../types/reduxState';

import { setAutoUseEnabled } from './playerSlice';

const combatSlice = createSlice({
  name: 'combat',
  initialState: {} as CombatState,
  reducers: {
    initCombat: (state, payload: PayloadAction<CombatState>) => {
      const playerState: CombatEntity = { ...payload.payload.playerState! };
      const enemyState: CombatEntity = { ...payload.payload.enemyState! };

      state.player = {
        ...payload.payload.player!,
        storedStyles: undefined,
        craftingLoadout: [],
        currentCraftingLoadout: undefined,
        storedCraftingLoadouts: undefined,
        craftingQuickAccess: undefined,
        craftingTechniques: [],
        currentEquipmentLoadout: undefined,
        storedEquipmentLoadouts: undefined,
        currentGardenLayout: undefined,
        storedGardenLayouts: undefined,
        currentPillarLayout: undefined,
        storedPillarLayouts: undefined,
      }; // Remove all non-combat data to minimise size
      state.playerState = playerState;
      state.breakthrough = payload.payload.breakthrough;
      state.enemies = payload.payload.enemies;
      state.enemyState = enemyState;
      state.background = payload.payload.background;
      state.screenEffect = payload.payload.screenEffect;
      state.noEnhancement = payload.payload.noEnhancement;
      state.noCrit = payload.payload.noCrit;
      state.trainingMode = payload.payload.trainingMode;
      state.isSpar = payload.payload.isSpar;
      state.combatTitle = payload.payload.combatTitle;
      state.customBgm = payload.payload.customBgm;
      state.combatVictoryFlag = payload.payload.combatVictoryFlag;
      state.eventStateSnapshot = payload.payload.eventStateSnapshot;
      state.pendingChallengeResult = payload.payload.pendingChallengeResult;
      state.pendingGuidanceTrial = payload.payload.pendingGuidanceTrial;
      state.lifeFlourishingCombat = payload.payload.lifeFlourishingCombat;
    },
    cleanupCombat: (state) => {
      // Ensure to cleanup all variables as events copy this state when spawning a new one
      state.player = undefined;
      state.playerState = undefined;
      state.breakthrough = undefined;
      state.enemyState = undefined;
      state.enemies = [];
      state.trainingMode = undefined;
      state.isSpar = undefined;
      state.noEnhancement = undefined;
      state.noCrit = undefined;
      state.background = '';
      state.screenEffect = 'dust';
      state.combatTitle = undefined;
      state.customBgm = undefined;
      state.combatVictoryFlag = undefined;
      state.eventStateSnapshot = undefined;
      state.lifeFlourishingCombat = undefined;
      // pendingChallengeResult is intentionally NOT cleared here —
      // ChallengeBoardScreen reads it on remount then clears it.
    },
    clearPendingChallengeResult: (state) => {
      state.pendingChallengeResult = undefined;
    },
    finishGuidanceTrial: (
      state,
      action: PayloadAction<{ won: boolean; performance: GuidanceTrialPerformance }>,
    ) => {
      if (state.pendingGuidanceTrial) {
        state.pendingGuidanceTrial.won = action.payload.won;
        state.pendingGuidanceTrial.performance = action.payload.performance;
      }
    },
    clearPendingGuidanceTrial: (state) => {
      state.pendingGuidanceTrial = undefined;
    },
  },
  // `state.combat.player` is a snapshot of `state.player.player` taken at combat
  // start, and CombatScreen/CombatActionBar read the kill switch from
  // `playerRef.current.autoUseEnabled`. Without this listener the snapshot stays
  // stale and toggling auto-use mid-fight only takes effect on the next combat
  // (issue #8722).
  extraReducers: (builder) => {
    builder.addCase(setAutoUseEnabled, (state, action) => {
      if (state.player) {
        state.player.autoUseEnabled = action.payload;
      }
    });
  },
});

export const {
  initCombat,
  cleanupCombat,
  clearPendingChallengeResult,
  finishGuidanceTrial,
  clearPendingGuidanceTrial,
} = combatSlice.actions;

export default combatSlice.reducer;
