import { useCallback, useState } from 'react';
import type { PropsWithChildren } from 'react';
import { defaultTechniqueFilters } from '../../../store/slices/characterUiPreferencesSlice';
import type { TechniqueFilters } from '../../../types/reduxState';
import { TechniqueFilterContext } from './TechniqueFilterContext';

export const TechniqueFilterProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [filter, setFilter] = useState('all');
  const [filterMode, setFilterMode] = useState<'hide' | 'highlight'>('hide');
  const [filters, setFiltersState] = useState<TechniqueFilters>(() => ({
    ...defaultTechniqueFilters,
    masteries: [...defaultTechniqueFilters.masteries],
    effects: [...defaultTechniqueFilters.effects],
  }));
  const setFilters = useCallback((next: Partial<TechniqueFilters>) => {
    setFiltersState((current) => ({ ...current, ...next }));
  }, []);

  return (
    <TechniqueFilterContext.Provider
      value={{ filter, filterMode, filters, setFilter, setFilterMode, setFilters }}
    >
      {children}
    </TechniqueFilterContext.Provider>
  );
};
