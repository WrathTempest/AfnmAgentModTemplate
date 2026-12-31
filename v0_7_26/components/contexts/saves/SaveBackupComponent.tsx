import React, { PropsWithChildren, useCallback, useContext, useEffect, useMemo } from 'react';
import { ReactReduxContext } from 'react-redux';
import type { RootState } from '../../../store';
import { SaveBackupContext, SaveBackupContextProps } from './SaveBackupContext';
import { getBackupFolderName } from './getBackupFolderName';

export const SaveBackupComponent: React.FC<PropsWithChildren> = ({ children }) => {
  const reduxContext = useContext(ReactReduxContext);

  const doSave = useCallback((name: string) => {
    const state: RootState = reduxContext?.store.getState();
    if (state && state.newGame.characterCreated) {
      const saveName = getBackupFolderName(state);
      // Always write a `.json` file. Without the extension the backup is
      // filtered out of the restore list (discoverSaveBackups only lists
      // `.json` files) and its metadata write path collides with the save
      // itself. Callers such as the pre-breakthrough backup pass a bare name.
      const fileName = name.endsWith('.json') ? name : name + '.json';
      window.myFS?.writeSaveBackup(saveName, fileName, JSON.stringify(state));
    }
  }, []);

  useEffect(() => {
    doSave('load.json');

    const interval5min = setInterval(
      () => {
        doSave('backup5min.json');
      },
      5 * 60 * 1000,
    );

    const interval15min = setInterval(
      () => {
        doSave('backup15min.json');
      },
      15 * 60 * 1000,
    );

    const interval30min = setInterval(
      () => {
        doSave('backup30min.json');
      },
      30 * 60 * 1000,
    );

    return () => {
      clearInterval(interval5min);
      clearInterval(interval15min);
      clearInterval(interval30min);
    };
  }, [reduxContext]);

  const contextValue: SaveBackupContextProps = useMemo(
    () => ({
      doSave,
    }),
    [doSave],
  );

  return <SaveBackupContext.Provider value={contextValue}>{children}</SaveBackupContext.Provider>;
};
