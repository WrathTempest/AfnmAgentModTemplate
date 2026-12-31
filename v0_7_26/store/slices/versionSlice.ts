import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { VersionState } from '../../types/reduxState';

const initialState: VersionState = {
  version: '',
};

const versionSlice = createSlice({
  name: 'version',
  initialState,
  reducers: {
    setVersion: (state, payload: PayloadAction<string>) => {
      state.version = payload.payload;
    },
  },
});

export const { setVersion } = versionSlice.actions;

export default versionSlice.reducer;
