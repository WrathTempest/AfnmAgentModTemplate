import React, { PropsWithChildren, useContext, useEffect } from 'react';
import { ModLoaderContext } from './ModLoaderContext';
import { useDispatch } from 'react-redux';
import { setActiveMods } from '../store/slices/modSlice';

const LoadedModPersistor: React.FC<PropsWithChildren> = ({ children }) => {
  const loadedMods = useContext(ModLoaderContext);
  const dispatch = useDispatch();

  useEffect(() => {
    if (loadedMods.loadedMods.length > 0) {
      // Store BOTH the canonical filename-based id (`modName`) and the
      // human-readable name from the mod's metadata. The save file embeds
      // this snapshot so the main-menu save card can match a loaded mod by
      // id first and fall back to name when the id isn't available.
      dispatch(
        setActiveMods(
          loadedMods.loadedMods.map((e) => ({
            id: e.modName,
            name: e.displayName ?? e.name,
          })),
        ),
      );
    }
  }, [loadedMods.loadedMods.join(',')]);

  return <>{children}</>;
};

export default React.memo(LoadedModPersistor);
