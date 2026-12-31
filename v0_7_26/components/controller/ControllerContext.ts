import { createContext } from 'react';
import type { ControllerContextValue } from './controllerTypes';

export const ControllerContext = createContext<ControllerContextValue>({
  active: false,
  inspecting: false,
  family: 'xbox',
  inspections: [],
  setInspectionTarget: () => {},
  registerTooltip: () => () => {},
  focusTooltip: () => {},
  inspectTooltip: () => {},
  registerActions: () => () => {},
});
export const ControllerInspectionOwnerContext = createContext<string | undefined>(undefined);

export const ControllerSettingsContext = createContext({
  open: false,
  close: () => {},
});
