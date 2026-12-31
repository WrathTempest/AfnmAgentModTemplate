import { getItemKey } from '../../util/itemMatching';
import { useSelector } from 'react-redux';
import { Item } from '../../types/item';
import type { RootState } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import { Box, Divider, Typography } from '@mui/material';
import { useMemo } from 'react';
import { realms, realmToName, realmToTier } from '../../types/realm';
import { usePlayerCraftingEntities } from '../hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../tooltip/GameTooltip';
import { GameTooltipBox } from '../tooltip/GameTooltipBox';
import { ItemTooltip } from '../tooltip/ItemTooltip';
import ItemComponent from './ItemComponent';
import { usePlayerCombatEntities } from '../hooks/usePlayerCombatEntities';

import GestureGroupedVirtuoso from '../mui/GestureGroupedVirtuoso';
import { compareItem, itemBelongsInRealmGroup } from '../../util/groupItems';
import { itemKinds } from '../../types/item';
import { rarities } from '../../types/rarity';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { t } from '../../util/translation';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { itemSelectionFlow } from '../../mcp/itemSelectionFlow';

export interface AdditionalPickerItem {
  item: Item;
  onClick: () => void;
}

interface ItemPickerProps {
  isValid: (item: Item) => boolean;
  onClick: (item: Item) => void;
  noValidMessage: string;
  getItemCaption?: (item: Item) => React.ReactNode;
  disableTooltips?: boolean;
  renderItemOverlay?: (item: Item) => React.ReactNode;
  getItemOrder?: (item: Item) => number;
  renderGroupLabel?: (label: string, items: Item[]) => React.ReactNode;
  initialRealm?: Item['realm'];
  additionalItems?: { categoryName: string; items: AdditionalPickerItem[] }[];
  isDisabled?: (item: Item) => boolean;
  disabledTooltip?: string;
  mode?: 'inventory' | 'expedition';
  // Issue #7709: lets the caller list items from a source other than
  // state.inventory.items (e.g. expedition.foundItems for the Unstable
  // Rift duplicate mechanic). When provided, the picker uses this list
  // instead of the player's inventory.
  customItems?: Item[];
}

interface GroupData {
  realm: string;
  count: number;
  isAdditional: boolean;
}

