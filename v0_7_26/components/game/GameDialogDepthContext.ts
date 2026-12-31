import React from 'react';

export interface GameDialogDepthContextProps {
  depth: number;
  id?: string;
  /**
   * Priority for child keybinding scopes. Defaults to the dialog's own
   * `useKeybinding` priority (depth + 1). A dialog can override this via the
   * `keybindingPriority` prop so its inner components (e.g. GameButton) share
   * the same integer priority as the dialog's Escape scope. This is how the
   * bug-report dialog (priority 1000) keeps its child buttons Enter-active
   * while suppressing screen-scope hotkeys.
   */
  priority: number;
}

export const GameDialogDepthContext = React.createContext<GameDialogDepthContextProps | undefined>(
  undefined,
);
