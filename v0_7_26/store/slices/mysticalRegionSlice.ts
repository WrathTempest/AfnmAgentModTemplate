import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import Prando from 'prando';
import { MysticalRegionState } from '../../types/reduxState';

const initialState: MysticalRegionState = {
  progressIndex: 0,
  failedRegion: false,
  blessings: [],
  curses: [],
  rewards: [],
  openedRewards: [],
  exiting: false,
};

export const doAdvanceMysticalRegion = (
  state: MysticalRegionState,
  newCurses: string[],
  newBlessings: string[],
  newRewards: string[],
) => {
  state.progressIndex++;
  state.curses = [...state.curses, ...newCurses];
  state.blessings = [...state.blessings, ...newBlessings];
  state.rewards = [...state.rewards, ...newRewards];
};

export const doFailMysticalRegion = (state: MysticalRegionState) => {
  const rng = new Prando();

  const toLose = Math.ceil(state.rewards.length / 2);
  state.rewards = [...state.rewards];

  for (let i = 0; i < toLose; i++) {
    state.rewards.splice(rng.nextInt(0, state.rewards.length - 1), 1);
  }

  state.failedRegion = true;
};

const mysticalRegionSlice = createSlice({
  name: 'mysticalRegion',
  initialState,
  reducers: {
    initMysticalRegion: (state, payload: PayloadAction<string>) => {
      state.key = payload.payload;
      state.progressIndex = 0;
      state.blessings = [];
      state.curses = [];
      state.rewards = [];
      state.failedRegion = false;
      state.openedRewards = [];
      state.coreSacrificed = false;
      state.exiting = false;
    },
    beginExitMysticalRegion: (state) => {
      state.exiting = true;
    },
    cleanupMysticalRegion: (state) => {
      state.key = undefined;
      state.progressIndex = 0;
      state.blessings = [];
      state.curses = [];
      state.rewards = [];
      state.failedRegion = false;
      state.openedRewards = [];
      state.coreSacrificed = false;
      state.exiting = false;
    },
    updateMysticalRegion: (state, payload: PayloadAction<MysticalRegionState>) => {
      state.key = payload.payload.key;
      state.progressIndex = payload.payload.progressIndex;
      state.blessings = payload.payload.blessings;
      state.curses = payload.payload.curses;
      state.rewards = payload.payload.rewards;
      state.failedRegion = payload.payload.failedRegion;
      state.openedRewards = payload.payload.openedRewards;
      state.coreSacrificed = payload.payload.coreSacrificed;
      state.exiting = payload.payload.exiting ?? false;
    },
    advanceMysticalRegion: (
      state,
      payload: PayloadAction<{ newCurses: string[]; newBlessings: string[]; newRewards: string[] }>,
    ) => {
      doAdvanceMysticalRegion(
        state,
        payload.payload.newCurses,
        payload.payload.newBlessings,
        payload.payload.newRewards,
      );
    },
    failMysticalRegion: (state) => {
      doFailMysticalRegion(state);
    },
    openReward: (state, payload: PayloadAction<number>) => {
      state.openedRewards = [...(state.openedRewards ?? [])];

      while (state.openedRewards.length < payload.payload) {
        state.openedRewards.push(false);
      }

      state.openedRewards[payload.payload] = true;
    },
    setCoreSacrificed: (state) => {
      state.coreSacrificed = true;
    },
  },
});

export const {
  initMysticalRegion,
  beginExitMysticalRegion,
  cleanupMysticalRegion,
  advanceMysticalRegion,
  failMysticalRegion,
  openReward,
  setCoreSacrificed,
  updateMysticalRegion,
} = mysticalRegionSlice.actions;

export default mysticalRegionSlice.reducer;
