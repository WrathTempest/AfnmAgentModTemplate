import { getEquippedFlames } from '../../../util/equippedFlames';
import { findFlameSlot, getFlameSlots } from '../../../util/getFlameSlots';
import { Box, Popover, Typography } from '@mui/material';
import React, { useCallback, useRef, useState } from 'react';
import { isEqual } from 'lodash';
import { inventoryItemKind } from '../../../data/tutorial/tutorialIds';
import { Item, ItemDesc } from '../../../types/item';
import { advanceTutorial } from '../../../store/slices/tutorialSlice';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import TutorialWrapper from '../../tutorial/TutorialWrapper';
import ItemComponent from '../ItemComponent';
import { getFullItem } from '../../../util/getFullItem';
import { getInventoryItemActions, getInventoryUseGroups, hasInventoryHandler } from './itemActions';
import { useItemActionContext } from './useItemActions';
import { modHooksRegistry } from '../../../mod/modHooks';
import { InventoryActions } from './InventoryActions';
import { opensCrystalDialog } from './inventoryActionDialogs';
import { isItemInEquipmentLoadout } from '../../../util/isItemInEquipmentLoadout';
import { itemsMatch, getItemKey } from '../../../util/itemMatching';
import { toggleFavoriteItem } from '../../../store/slices/inventorySlice';
import { GameButton } from '../../mui/GameButton';
import { t } from '../../../util/translation';

interface InventoryItemProps {
  actionsOnly?: boolean;
  item: Item;
  onClose?: () => void;
}

const InventoryItem: React.FC<InventoryItemProps> = ({ item, onClose, actionsOnly }) => {
  const [clicked, setClicked] = useState(false);
  const context = useItemActionContext(item, onClose ?? setClicked);
  const { player, inventory, dispatch, playSfx, getCombatEntity: getPlayerCombatEntity } = context;
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();

  const itemKey = getItemKey(item);
  const isFavorited = (inventory.favoritedItems ?? []).includes(itemKey);

  const ref = useRef<HTMLDivElement>(null);

  const equipped: (ItemDesc | undefined)[] = [
    player.clothing,
    ...player.talismans,
    ...player.artefacts,
    player.cauldron,
    ...getEquippedFlames(player),
  ];

  let existing: ItemDesc | undefined = undefined;
  if (item.kind === 'clothing') {
    existing = player.clothing;
  } else if (item.kind === 'talisman') {
    existing = player.talismans.length > 0 ? player.talismans[0] : undefined;
  } else if (item.kind === 'artefact') {
    existing = player.artefacts.length > 0 ? player.artefacts[0] : undefined;
  } else if (item.kind === 'cauldron') {
    existing = player.cauldron;
  } else if (item.kind === 'flame') {
    const flames = getEquippedFlames(player);
    existing = flames[findFlameSlot(flames, item, getFlameSlots(getPlayerCraftingEntity()))];
  } else if (item.kind === 'mount') {
    existing = player.mount;
  }

  // Items with registered handlers stay clickable even when they have no
  // inventory action (see issue #9082). Battle treasures also open the
  // popover so players can change their auto-favorite state.
  // Resolving some actions walks the entire ring. Closed rows only need the
  // full list if a mod can make an otherwise inert item interactive.
  const groups = clicked || actionsOnly || modHooksRegistry.hasItemActionHooks(item.kind)
    ? getInventoryItemActions(context).groups
    : undefined;
  const hasHandlers = Boolean(
    groups?.length || (item.kind === 'misc'
      ? (groups ?? getInventoryUseGroups(context)).length
      : hasInventoryHandler(item.kind)) ||
      item.actions?.length,
  );
  const isBattleTreasure = item.kind === 'battle_treasure';

  // When no inventory action exists for this item but the kind still has
  // registered handlers, surface a short note pointing the player at where
  // the item is actually used instead of an empty popover body.
  const getContextMessage = (): string | undefined => {
    if (!hasHandlers) return undefined;

    if (item.kind === 'pill') {
      if (item.pillKind === 'crafting') {
        return t('Only usable in Crafting');
      }
      if (item.pillKind === 'combat') {
        return t('Only usable in Combat');
      }
    }

    return undefined;
  };

  const onClick = useCallback(() => {
    if (opensCrystalDialog(item, inventory.favoritedItems)) {
      context.openCrystals();
    } else {
      setClicked(true);
    }
    playSfx('OpenEquip');
    dispatch(advanceTutorial(inventoryItemKind + item.kind));
  }, [playSfx, dispatch, item, context, inventory.favoritedItems]);

  const inLoadout = isItemInEquipmentLoadout(item, player.storedEquipmentLoadouts);

  const actionPanel = () => (
    <Box
      aria-live="assertive"
      sx={{
        p: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {(() => {
        if (groups?.length) {
          return <InventoryActions groups={groups} />;
        }
        const contextMessage = getContextMessage();
        if (contextMessage) {
          return (
            <Typography
              sx={{
                fontSize: '120%',
                color: 'text.secondary',
                textAlign: 'center',
              }}
            >
              {contextMessage}
            </Typography>
          );
        }
        return null;
      })()}
      {(isBattleTreasure ||
        item.kind === 'clothing' ||
        item.kind === 'talisman' ||
        item.kind === 'artefact' ||
        item.kind === 'cauldron' ||
        item.kind === 'flame' ||
        item.kind === 'mount' ||
        item.kind === 'misc' ||
        item.kind === 'attunement_gem' ||
        isFavorited) && (
        <GameButton
          onClick={() => {
            dispatch(toggleFavoriteItem(itemKey));
            playSfx('SelectItem');
            context.setClicked(false);
          }}
          sx={{
            mt: 1,
          }}
        >
          {isFavorited ? t('Unfavourite') : t('Favourite')}
        </GameButton>
      )}
    </Box>
  );

  return (
    <>
      {!actionsOnly && <GameTooltip
        controllerComparison={Boolean(existing)}
        provider={() => (
          <ItemTooltip
            item={item}
            equipped={existing ? getFullItem(existing) : undefined}
            entity={getPlayerCombatEntity()}
            craftingEntity={getPlayerCraftingEntity()}
            player={player}
          />
        )}
      >
        <TutorialWrapper elementId={inventoryItemKind + item.kind}>
          <Box>
            <Box
              ref={ref}
              data-controller-item-container
              sx={{
                mb: 1,
                ml: 1,

                // DOM performance optimizations
                contain: 'layout style paint',

                willChange: 'auto',

                // Force GPU layer
                transform: 'translateZ(0)',

                backfaceVisibility: 'hidden',
              }}
            >
              <ItemComponent
                item={item}
                equipped={Boolean(equipped.find((e) => itemsMatch(e, item)))}
                onClick={hasHandlers || isBattleTreasure ? onClick : undefined}
                inLoadout={inLoadout}
              />
            </Box>
          </Box>
        </TutorialWrapper>
      </GameTooltip>}
      {actionsOnly && actionPanel()}
      {clicked && !actionsOnly && (
        <Popover
          anchorEl={ref.current}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          open={true}
          onClose={() => setClicked(false)}
        >
          {actionPanel()}
        </Popover>
      )}
    </>
  );
};

export const MemoInventoryItem = React.memo(InventoryItem, isEqual);
