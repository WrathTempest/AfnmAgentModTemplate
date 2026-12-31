import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { HouseState } from '../../types/reduxState';

const initialState: HouseState = {
  inHouse: false,
};

const houseSlice = createSlice({
  name: 'house',
  initialState,
  reducers: {
    setInHouse: (state, payload: PayloadAction<boolean>) => {
      state.inHouse = payload.payload;
    },
    setActiveAltarHouse: (state, payload: PayloadAction<string | undefined>) => {
      state.activeAltarHouse = payload.payload;
    },
    /** Record which crafting room the player clicked "Enter" on in the house
     *  room dialog. The recipe screen reads this so the room the player
     *  actually entered wins over the house's default fixed crafting room.
     *  Pass `undefined` to clear (used when the recipe screen closes). */
    setActiveCraftingRoom: (
      state,
      payload: PayloadAction<{ source: 'fixed' | 'free'; index: number } | undefined>,
    ) => {
      state.activeCraftingRoom = payload.payload;
    },
  },
});

export const { setInHouse, setActiveAltarHouse, setActiveCraftingRoom } = houseSlice.actions;
export default houseSlice.reducer;
