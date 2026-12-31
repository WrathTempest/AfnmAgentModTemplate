import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { GameDataState } from '../../types/reduxState';
import type { CombatUsageBias } from '../../types/reduxState';
import { recordCraftingActionUsed } from './monthSlice';
import { averageCombatUsage } from '../../util/combatUsageBias';
import { battleArtLearned, battlePlayerArtEquipped, battleSettled } from '../../battle/actions';
import { battleCrystalExchanges, battleArtsPrepared } from '../../battle/progressionFlags';

export const gameDataSlice = createSlice({
  name: 'gameData',
  initialState: {} as GameDataState,
  extraReducers: (builder) => {
    builder.addCase(recordCraftingActionUsed, (state, { payload }) => {
      const uses = (state.craftingActionUses ??= {});
      uses[payload] = (uses[payload] ?? 0) + 1;
    });
    builder.addCase(battlePlayerArtEquipped, (state, { payload }) => {
      state.flags ??= {};
      state.flags[battleArtsPrepared] = payload.prepared ? 1 : 0;
    });
    builder.addCase(battleArtLearned, (state) => {
      state.flags ??= {};
      state.flags[battleCrystalExchanges] = (state.flags[battleCrystalExchanges] ?? 0) + 1;
    });
    builder.addCase(battleSettled, (state, { payload }) => {
      state.flags = { ...state.flags, ...payload.flags };
    });
  },
  reducers: {
    recordCombatUsage: (state, { payload }: PayloadAction<CombatUsageBias>) => {
      state.combatUsageBias = averageCombatUsage(state.combatUsageBias, payload);
    },
    setFlag: (state, payload: PayloadAction<{ flag: string; value: number }>) => {
      if (state.flags?.[payload.payload.flag] === payload.payload.value) {
        return;
      }

      state.flags = { ...state.flags };
      state.flags[payload.payload.flag] = payload.payload.value;
    },
    setFlags: (state, payload: PayloadAction<Record<string, number>>) => {
      state.flags = payload.payload;
    },
    markExploration: (state, payload: PayloadAction<{ location: string; amount?: number }>) => {
      state.mapExploration = { ...(state.mapExploration ?? {}) };
      const increment = payload.payload.amount ?? 1;
      state.mapExploration[payload.payload.location] =
        (state.mapExploration[payload.payload.location] ?? 0) + increment;
    },
    resetExploration: (state, payload: PayloadAction<string>) => {
      state.mapExploration = { ...(state.mapExploration ?? {}) };
      state.mapExploration[payload.payload] = 0;
    },
  },
});

export const { setFlag, setFlags, markExploration, resetExploration, recordCombatUsage } = gameDataSlice.actions;

export default gameDataSlice.reducer;
