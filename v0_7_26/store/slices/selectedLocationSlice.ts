import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { SelectedLocationState } from '../../types/reduxState';

const initialState: SelectedLocationState = {
  selectedLocation: undefined,
};

const selectedLocationSlice = createSlice({
  name: 'selectedLocation',
  initialState,
  reducers: {
    setSelectedLocation: (state, payload: PayloadAction<string | undefined>) => {
      state.selectedLocation = payload.payload;
    },
  },
});

export const { setSelectedLocation } = selectedLocationSlice.actions;
export default selectedLocationSlice.reducer;
