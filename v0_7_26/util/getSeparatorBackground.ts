import { Theme } from '@mui/material';

/**
 * Returns a consistent separator/divider background that fades at the edges.
 * Use this for group headers, section dividers, and similar UI separators.
 * Matches the visual appearance of the OldPaper texture overlay.
 */
export const getSeparatorBackground = (theme: Theme): string => {
  // The OldPaper texture overlaid on the background creates a warm tan/beige appearance
  // Dark mode: slightly lighter warm brown to match the paper texture appearance
  // Light mode: warm light tan matching the paper texture appearance
  const color = theme.palette.mode === 'dark' ? '34, 29, 24' : '220, 215, 205';

  return `linear-gradient(
    to right,
    transparent 0%,
    rgba(${color}, 0.3) 5%,
    rgba(${color}, 0.9) 10%,
    rgba(${color}, 0.9) 90%,
    rgba(${color}, 0.3) 95%,
    transparent 100%
  )`;
};
