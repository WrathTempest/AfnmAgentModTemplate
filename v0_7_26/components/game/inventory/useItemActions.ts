import { useMemo } from 'react';
import { shallowEqual, useSelector, useStore } from 'react-redux';
import type { RootState } from '../../../store';
import type { Item, ItemDesc } from '../../../types/item';
import { getFullItem } from '../../../util/getFullItem';
import { findMatchingItem } from '../../../util/itemMatching';
import { selectGameFlagsInput } from '../../../util/getFlags';
import { getGlobalModFlags } from '../../../util/globalModFlags';
import { modHooksRegistry } from '../../../mod/modHooks';
import { selectInventoryUsageRestricted } from './inventoryActionState';
import { useInventoryActionContext } from './useInventoryActionContext';
import { useInventoryActionDialogs } from './inventoryActionDialogs';
import { getInventoryItemActions } from './itemActions';
import type { ItemActionContext } from './itemAction';

const ignoreClick = () => {};

export function useItemActionContext(
  item: Item,
  setClicked: (clicked: boolean) => void = ignoreClick,
) {
  const state = useInventoryActionContext();
  const { setResult, setDialog } = useInventoryActionDialogs();
  return useMemo(
    () =>
      ({
        ...state,
        item,
        setClicked,
        setResult,
        openCrystals: () => setDialog({ kind: 'crystals', item }),
        setDoEnchant: (open) => setDialog(open ? { kind: 'enchantment', item } : undefined),
        setDoEnchantItem: (open) => setDialog(open ? { kind: 'enchantItem', item } : undefined),
        setDoAppearanceChange: (open) => setDialog(open ? { kind: 'appearance', item } : undefined),
        openStatRedistribution: () => setDialog({ kind: 'redistribution', item }),
      }) satisfies ItemActionContext,
    [state, item, setClicked, setResult, setDialog],
  );
}

export function useItemActions(desc: ItemDesc) {
  const owned = useSelector((state: RootState) => findMatchingItem(desc, state.inventory.items));
  const store = useStore<RootState>();
  const item = useMemo(() => getFullItem(owned), [owned]);
  const context = useItemActionContext(item);
  return useMemo(() => {
    if (!owned)
      return { groups: [], usageRestricted: context.usageRestricted, hasUseAction: false };
    const actions = getInventoryItemActions(context);
    const inputs = selectGameFlagsInput(store.getState());
    const modFlags = getGlobalModFlags();
    return {
      ...actions,
      groups: actions.groups.map((group) => ({
        ...group,
        buttons: group.buttons.map((button) => ({
          ...button,
          onClick: () => {
            // A replacement can retain a callback after a stack is spent, a
            // condition changes, or a mod unregisters the action.
            const current = store.getState();
            if (
              button.disabled ||
              selectInventoryUsageRestricted(current) !== context.usageRestricted ||
              !shallowEqual(inputs, selectGameFlagsInput(current)) ||
              modFlags !== getGlobalModFlags() ||
              context.itemActionsRevision !== modHooksRegistry.getItemActionsRevision()
            )
              return;
            button.onClick();
          },
        })),
      })),
    };
  }, [context, owned, store]);
}
