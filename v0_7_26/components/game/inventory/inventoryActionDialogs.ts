import { createContext, useContext, type ReactNode } from 'react';
import { modHooksRegistry } from '../../../mod/modHooks';
import type { Item } from '../../../types/item';
import { getItemKey } from '../../../util/itemMatching';
import type { OpenItem } from './itemAction';

// Keep the action menu reachable when a stack has other commands alongside Use.
export function opensCrystalDialog(item: Item, favorites: readonly string[] = []) {
  return (
    item.kind === 'technique' &&
    item.subKind === 'crystal' &&
    !item.actions?.length &&
    !modHooksRegistry.hasItemActionHooks(item.kind) &&
    !favorites.includes(getItemKey(item))
  );
}

export type InventoryItemDialog = {
  kind: 'enchantment' | 'enchantItem' | 'appearance' | 'crystals' | 'redistribution';
  item: Item;
};

interface InventoryActionDialogs {
  setResult: (result: ReactNode) => void;
  setOpenItem: (item: OpenItem) => void;
  setDialog: (dialog: InventoryItemDialog | undefined) => void;
  openingCrystal: boolean;
}

export const InventoryActionDialogsContext = createContext<InventoryActionDialogs | undefined>(
  undefined,
);

export function useInventoryActionDialogs() {
  const dialogs = useContext(InventoryActionDialogsContext);
  if (!dialogs) throw new Error('Inventory actions require an InventoryActionHost');
  return dialogs;
}
