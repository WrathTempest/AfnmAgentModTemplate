import React from 'react';

export interface ClearSaveContextProps {
  saveName?: string;
  clearSave: () => Promise<void>;
}

export const ClearSaveContext = React.createContext<ClearSaveContextProps>(
  {} as ClearSaveContextProps,
);
