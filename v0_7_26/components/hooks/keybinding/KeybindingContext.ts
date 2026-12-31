import React from 'react';

export interface ControllerKeybindingAction {
  run: () => void;
  label?: string;
}

export interface KeybindingContextProps {
  registerScope: (
    priority: number,
    bindings: Record<string, () => void>,
    disableSpaceOverride: boolean,
    controllerLabels?: Readonly<Record<string, string>>,
  ) => string;
  unregisterScope: (id: string) => void;
  printScopes: () => void;
  /** Forward a keydown that the dialog's MUI wrapper would otherwise swallow. */
  handleDialogKeyDown?: (event: KeyboardEvent) => void;
  invokeControllerAction?: (key: string, contextual?: boolean) => boolean;
  hasControllerAction?: (key: string, contextual?: boolean) => boolean;
  getControllerAction?: (
    key: string,
    contextual?: boolean,
  ) => ControllerKeybindingAction | undefined;
}

export interface KeybindingScope {
  id: string;
  priority: number;
  bindings: Record<string, () => void>;
  disableSpaceOverride?: boolean;
  controllerLabels?: Readonly<Record<string, string>>;
}

export const KeybindingContext = React.createContext<KeybindingContextProps>(
  {} as KeybindingContextProps,
);

export interface KeyStateContextProps {
  keyDown: Record<string, boolean>;
}

export const KeyStateContext = React.createContext<KeyStateContextProps>(
  {} as KeyStateContextProps,
);
