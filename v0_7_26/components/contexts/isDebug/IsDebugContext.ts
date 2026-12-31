import React from 'react';

export interface IsDebugContextProps {
  isDebug: boolean;
  isDebugOverride: boolean;
}

export const IsDebugContext = React.createContext<IsDebugContextProps>({
  isDebug: true,
  isDebugOverride: false,
} as IsDebugContextProps);
