import React from 'react';

export const textSpeeds: ['slow', 'normal', 'fast', 'instant'] = [
  'slow',
  'normal',
  'fast',
  'instant',
];
export type TextSpeed = (typeof textSpeeds)[number];

export const textSpeedToName: Record<TextSpeed, string> = {
  slow: 'Slow',
  normal: 'Normal',
  fast: 'Fast',
  instant: 'Instant',
};

export interface ThemeContextProps {
  fontSize: number;
  setFontSize: (fontSize: number) => void;
  textSpeed: TextSpeed;
  setTextSpeed: (textSpeed: TextSpeed) => void;
  darkMode: boolean;
  setDarkMode: (darkMode: boolean) => void;
}

export const ThemeContext = React.createContext<ThemeContextProps>({} as ThemeContextProps);
