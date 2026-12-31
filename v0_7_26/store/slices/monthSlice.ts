import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { techniqueMap } from '../../data/techniques/techniques';
import type { MonthEndSummary, MonthState } from '../../types/reduxState';
import { getTechniqueTypes } from '../../util/techniqueTypes';

const initialState: MonthState = {
  monthEnd: false,
  yearEnd: false,
  qi: 0,
  spiritStones: 0,
  sectFavour: 0,
  battlesense: 0,
  craftskill: 0,
  reputations: {},
  completedEvents: [],
  analyticsTracking: {
    craftingActionsUsed: {},
    masteryUsed: {},
    stancesUsed: [],
    recipeSuccess: {
      failed: 0,
      normal: 0,
      perfect: 0,
      sublime: 0,
    },
    combat: {
      victory: 0,
      defeat: 0,
    },
    flaresSpent: 0,
    schoolUsage: undefined,
    techniqueUsage: undefined,
  },
};

const MONTH_SLICE_NAME = 'month';
const monthSlice = createSlice({
  name: MONTH_SLICE_NAME,
  initialState,
  reducers: {
    updateMonth: (state, payload: PayloadAction<MonthState>) => {
      state.monthEnd = payload.payload.monthEnd;
      state.yearEnd = payload.payload.yearEnd;
      state.summaries = payload.payload.summaries;
      state.startDate = payload.payload.startDate;
      state.endDate = payload.payload.endDate;
      state.qi = payload.payload.qi;
      state.eventQiOverflow = payload.payload.eventQiOverflow;
      state.droplets = payload.payload.droplets;
      state.spiritStones = payload.payload.spiritStones;
      state.sectFavour = payload.payload.sectFavour;
      state.battlesense = payload.payload.battlesense;
      state.reputations = payload.payload.reputations;
      state.completedEvents = payload.payload.completedEvents;
      state.analyticsTracking = payload.payload.analyticsTracking;
    },
    recordMonthEnd: (
      state,
      payload: PayloadAction<{
        startDate: { year: number; month: number };
        endDate: { year: number; month: number };
      }>,
    ) => {
      if (!state.monthEnd) {
        state.startDate = payload.payload.startDate;
      }
      if (payload.payload.endDate.month === 1) {
        state.summaries = [];
      }
      state.endDate = payload.payload.endDate;
      state.monthEnd = true;
    },
    recordYearEnd: (state) => {
      state.yearEnd = true;
    },
    monthEndClosed: (state, { payload }: PayloadAction<MonthEndSummary>) => {
      if (!state.monthEnd) return;
      if (payload.endDate.month > 1) {
        state.summaries = [...(state.summaries ?? []), payload];
      }
      state.monthEnd = false;
      state.yearEnd = false;
      delete state.startDate;
      delete state.endDate;
      state.qi = 0;
      state.eventQiOverflow = 0;
      state.droplets = 0;
      state.spiritStones = 0;
      state.sectFavour = 0;
      state.battlesense = 0;
      state.craftskill = 0;
      state.reputations = {};
      state.completedEvents = [];
    },
    recordAddQi: (state, payload: PayloadAction<number>) => {
      state.qi += payload.payload;
    },
    recordAddDroplet: (state, payload: PayloadAction<number>) => {
      state.droplets = (state.droplets ?? 0) + payload.payload;
    },
    recordAddMoney: (state, payload: PayloadAction<number>) => {
      state.spiritStones += payload.payload;
    },
    recordAddFavour: (state, payload: PayloadAction<number>) => {
      state.sectFavour += payload.payload;
    },
    recordAddBattlesense: (state, payload: PayloadAction<number>) => {
      state.battlesense += payload.payload;
    },
    recordAddCraftskill: (state, payload: PayloadAction<number>) => {
      state.craftskill += payload.payload;
    },
    recordCompleteEvent: (state, payload: PayloadAction<string>) => {
      state.completedEvents = [...state.completedEvents, payload.payload];
    },
    recordCraftingActionUsed: (state, payload: PayloadAction<string>) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.craftingActionsUsed = {
        ...(state.analyticsTracking.craftingActionsUsed ?? {}),
      };
      state.analyticsTracking.craftingActionsUsed[payload.payload] =
        (state.analyticsTracking.craftingActionsUsed[payload.payload] ?? 0) + 1;
    },
    recordStanceUsed: (state, payload: PayloadAction<string[]>) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.stancesUsed = [
        ...(state.analyticsTracking.stancesUsed ?? []),
        payload.payload,
      ];

      state.analyticsTracking.schoolUsage = { ...(state.analyticsTracking.schoolUsage || {}) };
      state.analyticsTracking.techniqueUsage = {
        ...(state.analyticsTracking.techniqueUsage || {}),
      };

      const techniqueNames = payload.payload.filter((e) => e);
      const techniques = techniqueNames.map((e) => techniqueMap[e]).filter((e) => e);

      techniques.forEach((technique) => {
        state.analyticsTracking.techniqueUsage![technique.name] =
          (state.analyticsTracking.techniqueUsage![technique.name] || 0) + 1;
        const types = getTechniqueTypes(technique);
        for (const t of types) {
          state.analyticsTracking.schoolUsage![t] =
            (state.analyticsTracking.schoolUsage![t] || 0) + 1;
        }
        if (technique.noneType) {
          state.analyticsTracking.schoolUsage![technique.noneType] =
            (state.analyticsTracking.schoolUsage![technique.noneType] || 0) + 1;
        }
      });
    },
    recordStancesUsedBatch: (
      state,
      payload: PayloadAction<Array<{ techniques: string[]; count: number }>>,
    ) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.schoolUsage = { ...(state.analyticsTracking.schoolUsage || {}) };
      state.analyticsTracking.techniqueUsage = {
        ...(state.analyticsTracking.techniqueUsage || {}),
      };

      const allStances: string[][] = [];

      payload.payload.forEach(({ techniques, count }) => {
        // Add this stance to the stancesUsed array 'count' times
        for (let i = 0; i < count; i++) {
          allStances.push(techniques);
        }

        // Update technique and school usage counts
        const techniqueNames = techniques.filter((e) => e);
        const techniqueObjs = techniqueNames.map((e) => techniqueMap[e]).filter((e) => e);

        techniqueObjs.forEach((technique) => {
          state.analyticsTracking.techniqueUsage![technique.name] =
            (state.analyticsTracking.techniqueUsage![technique.name] || 0) + count;
          const types = getTechniqueTypes(technique);
          for (const t of types) {
            state.analyticsTracking.schoolUsage![t] =
              (state.analyticsTracking.schoolUsage![t] || 0) + count;
          }
          if (technique.noneType) {
            state.analyticsTracking.schoolUsage![technique.noneType] =
              (state.analyticsTracking.schoolUsage![technique.noneType] || 0) + count;
          }
        });
      });

      state.analyticsTracking.stancesUsed = [
        ...(state.analyticsTracking.stancesUsed ?? []),
        ...allStances,
      ];
    },
    recordRecipeComplete: (
      state,
      payload: PayloadAction<'failed' | 'normal' | 'perfect' | 'sublime'>,
    ) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.recipeSuccess = {
        ...(state.analyticsTracking.recipeSuccess ?? {}),
      };
      state.analyticsTracking.recipeSuccess[payload.payload] =
        (state.analyticsTracking.recipeSuccess[payload.payload] ?? 0) + 1;
    },
    recordCombatComplete: (state, payload: PayloadAction<'victory' | 'defeat'>) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.combat = {
        ...(state.analyticsTracking.combat ?? {}),
      };
      state.analyticsTracking.combat[payload.payload] =
        (state.analyticsTracking.combat[payload.payload] ?? 0) + 1;
    },
    recordFlaresSpent: (state, payload: PayloadAction<number>) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.flaresSpent =
        (state.analyticsTracking.flaresSpent ?? 0) + payload.payload;
    },
    clearAnalyticsMonth: (state) => {
      state.analyticsTracking = {
        ...state.analyticsTracking,
        stancesUsed: [],
        recipeSuccess: {
          failed: 0,
          normal: 0,
          perfect: 0,
          sublime: 0,
        },
        combat: {
          victory: 0,
          defeat: 0,
        },
        flaresSpent: 0,
        craftingActionsUsed: {},
        masteryUsed: {},
        schoolUsage: undefined,
        techniqueUsage: undefined,
        craftingChanceTracking: undefined,
      };
    },
    recordCraftingChanceData: (
      state,
      payload: PayloadAction<Record<string, { total: number; success: number; fail: number }>>,
    ) => {
      state.analyticsTracking = { ...(state.analyticsTracking ?? {}) };
      state.analyticsTracking.craftingChanceTracking = {
        ...(state.analyticsTracking.craftingChanceTracking ?? {}),
      };
      for (const [action, data] of Object.entries(payload.payload)) {
        const current = state.analyticsTracking.craftingChanceTracking[action] ?? {
          total: 0,
          success: 0,
          fail: 0,
        };
        state.analyticsTracking.craftingChanceTracking[action] = {
          total: current.total + data.total,
          success: current.success + data.success,
          fail: current.fail + data.fail,
        };
      }
    },
    trackMastery: (state, payload: PayloadAction<Record<string, number>>) => {
      state.analyticsTracking = { ...state.analyticsTracking };
      state.analyticsTracking.masteryUsed = { ...(state.analyticsTracking.masteryUsed ?? {}) };

      for (const entry of Object.entries(payload.payload)) {
        state.analyticsTracking.masteryUsed[entry[0]] =
          (state.analyticsTracking.masteryUsed[entry[0]] ?? 0) + entry[1];
      }
    },
  },
});

export const {
  monthEndClosed,
  recordMonthEnd,
  recordYearEnd,
  recordAddQi,
  recordAddDroplet,
  recordAddMoney,
  recordAddFavour,
  recordAddBattlesense,
  recordAddCraftskill,
  recordCompleteEvent,
  recordCraftingActionUsed,
  recordStanceUsed,
  recordStancesUsedBatch,
  recordRecipeComplete,
  recordCombatComplete,
  recordFlaresSpent,
  clearAnalyticsMonth,
  updateMonth,
  trackMastery,
  recordCraftingChanceData,
} = monthSlice.actions;

export default monthSlice.reducer;
