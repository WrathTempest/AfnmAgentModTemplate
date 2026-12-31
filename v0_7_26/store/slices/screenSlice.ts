import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { GameScreen } from '../../types/GameScreen';
import { ScreenState } from '../../types/reduxState';

const initialState: ScreenState = {
  screen: 'location',
};

const screenSlice = createSlice({
  name: 'screen',
  initialState,
  reducers: {
    navigateToMarket: (state, action: PayloadAction<string | undefined>) => {
      state.selectedMarket = action.payload;
      state.screen = 'market';
      state.previousScreen = undefined;
    },
    navigateToGuidance: (state, action: PayloadAction<string>) => {
      state.selectedGuidanceQuest = action.payload;
      state.screen = 'discipleGuidance';
      state.previousScreen = undefined;
    },
    navigate: (state, payload: PayloadAction<GameScreen>) => {
      state.screen = payload.payload;
      state.selectedMarket = undefined;
      state.previousScreen = undefined;
    },
    navigateWithReturn: (
      state,
      action: PayloadAction<{ target: GameScreen; from: GameScreen }>,
    ) => {
      state.previousScreen = action.payload.from;
      state.screen = action.payload.target;
    },
    returnToPrevious: (state) => {
      if (state.previousScreen) {
        state.screen = state.previousScreen;
        state.previousScreen = undefined;
      }
    },
    // Navigate without clearing previousScreen. Use when returning to a screen
    // entered via navigateWithReturn, so the original return target survives.
    navigateKeepReturn: (state, action: PayloadAction<GameScreen>) => {
      state.screen = action.payload;
    },
  },
});

export const {
  navigateToMarket,
  navigate,
  navigateToGuidance,
  navigateWithReturn,
  returnToPrevious,
  navigateKeepReturn,
} = screenSlice.actions;

export default screenSlice.reducer;
