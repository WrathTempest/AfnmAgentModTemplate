import type { ReactNode } from 'react';

/** An action rendered by InventoryActions. tutorialId connects the button to the game tutorial. */
export interface InventoryActionButton {
  key?: string;
  label: ReactNode;
  subtitle?: ReactNode;
  onClick: () => void;
  disabled?: boolean;
  variant?: 'button' | 'icon';
  icon?: ReactNode;
  tooltip?: ReactNode;
  tutorialId?: string;
}

export interface InventoryActionGroup {
  id: string;
  title?: ReactNode;
  content?: ReactNode;
  renderButtons?: (buttons: InventoryActionButton[]) => ReactNode;
  buttons: InventoryActionButton[];
}

export interface InventoryItemActions {
  groups: InventoryActionGroup[];
  usageRestricted: boolean;
  /** Whether the item belongs in the inventory's Usable filter. */
  hasUseAction: boolean;
}
