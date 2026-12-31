import React, { useMemo, PropsWithChildren } from 'react';
import { TextSpeed, ThemeContext } from './ThemeContext';
import { useStickyState } from '../../hooks/useStickyState';

export const ThemeContextProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const [fontSize, setFontSize] = useStickyState<number>(15, 'fontSize');
  const [textSpeed, setTextSpeed] = useStickyState<TextSpeed>('normal', 'textSpeed');
  const [darkMode, setDarkMode] = useStickyState<boolean>(true, 'darkMode');

  const contextValue = useMemo(
    () => ({ fontSize, setFontSize, textSpeed, setTextSpeed, darkMode, setDarkMode }),
    [fontSize, textSpeed, darkMode],
  );

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
};
