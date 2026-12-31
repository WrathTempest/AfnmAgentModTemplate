import React from 'react';

export interface SaveBackupContextProps {
  doSave: (name: string) => void;
}

export const SaveBackupContext = React.createContext<SaveBackupContextProps>(
  {} as SaveBackupContextProps,
);
