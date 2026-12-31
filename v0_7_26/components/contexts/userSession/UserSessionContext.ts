import React from 'react';

export interface UserSessionContextProps {
  getValue: (key: string) => unknown;
  setValue: (key: string, value: unknown) => void;
  removeValue: (key: string) => void;
}

export const UserSessionContext = React.createContext<UserSessionContextProps>(
  {} as UserSessionContextProps,
);
