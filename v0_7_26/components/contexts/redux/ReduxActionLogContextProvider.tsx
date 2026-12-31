import React, { PropsWithChildren, useMemo, useRef } from 'react';
import type { DiagnosticValue } from '../../../util/gameActionDiagnostics';
import { ReduxActionLogContext, ReduxActionLogContextProps } from './ReduxActionLogContext';

export const ReduxActionLogContextProvider: React.FC<PropsWithChildren> = (props) => {
  const logRef = useRef<DiagnosticValue[]>([]);

  const contextValue: ReduxActionLogContextProps = useMemo(() => ({ logRef }), [logRef]);

  return (
    <ReduxActionLogContext.Provider value={contextValue}>
      {props.children}
    </ReduxActionLogContext.Provider>
  );
};
