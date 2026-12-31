import React from 'react';

export interface AppVersionContextProps {
  version: string;
}

export const AppVersionContext = React.createContext<AppVersionContextProps>({
  version: '',
} as AppVersionContextProps);
