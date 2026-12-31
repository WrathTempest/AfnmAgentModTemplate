import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import {
  RecipeFilters,
  CharacterUiPreferencesState,
  PinnedReforgeItem,
  TechniqueFilters,
} from '../../types/reduxState';

const defaultRecipeFilters: RecipeFilters = {
  hideCompleted: false,
  hideLowerRealm: false,
  showOnlyCraftable: false,
  hideNoCraftSkill: false,
  recipeFilter: '',
  selectedRecipe: '',
  recipeBreadcrumb: [],
  pinnedRecipes: [],
  category: 'all',
  realmFilter: 'all',
};

export const defaultTechniqueFilters: TechniqueFilters = {
  usedInStance: false,
  notUsedInCycle: false,
  masteries: [],
  text: '',
  effects: [],
  excludeEffects: false,
};

const initialState: CharacterUiPreferencesState = {
  techniqueFilter: 'all',
  lifeformTechniqueFilter: 'all',
  techniqueFilterMode: 'hide',
  techniqueFilters: defaultTechniqueFilters,
  recipeFilters: defaultRecipeFilters,
  pinnedReforgeItems: [],
  pinnedQuickTravelLocations: [],
  currentTechniquesTab: undefined,
};

const characterUiPreferencesSlice = createSlice({
  name: 'characterUiPreferences',
  initialState,
  reducers: {
    setTechniqueFilter: (state, action: PayloadAction<string>) => {
      state.techniqueFilter = action.payload;
    },
    setLifeformTechniqueFilter: (state, action: PayloadAction<string>) => {
      state.lifeformTechniqueFilter = action.payload;
    },
    setTechniqueFilterMode: (
      state,
      action: PayloadAction<CharacterUiPreferencesState['techniqueFilterMode']>,
    ) => {
      state.techniqueFilterMode = action.payload;
    },
    setTechniqueFilters: (state, action: PayloadAction<Partial<TechniqueFilters>>) => {
      state.techniqueFilters = {
        ...defaultTechniqueFilters,
        ...state.techniqueFilters,
        ...action.payload,
      };
    },
    setCurrentTechniquesTab: (state, action: PayloadAction<string>) => {
      state.currentTechniquesTab = action.payload;
    },
    setLastSelectedVaultFloor: (
      state,
      action: PayloadAction<CharacterUiPreferencesState['lastSelectedVaultFloor']>,
    ) => {
      state.lastSelectedVaultFloor = action.payload;
    },
    setRecipeFilter: <K extends keyof RecipeFilters>(
      state: CharacterUiPreferencesState,
      action: PayloadAction<{ filterKey: K; value: RecipeFilters[K] }>,
    ) => {
      state.recipeFilters[action.payload.filterKey] = action.payload.value;
    },
    setPinnedRecipes: (state, action: PayloadAction<string[]>) => {
      state.recipeFilters.pinnedRecipes = action.payload;
    },
    setPinnedReforgeItems: (state, action: PayloadAction<PinnedReforgeItem[]>) => {
      state.pinnedReforgeItems = action.payload ?? [];
    },
    addPinnedReforgeItem: (state, action: PayloadAction<PinnedReforgeItem>) => {
      const item = action.payload;
      const exists = (state.pinnedReforgeItems ?? []).some(
        (e) =>
          e.itemName === item.itemName &&
          e.quality === item.quality &&
          e.harmony === item.harmony &&
          e.enchantmentKind === item.enchantmentKind &&
          e.enchantmentRarity === item.enchantmentRarity &&
          e.mode === item.mode,
      );
      if (!exists) {
        state.pinnedReforgeItems = [...(state.pinnedReforgeItems ?? []), item];
      }
    },
    removePinnedReforgeItem: (state, action: PayloadAction<PinnedReforgeItem>) => {
      const item = action.payload;
      state.pinnedReforgeItems = (state.pinnedReforgeItems ?? []).filter(
        (e) =>
          !(
            e.itemName === item.itemName &&
            e.quality === item.quality &&
            e.harmony === item.harmony &&
            e.enchantmentKind === item.enchantmentKind &&
            e.enchantmentRarity === item.enchantmentRarity &&
            e.mode === item.mode
          ),
      );
    },
    toggleQuickTravelPin: (state, action: PayloadAction<string>) => {
      const pinned = state.pinnedQuickTravelLocations ?? [];
      state.pinnedQuickTravelLocations = pinned.includes(action.payload)
        ? pinned.filter((e) => e !== action.payload)
        : [...pinned, action.payload];
    },
    moveQuickTravelPin: (state, action: PayloadAction<{ from: number; to: number }>) => {
      const pinned = [...(state.pinnedQuickTravelLocations ?? [])];
      const { from, to } = action.payload;
      if (from < 0 || from >= pinned.length || to < 0 || to >= pinned.length) {
        return;
      }
      const [moved] = pinned.splice(from, 1);
      pinned.splice(to, 0, moved);
      state.pinnedQuickTravelLocations = pinned;
    },
  },
});

export const {
  setTechniqueFilter,
  setLifeformTechniqueFilter,
  setTechniqueFilterMode,
  setTechniqueFilters,
  setCurrentTechniquesTab,
  setLastSelectedVaultFloor,
  setRecipeFilter,
  setPinnedRecipes,
  setPinnedReforgeItems,
  addPinnedReforgeItem,
  removePinnedReforgeItem,
  toggleQuickTravelPin,
  moveQuickTravelPin,
} = characterUiPreferencesSlice.actions;
export default characterUiPreferencesSlice.reducer;
