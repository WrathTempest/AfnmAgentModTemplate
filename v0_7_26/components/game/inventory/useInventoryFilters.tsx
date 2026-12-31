import { useContext, useMemo } from 'react';
import { Provider, useDispatch, useStore } from 'react-redux';
import type { AppDispatch, RootState } from '../../../store';
import type { BreakthroughState } from '../../../types/breakthrough';
import type { PlayerEntity } from '../../../types/entity';
import type { InventoryFilters } from '../../../types/inventoryHelpers';
import type { Item } from '../../../types/item';
import { fuzzyMatch } from '../../../util/fuzzyMatch';
import { createPlayerCombatEntityGetters } from '../../../util/getPlayerCombatEntity';
import { createPlayerCraftingEntityGetters } from '../../../util/getPlayerCraftingEntity';
import { matchesItemCategory } from '../../../util/groupItems';
import { getPlayerEntityCacheRevision } from '../../../util/playerEntityCacheRevision';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { GameFlagsContext } from '../../contexts/gameFlags/createGameFlagsContext';
import { PlayerEntitiesContext } from '../../contexts/playerEntities/createPlayerEntitiesContext';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { createTooltipSearchText } from '../../tooltip/tooltipSearchText';
import { resolveInventoryActionState, selectInventoryActionState } from './inventoryActionState';
import { hasInventoryUseAction } from './itemActions';
import type { useInventoryActionContext } from './useInventoryActionContext';

/** Cheap first pass. Full tooltip rendering can be deferred for the remaining items. */
export const matchesInventorySummary = (item: Item, query: string): boolean =>
  fuzzyMatch(
    `${t(item.displayName ?? item.name)} ${t(item.description)}`.toLowerCase(),
    query.toLowerCase(),
  );

export function useInventoryFilters(
  player: PlayerEntity,
  breakthrough: BreakthroughState,
  actionContext?: ReturnType<typeof useInventoryActionContext>,
) {
  const store = useStore<RootState>();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const gameFlags = useContext(GameFlagsContext);
  const entities = useContext(PlayerEntitiesContext);
  const getters = useMemo(
    () =>
      entities ?? {
        ...createPlayerCombatEntityGetters(player, breakthrough),
        ...createPlayerCraftingEntityGetters(player, breakthrough),
      },
    [entities, player, breakthrough],
  );

  // Render against the same save and flags as the visible tooltip.
  const entityRevision = getPlayerEntityCacheRevision();
  const searchText = useMemo(
    () =>
      createTooltipSearchText<Item>(
        (item) => (
          <Provider store={store}>
            <GameFlagsContext.Provider value={gameFlags}>
              <ItemTooltip
                item={item}
                equipped={undefined}
                entity={getters.getPlayerCombatEntity()}
                craftingEntity={getters.getPlayerCraftingEntity()}
                player={player}
              />
            </GameFlagsContext.Provider>
          </Provider>
        ),
        String(entityRevision),
      ),
    [getters, player, store, gameFlags, entityRevision],
  );

  const filters = useMemo<InventoryFilters>(() => {
    const isUsableItem = (item: Item) => {
      const context =
        actionContext ??
        resolveInventoryActionState(
          selectInventoryActionState(store.getState()),
          gameFlags?.get().flags ?? {},
        );
      return hasInventoryUseAction({
        ...context,
        item,
        dispatch,
        playSfx,
        getCombatEntity: getters.getPlayerCombatEntity,
        setClicked: () => {},
        setResult: () => {},
      });
    };
    return {
      isUsableItem,
      matchesInventoryCategory: (item, category) =>
        category === 'usable'
          ? isUsableItem(item)
          : matchesItemCategory(item, category, store.getState().inventory.favoritedItems),
      matchesInventorySearch: (item, query) =>
        matchesInventorySummary(item, query) || fuzzyMatch(searchText(item), query.toLowerCase()),
    };
  }, [actionContext, dispatch, gameFlags, getters, playSfx, searchText, store]);

  return { filters, searchText };
}
