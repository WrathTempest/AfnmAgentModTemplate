import { Theme } from '@mui/material';

/**
 * Returns a color for amount/stat values that works well in both light and dark modes.
 */
export const getAmountColor = (theme: Theme): string => {
  return theme.palette.mode === 'dark' ? '#ff6b6b' : '#9c0f03';
};

/**
 * Returns a color for reference values that works well in both light and dark modes.
 */
export const getRefColor = (theme: Theme): string => {
  return theme.palette.mode === 'dark' ? '#ff66ff' : '#a1029e';
};
