import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ModSliceProps } from '../../types/reduxState';

const initialState: ModSliceProps = {
  activeMods: [],
  data: {},
};

const modSlice = createSlice({
  name: 'mod',
  initialState,
  reducers: {
    setActiveMods: (state, action: PayloadAction<{ id: string; name: string }[]>) => {
      state.activeMods = action.payload;
    },
    setModData: (
      state,
      action: PayloadAction<{ modName: string; key: string; value: unknown }>,
    ) => {
      state.data = { ...(state.data ?? {}) };
      const { modName, key, value } = action.payload;
      if (!state.data[modName]) {
        state.data[modName] = {};
      }
      state.data[modName][key] = value;
    },
    removeModData: (
      state,
      action: PayloadAction<{ modName: string; key: string }>,
    ) => {
      state.data = { ...(state.data ?? {}) };
      const { modName, key } = action.payload;
      if (state.data[modName]) {
        delete state.data[modName][key];
      }
    },
    cleanseRemovedMods: (state, action: PayloadAction<string[]>) => {
      const loadedModNames = action.payload;
      state.activeMods = state.activeMods.filter((mod) => loadedModNames.includes(mod.id));
      const newData: Record<string, Record<string, unknown>> = {};
      for (const modName of loadedModNames) {
        if (state.data[modName]) {
          newData[modName] = state.data[modName];
        }
      }
      state.data = newData;
    },
  },
});

export const { setActiveMods, setModData, removeModData, cleanseRemovedMods } = modSlice.actions;
export default modSlice.reducer;