export const ItemPicker: React.FC<ItemPickerProps> = (props) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const inventory = useSelector((state: RootState) => state.inventory);
  const player = useSelector((state: RootState) => state.player.player);
  const expeditionName = useSelector((state: RootState) => state.expedition.name);
  const playerState = getPlayerCombatEntity();
  const mode = props.mode ?? 'inventory';

  // Group items by realm
  const { groups, rows } = useMemo(() => {
    const items = (props.customItems ?? inventory.items.map((e) => getFullItem(e))).filter(
      props.isValid,
    );
    const groups: GroupData[] = [];
    const rows: Item[][] = [];

    // Add additional items first if available
    if (props.additionalItems) {
      for (const group of props.additionalItems) {
        if (group.items.length === 0) continue;

        groups.push({ realm: group.categoryName, count: 1, isAdditional: true });
        rows.push(group.items.map((e) => e.item));
      }
    }

    // Group by realm
    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];
      const realmItems = items
        .filter((e) => itemBelongsInRealmGroup(e, realm, player.realm))
        .sort(
          (a, b) =>
            itemKinds.indexOf(a.kind) - itemKinds.indexOf(b.kind) ||
            rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
            compareItem(a, b),
        );

      if (realmItems.length === 0) {
        continue;
      }

      groups.push({ realm, count: 1, isAdditional: false });
      rows.push(realmItems);
    }

    return { groups, rows };
  }, [inventory.items, props.isValid, props.additionalItems, props.customItems, player.realm]);

  // Return empty message if no items found
  if (rows.length === 0) {
    return (
      <Box
        sx={{
          flexGrow: 1,
          position: 'relative',
        }}
      >
        <Typography
          sx={{
            fontSize: '120%',
            m: 2,
            textAlign: 'center',
          }}
        >
          <i>{props.noValidMessage}</i>
        </Typography>
      </Box>
    );
  }

  const initialGroup = groups.findIndex((group) => group.realm === props.initialRealm);
  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
      }}
    >
      <GameFlowBinding flow={() => itemSelectionFlow(rows.flatMap((items, rowIndex) => items.map((item, itemIndex) => {
        const additional = groups[rowIndex].isAdditional
          ? props.additionalItems?.filter((entry) => entry.items.length > 0)[rowIndex]?.items[itemIndex]
          : undefined;
        return {
          id: `${rowIndex}:${itemIndex}:${getItemKey(item)}`,
          item,
          disabled: props.isDisabled?.(item) ?? false,
          select: () => additional ? additional.onClick() : props.onClick(item),
        };
      })), props.disabledTooltip)} />
      <GestureGroupedVirtuoso
        initialTopMostItemIndex={initialGroup > 0 ? initialGroup : undefined}
        style={{ width: '100%', height: '100%', position: 'absolute' }}
        groupCounts={groups.map((g) => g.count)}
        itemContent={(index, groupIndex) => {
          const group = groups[groupIndex];
          const items = rows[index];
          const isAdditional = group.isAdditional;

          return (
            <Box
              key={`${group.realm}-items-${index}`}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                mr: 1,
                // Virtuoso measures the row without its outer margins.
                ...(props.renderGroupLabel ? { pb: '10px' } : { mb: 1 }),
              }}
            >
              {items.map((item, itemIndex) => {
                const caption = props.getItemCaption?.(item);
                const captionElement = caption && <Typography align="center">{caption}</Typography>;
                // Handle additional items differently
                if (isAdditional && props.additionalItems) {
                  const additionalItem = props.additionalItems.filter((entry) => entry.items.length > 0)[groupIndex]?.items[itemIndex];
                  if (additionalItem) {
                    const additionalDisabled = props.isDisabled?.(item) ?? false;
                    return (
                      <GameTooltip
                        disabled={props.disableTooltips}
                        key={`${getItemKey(item)}-${itemIndex}`}
                        provider={() =>
                          additionalDisabled && props.disabledTooltip ? (
                            <GameTooltipBox>
                              <Typography>{t(props.disabledTooltip)}</Typography>
                            </GameTooltipBox>
                          ) : (
                            <ItemTooltip
                              item={item}
                              equipped={undefined}
                              entity={playerState}
                              craftingEntity={getPlayerCraftingEntity()}
                              player={player}
                            />
                          )
                        }
                      >
                        <Box
                          sx={{
                            mt: 1,
                            ml: 1,
                          }}
                        >
                          <ItemComponent
                            item={item}
                            equipped={false}
                            disabled={additionalDisabled}
                            onClick={
                              additionalDisabled ? undefined : () => additionalItem.onClick()
                            }
                          />
                          {captionElement}
                        </Box>
                      </GameTooltip>
                    );
                  }
                }

                // Handle regular items
                const disabled = props.isDisabled?.(item) ?? false;
                const overlay = props.renderItemOverlay?.(item);
                return (
                  <GameTooltip
                    disabled={props.disableTooltips}
                    key={getItemKey(item)}
                    provider={() =>
                      disabled && props.disabledTooltip ? (
                        <GameTooltipBox>
                          <Typography>{t(props.disabledTooltip)}</Typography>
                        </GameTooltipBox>
                      ) : (
                        <ItemTooltip
                          item={item}
                          equipped={undefined}
                          entity={playerState}
                          craftingEntity={getPlayerCraftingEntity()}
                          player={player}
                        />
                      )
                    }
                  >
                    <Box
                      sx={{
                        mt: 1,
                        ml: 1,
                        position: props.renderItemOverlay ? 'relative' : undefined,
                        order: props.getItemOrder?.(item),
                        ...(props.renderItemOverlay && !overlay && {
                          '&:not(:hover)': { opacity: 0.68 },
                        }),
                      }}
                    >
                      <ItemComponent
                        item={item}
                        equipped={false}
                        removeOverlays={Boolean(overlay)}
                        disabled={disabled}
                        onClick={disabled ? undefined : () => props.onClick(item)}
                        expedition={expeditionName !== undefined && mode === 'expedition'}
                      />
                      {overlay}
                      {captionElement}
                    </Box>
                  </GameTooltip>
                );
              })}
            </Box>
          );
        }}
        groupContent={(i) => {
          const group = groups[i];
          const label = group.isAdditional
            ? t(group.realm)
            : t(`${realmToName[group.realm]} (${realmToTier[group.realm]})`);
          return (
            <Box
              key={group.realm}
              sx={[
                {
                  display: 'flex',
                  ...(props.renderGroupLabel ? { minHeight: 39, alignItems: 'center' } : { mt: 1 }),
                },
                (theme) => ({
                  background: props.renderGroupLabel
                    ? `${getSeparatorBackground(theme)} ${theme.palette.mode === 'dark' ? '#211e1d' : '#e8dfd9'}`
                    : getSeparatorBackground(theme),
                  mx: props.renderGroupLabel ? 0 : 2,
                }),
              ]}
            >
              <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3, opacity: 0.5 }} />
              <Typography
                sx={{
                  fontSize: props.renderGroupLabel ? '110%' : '120%',
                }}
              >
                {props.renderGroupLabel?.(label, rows[i]) ?? label}
              </Typography>
              <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 3, opacity: 0.5 }} />
            </Box>
          );
        }}
      />
    </Box>
  );
};
