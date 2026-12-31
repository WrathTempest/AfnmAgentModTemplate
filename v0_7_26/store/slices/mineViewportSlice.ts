import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import type { MineViewportState, Viewport } from '../../types/reduxState';

const initialState: MineViewportState = {
  viewports: {},
};

interface UpdateMineViewportPayload {
  mineId: string;
  viewport: Viewport;
}

const mineViewportSlice = createSlice({
  name: 'mineViewport',
  initialState,
  reducers: {
    updateMineViewport: (state, payload: PayloadAction<UpdateMineViewportPayload>) => {
      state.viewports[payload.payload.mineId] = payload.payload.viewport;
    },
  },
});

export const { updateMineViewport } = mineViewportSlice.actions;
export default mineViewportSlice.reducer;
