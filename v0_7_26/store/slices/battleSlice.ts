import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { BattleFormation } from '../../types/battle';
import type { Realm } from '../../types/realm';
import type { BattleStart, BattlesState } from '../../types/battleSimulation';
import { battleArtLearned, battlePlayerArtEquipped, battleSettled } from '../../battle/actions';
import { removeQuest, updateQuests } from './questSlice';

export const eventBattlePreparationKey = (
  sourceQuest: { name: string; index: number },
  encounter: string,
): string => JSON.stringify([sourceQuest.name, sourceQuest.index, encounter]);

export const defaultBattleFormation: BattleFormation = {
  name: 'Formation',
  units: [],
  treasures: [],
};

const initialState: BattlesState = {
  encounter: 'huntingPack',
  realm: 'qiCondensation',
  formation: defaultBattleFormation,
  savedFormations: [],
  loadouts: {},
  cleared: [],
};

const slice = createSlice({
  name: 'battles',
  initialState,
  reducers: {
    updateBattleState: (_state, action: PayloadAction<BattlesState>) => action.payload,
    clearEventBattle: (state) => {
      state.eventStateSnapshot = undefined;
      state.active = undefined;
      state.raid = undefined;
    },
    prepareBattle: (state) => {
      state.active = undefined;
    },
    chooseBattle: (state, action: PayloadAction<{ encounter: string; realm: Realm }>) => {
      state.encounter = action.payload.encounter;
      state.realm = action.payload.realm;
    },
    setBattleFormation: (state, action: PayloadAction<BattleFormation>) => {
      state.formation = action.payload;
      const sourceQuest = state.eventStateSnapshot?.sourceQuest;
      const raid = state.raid;
      if (sourceQuest && raid) {
        state.eventPreparations ??= {};
        const key = eventBattlePreparationKey(sourceQuest, raid.id);
        state.eventPreparations[key] = {
          sourceQuest,
          encounter: raid.id,
          formation: action.payload,
          raid,
        };
      }
    },
    saveBattleFormation: (state, action: PayloadAction<BattleFormation>) => {
      state.savedFormations = [
        ...state.savedFormations.filter((formation) => formation.name !== action.payload.name),
        action.payload,
      ];
    },
    beginBattle: (state, action: PayloadAction<{ id: string; initial: BattleStart }>) => {
      state.active = { ...action.payload, settled: false };
    },
  },
  extraReducers: (builder) => {
    builder.addCase(removeQuest, (state, action) => {
      if (!state.eventPreparations) return;
      for (const [key, preparation] of Object.entries(state.eventPreparations)) {
        if (preparation.sourceQuest.name === action.payload) delete state.eventPreparations[key];
      }
    });
    builder.addCase(updateQuests, (state, action) => {
      if (!state.eventPreparations) return;
      const questProgress = new Map(action.payload.quests.map((quest) => [quest.name, quest]));
      for (const [key, preparation] of Object.entries(state.eventPreparations)) {
        const quest = questProgress.get(preparation.sourceQuest.name);
        if (!quest || quest.completed.includes(preparation.sourceQuest.index)) {
          delete state.eventPreparations[key];
        }
      }
    });
    builder.addCase(battlePlayerArtEquipped, (state, { payload }) => {
      if (!payload.name) return;
      state.playerArts ??= {};
      state.playerArts[payload.slot] = payload.name;
    });
    builder.addCase(battleArtLearned, (state, { payload }) => {
      state.learnedPlayerArts ??= [];
      if (!state.learnedPlayerArts.includes(payload.art)) state.learnedPlayerArts.push(payload.art);
    });
    builder.addCase(battleSettled, (state, { payload }) => {
      if (state.active?.id !== payload.id || state.active.settled) return;
      state.active.result = payload.result;
      state.active.settled = true;
      if (payload.result.outcome === 'victory' && !state.cleared.includes(payload.clearKey))
        state.cleared.push(payload.clearKey);
    });
  },
});

export const {
  updateBattleState,
  clearEventBattle,
  prepareBattle,
  chooseBattle,
  setBattleFormation,
  saveBattleFormation,
  beginBattle,
} = slice.actions;
export default slice.reducer;
