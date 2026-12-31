import { createContext, useCallback, useContext } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import {
  defaultTechniqueFilters,
  setLifeformTechniqueFilter,
  setTechniqueFilter,
  setTechniqueFilterMode,
  setTechniqueFilters,
} from '../../../store/slices/characterUiPreferencesSlice';
import type { CharacterUiPreferencesState, TechniqueFilters } from '../../../types/reduxState';

export interface TechniqueFilterScope {
  filter: string;
  filterMode: CharacterUiPreferencesState['techniqueFilterMode'];
  filters: TechniqueFilters;
  setFilter: (filter: string) => void;
  setFilterMode: (mode: CharacterUiPreferencesState['techniqueFilterMode']) => void;
  setFilters: (filters: Partial<TechniqueFilters>) => void;
}

export type TechniqueFilterPreferenceScope = 'player' | 'lifeform';

export const TechniqueFilterContext = createContext<TechniqueFilterScope | undefined>(undefined);

export const useTechniqueFilterState = (preferenceScope: TechniqueFilterPreferenceScope = 'player') => {
  const scope = useContext(TechniqueFilterContext);
  const dispatch = useDispatch<AppDispatch>();
  const playerFilter = useSelector(
    (state: RootState) => state.characterUiPreferences.techniqueFilter,
  );
  const lifeformFilter = useSelector(
    (state: RootState) => state.characterUiPreferences.lifeformTechniqueFilter ?? 'all',
  );
  const playerFilterMode = useSelector(
    (state: RootState) => state.characterUiPreferences.techniqueFilterMode ?? 'hide',
  );
  const playerFilters = useSelector(
    (state: RootState) => state.characterUiPreferences.techniqueFilters ?? defaultTechniqueFilters,
  );

  const scopedSetFilter = scope?.setFilter;
  const scopedSetFilterMode = scope?.setFilterMode;
  const scopedSetFilters = scope?.setFilters;
  const updateFilter = useCallback(
    (filter: string) => {
      if (scopedSetFilter) scopedSetFilter(filter);
      else if (preferenceScope === 'lifeform') dispatch(setLifeformTechniqueFilter(filter));
      else dispatch(setTechniqueFilter(filter));
    },
    [dispatch, preferenceScope, scopedSetFilter],
  );
  const updateFilterMode = useCallback(
    (mode: CharacterUiPreferencesState['techniqueFilterMode']) => {
      if (scopedSetFilterMode) scopedSetFilterMode(mode);
      else dispatch(setTechniqueFilterMode(mode));
    },
    [dispatch, scopedSetFilterMode],
  );
  const updateFilters = useCallback(
    (filters: Partial<TechniqueFilters>) => {
      if (scopedSetFilters) scopedSetFilters(filters);
      else dispatch(setTechniqueFilters(filters));
    },
    [dispatch, scopedSetFilters],
  );

  return {
    filter: scope?.filter ?? (preferenceScope === 'lifeform' ? lifeformFilter : playerFilter),
    filterMode: scope?.filterMode ?? playerFilterMode,
    filters: scope?.filters ?? playerFilters,
    setFilter: updateFilter,
    setFilterMode: updateFilterMode,
    setFilters: updateFilters,
  };
};
