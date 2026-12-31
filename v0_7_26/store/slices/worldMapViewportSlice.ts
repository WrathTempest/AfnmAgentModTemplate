import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { Viewport } from 'reactflow';
import { WorldMapViewportState } from '../../types/reduxState';

const initialState: WorldMapViewportState = {
  mapViewport: undefined,
};

const worldMapViewportSlice = createSlice({
  name: 'worldMapViewport',
  initialState,
  reducers: {
    updateMapViewport: (state, payload: PayloadAction<Viewport>) => {
      state.mapViewport = payload.payload;
    },
  },
});

export const { updateMapViewport } = worldMapViewportSlice.actions;
export default worldMapViewportSlice.reducer;
