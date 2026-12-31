import { buttonCornerBackground } from '../mui/buttonCornerBackground';
import { buttonSelectedStyles } from '../mui/buttonSelectedStyles';
import type { Theme } from '@mui/material/styles';

const focusedButton =
  'html[data-controller-active="true"] :is(button,[role="button"],.MuiButtonBase-root)[data-controller-focus="true"]';
const gameButton = `${focusedButton}[data-game-button]`;
const enabledGameButton = `${gameButton}:not(:disabled):not([aria-disabled="true"])`;

/** Only GameButtons use the selected surface. Other controls retain their own artwork. */
export const controllerButtonFocusStyles = (theme: Theme) => ({
  [focusedButton]: {
    transition: 'none !important',
  },
  [`${focusedButton}[data-controller-focus-shape="round"]`]: {
    outline: '2px solid var(--controller-focus-outline, #f0cd70) !important',
    outlineOffset: '2px',
  },
  [`${focusedButton} .MuiTouchRipple-root`]: {
    display: 'none !important',
  },
  [gameButton]: {
    outline: 'none !important',
  },
  [`${gameButton}[data-controller-focus-static="true"]`]: {
    position: 'relative',
  },
  [enabledGameButton]: {
    background: `${buttonSelectedStyles.background} !important`,
    boxShadow: `${buttonSelectedStyles.boxShadow} !important`,
  },
  [`${gameButton}::after`]: {
    ...buttonCornerBackground,
    content: '""',
    display: 'block !important',
    position: 'absolute',
    inset: '0 !important',
    width: 'auto !important',
    height: 'auto !important',
    borderRadius: 'inherit',
    backgroundImage: `${buttonCornerBackground.backgroundImage} !important`,
    backgroundPosition: 'left top, right top, right bottom, left bottom',
    opacity: '1 !important',
    filter: 'none !important',
    pointerEvents: 'none',
  },
  [`${gameButton}[data-controller-focus-shape="round"]::after`]: {
    backgroundImage: 'none !important',
    border: '2px solid var(--controller-focus-outline, #d5ad4b) !important',
    borderImage: 'none !important',
    inset: '2px !important',
  },
  ...(theme.palette.mode === 'light'
    ? {
        ':root': {
          '--controller-focus-outline': '#674100',
          '--controller-virtual-focus-outline': '#674100',
          '--controller-virtual-focus-shadow': '0 0 0 2px #fffaf0, 0 0 12px 3px #a66b00',
        },
      }
    : {}),
});
