import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { IsDebugContext, IsDebugContextProps } from './IsDebugContext';

const IsDebugContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [isDebug, setIsDebug] = useState<boolean | undefined>(undefined);
  const [isDebugOverride, setIsDebugOverride] = useState<boolean | undefined>(undefined);

  const loadIsDebug = async () => {
    setIsDebug((await window.app?.getIsDev()) ?? false);
    setIsDebugOverride((await window.app?.getDevOverride()) ?? false);
  };

  useEffect(() => {
    loadIsDebug();
  }, []);

  const contextValue: IsDebugContextProps = useMemo(
    () => ({ isDebug: isDebug === true, isDebugOverride: isDebugOverride === true }),
    [isDebug, isDebugOverride],
  );

  if (isDebug === undefined) {
    return null;
  }

  return <IsDebugContext.Provider value={contextValue}>{props.children}</IsDebugContext.Provider>;
};

export default React.memo(IsDebugContextProvider);
