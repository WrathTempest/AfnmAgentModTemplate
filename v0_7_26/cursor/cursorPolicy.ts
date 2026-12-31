// Installed at USER origin by the Electron preload, before the page paints.
// Author CSS (including inline !important) cannot re-enable the native cursor.
// Keep mode detection separate: never remove this rule to inspect a cursor.
export const cursorPolicy = `
  /* The game already uses a 100vw/100vh root. Keep document scrollbars outside
     the viewport. In-game scrolling remains on the existing nested scroll
     containers. */
  html, body { overflow: hidden !important; }
  *, *::before, *::after, *::marker, *::backdrop,
  *::-webkit-scrollbar, *::-webkit-scrollbar-button,
  *::-webkit-scrollbar-track, *::-webkit-scrollbar-track-piece,
  *::-webkit-scrollbar-thumb, *::-webkit-scrollbar-corner,
  *::-webkit-resizer {
    cursor: none !important;
  }
  * { resize: none !important; }
  /* Native scrollbars bypass CSS cursor selection. Use styled scrollbars. */
  *::-webkit-scrollbar { width: 14px; height: 14px; }
`;

export const cursorModeProperty = '--afnm-cursor-mode';

// Preserve normal system shapes whenever custom native cursors are unavailable
// or disabled. This never displays a renderer overlay.
export const systemCursorPolicy = `
  *, *::before, *::after, *::marker, *::backdrop,
  *::-webkit-scrollbar, *::-webkit-scrollbar-button,
  *::-webkit-scrollbar-track, *::-webkit-scrollbar-track-piece,
  *::-webkit-scrollbar-thumb, *::-webkit-scrollbar-corner,
  *::-webkit-resizer {
    cursor: var(--afnm-controller-cursor, var(--afnm-cursor-mode, auto)) !important;
  }
  html[data-controller-active='true'] {
    --afnm-controller-cursor: none !important;
  }
`;
