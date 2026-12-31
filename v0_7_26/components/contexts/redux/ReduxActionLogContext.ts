import React from 'react';
import type { DiagnosticValue } from '../../../util/gameActionDiagnostics';

export interface ReduxActionLogContextProps {
  logRef: React.MutableRefObject<DiagnosticValue[]>;
}

export const ReduxActionLogContext = React.createContext<ReduxActionLogContextProps>(
  {} as ReduxActionLogContextProps,
);
