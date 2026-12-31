import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ExpeditionState } from '../../types/reduxState';
import { ExpeditionTeam, TeamPoints } from '../../types/expedition';
import { ItemDesc } from '../../types';
import { getFullItem } from '../../util/getFullItem';
import { itemsMatch } from '../../util/itemMatching';
import { getItemPointValue } from '../../screens/expedition/expeditionUtils';

const initialState: ExpeditionState = {
  foundItems: [],
  startDate: undefined,
  extractedItems: [],
  team: [],
  finishExpedition: false,
  playerShare: 0,
  current: { name: 'Arrival Zone', key: '0,0' },
  explored: [],
  instability: 0,
  pointPool: 0,
  teamPoints: undefined,
};

export const doFinishExpedition = (state: ExpeditionState, failed: boolean) => {
  state.finishExpedition = true;
  state.failedExpedition = failed;
};

export const addItemToFound = (state: ExpeditionState, item: ItemDesc, count: number) => {
  const matchingItem = state.foundItems.find(
    (e) =>
      itemsMatch(e.item, item),
  );

  if (matchingItem) {
    const actualItem = getFullItem(matchingItem.item);
    if (
      actualItem.kind === 'technique' ||
      actualItem.kind === 'manual' ||
      actualItem.kind === 'action' ||
      actualItem.kind === 'trophy'
    ) {
      return;
    } else {
      // Remove old points for the previous count
      const oldPoints = getItemPointValue(matchingItem) * matchingItem.count;
      state.pointPool -= oldPoints;
      state.foundItems = state.foundItems.map((e) =>
        e === matchingItem ? { ...e, count: e.count + count } : e,
      );
      // Add new points for the updated count
      const newItemWCount = { ...matchingItem, count: matchingItem.count + count };
      state.pointPool += getItemPointValue(newItemWCount) * newItemWCount.count;
    }
  } else {
    state.foundItems = [...state.foundItems, { item, count }];
    state.pointPool += getItemPointValue({ item, count }) * count;
  }
};

const expeditionSlice = createSlice({
  name: 'expedition',
  initialState,
  reducers: {
    initExpedition: (
      state,
      payload: PayloadAction<{
        team: ExpeditionTeam;
        name: string;
        playerShare: number;
        startDate: { year: number; month: number; day: number };
      }>,
    ) => {
      state.name = payload.payload.name;
      state.foundItems = [];
      state.startDate = payload.payload.startDate;
      state.extractedItems = [];
      state.team = payload.payload.team;
      state.finishExpedition = false;
      state.playerShare = payload.payload.playerShare;
      state.current = { name: 'Arrival Zone', key: '0,0' };
      state.explored = ['0,0'];
      state.instability = 0;
      state.failedExpedition = false;
      state.pointPool = 0;
      state.teamPoints = undefined;
    },
    cleanupExpedition: (state) => {
      state.name = undefined;
      state.foundItems = [];
      state.startDate = undefined;
      state.extractedItems = [];
      state.team = [];
      state.finishExpedition = false;
      state.playerShare = 0;
      state.current = { name: 'Arrival Zone', key: '0,0' };
      state.explored = [];
      state.instability = 0;
      state.failedExpedition = false;
      state.pointPool = 0;
      state.teamPoints = undefined;
    },
    updateExpedition: (state, payload: PayloadAction<ExpeditionState>) => {
      state.name = payload.payload.name;
      state.foundItems = payload.payload.foundItems;
      state.startDate = payload.payload.startDate;
      state.extractedItems = payload.payload.extractedItems;
      state.team = payload.payload.team;
      state.finishExpedition = payload.payload.finishExpedition;
      state.playerShare = payload.payload.playerShare;
      state.current = payload.payload.current;
      state.explored = payload.payload.explored;
      state.instability = payload.payload.instability;
      state.failedExpedition = payload.payload.failedExpedition;
      state.pointPool = payload.payload.pointPool;
      state.teamPoints = payload.payload.teamPoints;
    },
    setTeamPoints: (state, payload: PayloadAction<TeamPoints>) => {
      state.teamPoints = payload.payload;
    },
    markExplored: (state, payload: PayloadAction<string>) => {
      // Avoid duplicate coord keys: a duplicate would make the visibility
      // walk in generateDungeon re-render the same tile twice. Silently
      // dropping the dup is safer than letting the explorer map wobble.
      if (!state.explored.includes(payload.payload)) {
        state.explored.push(payload.payload);
      }
    },
    setCurrent: (state, payload: PayloadAction<{ name: string; key: string }>) => {
      state.current = payload.payload;
    },
    // Issue #7709: Unstable Rift mechanic change. The player picks one
    // item from the expedition pool and the array adds a single copy of
    // it to the pool. The original stays put; extractedItems is not
    // touched. Unique items (techniques, manuals, actions, trophies)
    // cannot be duplicated, mirroring the behaviour of addItemToFound.
    duplicateFoundItem: (state, payload: PayloadAction<ItemDesc>) => {
      // Match the exact submitted item so its original entry stays in the
      // pool and receives the duplicate. A partial match can leave the
      // submitted entry unchanged, making it appear to have disappeared.
      const matchingItem = state.foundItems.find((e) =>
        itemsMatch(e.item, payload.payload),
      );

      if (!matchingItem) {
        return;
      }

      const actualItem = getFullItem(matchingItem.item);
      if (
        actualItem.kind === 'technique' ||
        actualItem.kind === 'manual' ||
        actualItem.kind === 'action' ||
        actualItem.kind === 'trophy'
      ) {
        return;
      }

      const newCount = matchingItem.count + 1;
      state.foundItems = state.foundItems.map((e) =>
        e === matchingItem ? { ...e, count: newCount } : e,
      );
      // Add points for the duplicated item
      state.pointPool += getItemPointValue(matchingItem);
    },
  },
});

export const {
  initExpedition,
  cleanupExpedition,
  updateExpedition,
  markExplored,
  duplicateFoundItem,
  setCurrent,
  setTeamPoints,
} = expeditionSlice.actions;

export default expeditionSlice.reducer;
