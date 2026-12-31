import { useContext, useEffect, useMemo, type PropsWithChildren } from 'react';
import { configureStore } from '@reduxjs/toolkit';
import { Provider, useSelector } from 'react-redux';
import { techniqueMap } from '../../../data/techniques/techniques';
import { rootReducer, type RootState } from '../../../store';
import { techniqueFromKnown } from '../../../util/techniqueFromKnown';
import { defaultCombatEntity } from '../../tooltip/defaultCraftingState';
import { TechniqueTooltip } from '../../tooltip/TechniqueTooltip';
import { extractTooltipText } from '../../tooltip/tooltipSearchText';
import { ModLoaderContext } from '../../../mod/ModLoaderContext';
import { getGlobalLanguage } from '../../../util/translation';
import { techniqueSearchStorage } from './techniqueSearchStorage';
import { TechniqueSearchContext, TechniqueSearchIndex } from './TechniqueSearchIndex';

export function TechniqueSearchProvider({ children }: PropsWithChildren) {
  const { loadedMods, failedMods } = useContext(ModLoaderContext);
  const known = useSelector((state: RootState) => state.player.player.knownTechniques);
  // UIRefreshWrapper remounts this provider when translations or mod content change.
  const index = useMemo(() => {
    const previewStore = configureStore({ reducer: rootReducer });
    return new TechniqueSearchIndex(
      (entry, ignoreMasteries) => {
        const technique = techniqueFromKnown(entry);
        return extractTooltipText(
          <Provider store={previewStore}>
            <TechniqueTooltip
              technique={ignoreMasteries ? { ...technique, mastery: undefined } : technique}
              entity={defaultCombatEntity}
              opponent={undefined}
            />
          </Provider>,
        );
      },
      loadedMods.length || failedMods.length
        ? undefined
        : techniqueSearchStorage(getGlobalLanguage()),
    );
  }, [loadedMods, failedMods]);
  useEffect(() => index.warm(known), [index, known]);
  useEffect(() => index.warm(Object.keys(techniqueMap).map((name) => ({ name }))), [index]);
  return (
    <TechniqueSearchContext.Provider value={index}>{children}</TechniqueSearchContext.Provider>
  );
}
