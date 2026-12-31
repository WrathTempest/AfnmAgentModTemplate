import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { SelectedCharacterState } from '../../types/reduxState';

const initialState: SelectedCharacterState = {
  selectedCharacter: undefined,
};

const selectedCharacterSlice = createSlice({
  name: 'selectedCharacter',
  initialState,
  reducers: {
    setSelectedCharacter: (state, payload: PayloadAction<string | undefined>) => {
      state.selectedCharacter = payload.payload;
    },
  },
});

export const { setSelectedCharacter } = selectedCharacterSlice.actions;
export default selectedCharacterSlice.reducer;
