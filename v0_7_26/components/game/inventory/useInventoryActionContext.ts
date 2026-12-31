import { useMemo, useSyncExternalStore } from 'react';
import { modHooksRegistry } from '../../../mod/modHooks';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import type { AppDispatch } from '../../../store';
import { selectInventoryActionState, resolveInventoryActionState } from './inventoryActionState';
import { useGameFlags } from '../../hooks/useGameFlags';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';

export function useInventoryActionContext() {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();

  const state = useSelector(selectInventoryActionState, shallowEqual);
  const dispatch = useDispatch<AppDispatch>();
  const itemActionsRevision = useSyncExternalStore(
    modHooksRegistry.subscribeItemActions,
    modHooksRegistry.getItemActionsRevision,
    modHooksRegistry.getItemActionsRevision,
  );

  return useMemo(
    () => ({
      ...resolveInventoryActionState(state, flags),
      dispatch,
      playSfx,
      itemActionsRevision,
      getCombatEntity: getPlayerCombatEntity,
    }),
    [state, flags, dispatch, playSfx, itemActionsRevision, getPlayerCombatEntity],
  );
}
