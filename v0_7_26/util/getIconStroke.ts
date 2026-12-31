import { Theme } from '@mui/material';

/**
 * Returns the appropriate stroke color for icons based on the current theme mode.
 * In dark mode, uses a lighter stroke for better visibility.
 * In light mode, uses black stroke for traditional appearance.
 */
export const getIconStroke = (theme: Theme): string => {
  return theme.palette.mode === 'dark' ? '#382719ff' : 'black';
};
