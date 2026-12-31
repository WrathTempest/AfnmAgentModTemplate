import React, { PropsWithChildren, useEffect, useMemo, useState } from 'react';
import { AppVersionContext, AppVersionContextProps } from './AppVersionContext';

const AppVersionContextProvider: React.FC<PropsWithChildren> = (props) => {
  const [appVersion, setAppVersion] = useState<string>('');

  const loadVersion = async () => {
    setAppVersion((await window.app?.getVersion()) ?? '');
  };

  useEffect(() => {
    loadVersion();
  }, []);

  const contextValue: AppVersionContextProps = useMemo(
    () => ({ version: appVersion }),
    [appVersion],
  );

  if (!appVersion) {
    return null;
  }

  return (
    <AppVersionContext.Provider value={contextValue}>{props.children}</AppVersionContext.Provider>
  );
};

export default React.memo(AppVersionContextProvider);
