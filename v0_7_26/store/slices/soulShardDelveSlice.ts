import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import uuid from 'v4-uuid';
import {
  DelveRunNode,
  PendingReward,
  PersistedPlacedShard,
  SavedDelveLayout,
  SoulShardDelveState,
  SoulShardProgression,
  getThresholdQither,
} from '../../types/soulShardDelve';
import { starfallTear } from '../../data/items/pillarShards/lf/sources/fallenStar/starfallTear';
import { getQitherSourcePower } from '../../util/getQitherSourcePower';
import { reorderById } from '../../util/reorderById';

const initialState: SoulShardDelveState = {
  progression: {},
};

const ensureProgression = (state: SoulShardDelveState, delveKey: string): SoulShardProgression => {
  if (!state.progression) state.progression = {};
  if (!state.progression[delveKey]) {
    state.progression[delveKey] = {
      accumulatedQither: 0,
      thresholdIndex: 0,
      placedShards: [],
      // Every delve spawns with a Starfall Tear already inserted.
      sourcePower: getQitherSourcePower(starfallTear),
      sourceItem: starfallTear.name,
      rechargeProgress: 0,
      claimedIntensityRewards: 0,
    };
  }
  return state.progression[delveKey];
};

const soulShardDelveSlice = createSlice({
  name: 'soulShardDelve',
  initialState,
  reducers: {
    initDelve: (state, action: PayloadAction<string>) => {
      state.delveKey = action.payload;
      ensureProgression(state, action.payload);
    },

    // ── Grid actions ─────────────────────────────────────────────────────────
    placeShardInGrid: (
      state,
      action: PayloadAction<{
        shardName: string;
        x: number;
        y: number;
        rotation: number;
        variantIndex: number;
      }>,
    ) => {
      if (!state.delveKey) return;
      ensureProgression(state, state.delveKey).placedShards.push(action.payload);
    },
    removeShardFromGrid: (state, action: PayloadAction<{ x: number; y: number }>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      const { x, y } = action.payload;
      prog.placedShards = prog.placedShards.filter((s) => !(s.x === x && s.y === y));
    },
    removeAllShardsFromGrid: (state) => {
      if (!state.delveKey) return;
      ensureProgression(state, state.delveKey).placedShards = [];
    },

    /** Replace the currently placed shards wholesale. Used when switching layouts after
     *  the grid has reconciled the inventory delta (returning the currently placed shards
     *  and consuming the new layout's shards). */
    replacePlacedShards: (state, action: PayloadAction<PersistedPlacedShard[]>) => {
      if (!state.delveKey) return;
      ensureProgression(state, state.delveKey).placedShards = action.payload.map((s) => ({
        ...s,
      }));
    },

    /** Set the active layout and upsert it into the stored list. The live grid auto-syncs
     *  its placed shards into the current layout, mirroring the pillar grid. */
    updateCurrentDelveLayout: (state, action: PayloadAction<SavedDelveLayout>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      prog.currentLayout = action.payload;
      const layouts = prog.savedLayouts ?? [];
      const index = layouts.findIndex((l) => l.id === action.payload.id);
      if (index === -1) {
        layouts.push(action.payload);
      } else {
        layouts[index] = action.payload;
      }
      prog.savedLayouts = layouts;
    },

    /** Add a brand new stored layout and make it the active one. */
    addNewDelveLayout: (state, action: PayloadAction<SavedDelveLayout>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      const layouts = prog.savedLayouts ?? [];
      const newLayout = action.payload;
      if (!newLayout.id) newLayout.id = uuid();
      prog.currentLayout = newLayout;
      layouts.push(newLayout);
      prog.savedLayouts = layouts;
    },

    /** Switch the active layout to the stored entry with the given id. */
    changeDelveLayout: (state, action: PayloadAction<string>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      const layout = prog.savedLayouts?.find((l) => l.id === action.payload);
      if (layout) prog.currentLayout = layout;
    },

    /** Move a stored layout up or down in the list. */
    reorderDelveLayout: (state, action: PayloadAction<{ id: string; direction: 'up' | 'down' }>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      const reordered = reorderById(prog.savedLayouts, action.payload.id, action.payload.direction);
      if (reordered) prog.savedLayouts = reordered;
    },

    deleteDelveLayout: (state, action: PayloadAction<string>) => {
      if (!state.delveKey) return;
      const prog = ensureProgression(state, state.delveKey);
      if (prog.savedLayouts) {
        prog.savedLayouts = prog.savedLayouts.filter((l) => l.id !== action.payload);
      }
    },

    /** Insert a carried qither source into the delve, setting the source power to the chosen item's power. */
    insertDelveSource: (
      state,
      action: PayloadAction<{ delveKey: string; power: number; itemName: string }>,
    ) => {
      const prog = ensureProgression(state, action.payload.delveKey);
      prog.sourcePower = action.payload.power;
      prog.sourceItem = action.payload.itemName;
    },

    /** Remove the currently inserted qither source, emptying the source slot. */
    removeDelveSource: (state, action: PayloadAction<{ delveKey: string }>) => {
      const prog = ensureProgression(state, action.payload.delveKey);
      prog.sourcePower = 0;
      prog.sourceItem = undefined;
    },

    // ── Run actions ──────────────────────────────────────────────────────────
    startRun: (
      state,
      action: PayloadAction<{
        nodes: DelveRunNode[];
        progressQither: number;
        difficultyMultiplier: number;
        initialRewards: PendingReward[];
      }>,
    ) => {
      state.currentRun = {
        nodes: action.payload.nodes,
        currentRoomIndex: 0,
        currentStageIndex: 0,
        failedRun: false,
        progressQither: action.payload.progressQither,
        difficultyMultiplier: action.payload.difficultyMultiplier,
        blessings: [],
        curses: [],
        rewards: [],
        openedRewards: [],
        nodeRewards: action.payload.initialRewards,
        playerDamageDealt: 0,
        partyDamageDealt: 0,
      };
      if (state.delveKey) {
        ensureProgression(state, state.delveKey).hasEnteredRun = true;
      }
    },
    recordDelveCombatDamage: (
      state,
      action: PayloadAction<{ player: number; party: number }>,
    ) => {
      if (!state.currentRun) return;
      state.currentRun.playerDamageDealt =
        (state.currentRun.playerDamageDealt ?? 0) + action.payload.player;
      state.currentRun.partyDamageDealt =
        (state.currentRun.partyDamageDealt ?? 0) + action.payload.party;
    },
    advanceStage: (state, action: PayloadAction<{ stageCount: number }>) => {
      if (!state.currentRun) return;
      const next = state.currentRun.currentStageIndex + 1;
      if (next >= action.payload.stageCount) {
        state.currentRun.currentRoomIndex += 1;
        state.currentRun.currentStageIndex = 0;
        // Boss room just finished: grant node rewards now
        if (state.currentRun.currentRoomIndex > state.currentRun.nodes.length) {
          const node = state.currentRun.nodeRewards ?? [];
          state.currentRun.rewards = [...state.currentRun.rewards, ...node];
          state.currentRun.openedRewards = [
            ...state.currentRun.openedRewards,
            ...node.map(() => false),
          ];
          state.currentRun.nodeRewards = [];
        }
      } else {
        state.currentRun.currentStageIndex = next;
      }
    },
    addBlessing: (state, action: PayloadAction<string>) => {
      if (!state.currentRun) return;
      state.currentRun.blessings = [...state.currentRun.blessings, action.payload];
    },
    addCurse: (state, action: PayloadAction<string>) => {
      if (!state.currentRun) return;
      state.currentRun.curses = [...state.currentRun.curses, action.payload];
    },
    addReward: (state, action: PayloadAction<PendingReward>) => {
      if (!state.currentRun) return;
      state.currentRun.rewards = [...state.currentRun.rewards, action.payload];
      state.currentRun.openedRewards = [...state.currentRun.openedRewards, false];
    },
    collectNodeReward: (state) => {
      if (!state.currentRun) return;
      const nr = state.currentRun.nodeRewards;
      if (!nr || nr.length === 0) return;
      const reward = nr[nr.length - 1];
      state.currentRun.nodeRewards = nr.slice(0, -1);
      state.currentRun.rewards = [...state.currentRun.rewards, reward];
      state.currentRun.openedRewards = [...state.currentRun.openedRewards, false];
    },
    openReward: (state, action: PayloadAction<number>) => {
      if (!state.currentRun) return;
      const opened = [...(state.currentRun.openedRewards ?? [])];
      while (opened.length <= action.payload) opened.push(false);
      opened[action.payload] = true;
      state.currentRun.openedRewards = opened;
    },
    openRewardBatch: (state, action: PayloadAction<number[]>) => {
      if (!state.currentRun) return;
      const opened = [...(state.currentRun.openedRewards ?? [])];
      for (const index of action.payload) {
        while (opened.length <= index) opened.push(false);
        opened[index] = true;
      }
      state.currentRun.openedRewards = opened;
    },
    completeThresholdEvent: (state) => {
      if (!state.currentRun) return;
      state.currentRun.thresholdEventPlayed = true;
    },
    failDelve: (state) => {
      if (!state.currentRun) return;
      state.currentRun.failedRun = true;
      state.currentRun.nodeRewards = [];
      const rewards = state.currentRun.rewards;
      const toRemove = Math.ceil(rewards.length / 2);
      const remaining = [...rewards];
      for (let i = 0; i < toRemove; i++) {
        const idx = Math.floor(Math.random() * remaining.length);
        remaining.splice(idx, 1);
      }
      state.currentRun.rewards = remaining;
    },
    completeDelve: (
      state,
      action: PayloadAction<{
        delveKey: string;
        thresholdCount: number;
        newClaimedIntensityCount: number;
      }>,
    ) => {
      const { delveKey, thresholdCount, newClaimedIntensityCount } = action.payload;
      const prog = ensureProgression(state, delveKey);
      if (state.currentRun && !state.currentRun.failedRun) {
        prog.accumulatedQither += state.currentRun.progressQither;
        const nextThresholdQither = getThresholdQither(prog.thresholdIndex + 1);
        if (prog.thresholdIndex < thresholdCount && prog.accumulatedQither >= nextThresholdQither) {
          prog.accumulatedQither = nextThresholdQither;
          prog.thresholdIndex += 1;
        }
        if (!prog.claimedIntensityRewards) prog.claimedIntensityRewards = 0;
        prog.claimedIntensityRewards = Math.max(
          prog.claimedIntensityRewards,
          newClaimedIntensityCount,
        );
      }
      // The inserted source is consumed only on a successful delve. A failed run
      // leaves the source inserted so the player can retry without re-inserting.
      if (state.currentRun && !state.currentRun.failedRun) {
        prog.sourcePower = 0;
        prog.sourceItem = undefined;
      }
      state.currentRun = undefined;
    },
    exitDelve: (state) => {
      state.currentRun = undefined;
      state.delveKey = undefined;
    },
  },
});

export const {
  initDelve,
  placeShardInGrid,
  removeShardFromGrid,
  removeAllShardsFromGrid,
  replacePlacedShards,
  updateCurrentDelveLayout,
  addNewDelveLayout,
  changeDelveLayout,
  reorderDelveLayout,
  deleteDelveLayout,
  insertDelveSource,
  removeDelveSource,
  startRun,
  recordDelveCombatDamage,
  advanceStage,
  addBlessing,
  addCurse,
  addReward,
  collectNodeReward,
  openReward,
  openRewardBatch,
  completeThresholdEvent,
  failDelve,
  completeDelve,
  exitDelve,
} = soulShardDelveSlice.actions;

export default soulShardDelveSlice.reducer;
