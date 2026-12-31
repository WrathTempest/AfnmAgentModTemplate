import React, { FC, PropsWithChildren, useCallback, useMemo, useRef, useState } from 'react';
import { UserSessionContext, UserSessionContextProps } from './UserSessionContext';

const UserSessionState: FC<PropsWithChildren> = (props) => {
  const [values, setValues] = useState<Record<string, unknown>>({});
  const valuesRef = useRef<Record<string, unknown>>(values);
  valuesRef.current = values;

  const getValue = useCallback((name: string) => {
    return valuesRef.current[name];
  }, []);

  const setValue = useCallback((name: string, value: unknown) => {
    const newVals = { ...valuesRef.current };
    newVals[name] = value;

    valuesRef.current = newVals;
    setValues(newVals);
  }, []);

  const removeValue = useCallback((name: string) => {
    const newVals = { ...valuesRef.current };
    delete newVals[name];

    valuesRef.current = newVals;
    setValues(newVals);
  }, []);

  const contextValue: UserSessionContextProps = useMemo(
    () => ({
      getValue,
      setValue,
      removeValue,
    }),
    [values],
  );

  return (
    <UserSessionContext.Provider value={contextValue}>{props.children}</UserSessionContext.Provider>
  );
};

const MemoUserSessionState = React.memo(UserSessionState);
export default MemoUserSessionState;
