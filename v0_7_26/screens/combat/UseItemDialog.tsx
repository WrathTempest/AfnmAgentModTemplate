import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { itemSelectionFlow } from '../../mcp/itemSelectionFlow';
import { ScrollableTabs } from '../../components/mui/ScrollableTabs';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Divider, Tab,  Typography } from '@mui/material';
import Star from '@mui/icons-material/Star';
import StarBorder from '@mui/icons-material/StarBorder';
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { GameIconButton } from '../../components/mui/GameIconButton';
import ItemComponent from '../../components/game/ItemComponent';
import GestureGroupedVirtuoso from '../../components/mui/GestureGroupedVirtuoso';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { describeTechniqueEffects } from '../../components/tooltip/describeTechniqueEffects';
import {
  parseTooltipLine,
  extractNumericPlaceholders,
  finalizeTooltip,
} from '../../components/tooltip/tooltipUtils';
import { getBuffsFromEffects, isBuffAlreadyActive } from '../../combat/itemBuffUtils';
import { CombatEntity, PlayerEntity } from '../../types/entity';
import { InventoryItemState } from '../../types/reduxState';
import { rarityCostScaling } from '../../types/rarity';
import { realmScaling, realmToName, realmToTier } from '../../types/realm';
import { CombatItem, CombatPillItem, ConcoctionItem, Item } from '../../types';
import { ItemKind, itemKindPluralToName, itemKinds } from '../../types/item';
import { getFullItem } from '../../util/getFullItem';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { getVariablesFromEntity } from '../../util/getVariablesFromEntity';
import { groupItems } from '../../util/groupItems';
import { getEffectivePillToxicity } from '../../util/getEffectivePillToxicity';
import { insertNumericPlaceholders, t } from '../../util/translation';
import {
  PillTracking,
  getConsumedCountForStack,
  hasConsumedOncePerFight,
} from '../../combat/pillTracking';
import { getToxicityMultiplier } from '../../util/getResistance';
import type { AppDispatch, RootState } from '../../store';
import { updatePlayer } from '../../store/slices/playerSlice';

interface UseItemDialogProps {
  open: boolean;
  onClose: () => void;
  onUseItem: (item: CombatPillItem | ConcoctionItem | CombatItem) => void;
  inventory: { items: InventoryItemState[] };
  entity: CombatEntity;
  player: PlayerEntity;
  toxicity: number;
  maxtoxicity: number;
  pillTracking?: PillTracking;
}

export const UseItemDialog: React.FC<UseItemDialogProps> = ({
  open,
  onClose,
  onUseItem,
  inventory,
  entity,
  player,
  toxicity,
  maxtoxicity,
  pillTracking,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const savedPlayer = useSelector((state: RootState) => state.player.player);
  const playSfx = usePlaySfx();
  const [activeTab, setActiveTab] = useState<'pills' | ItemKind>('pills');

  if (!open) {
    return null;
  }

  const getValue = (item: Item): number => {
    return realmScaling[item.realm] * rarityCostScaling[item.rarity] * (item.valueTier ?? 1);
  };

  const toxMultiplier = getToxicityMultiplier(
    getVariablesFromEntity(entity).get('resistance') ?? 0,
  );

  // Adjust item stacks based on items already consumed this combat
  const adjustedInventory = inventory.items
    .map((item) => {
      const consumed = getConsumedCountForStack(pillTracking, item);
      if (consumed > 0) {
        return { ...item, stacks: Math.max(0, item.stacks - consumed) };
      }
      return item;
    })
    .filter((item) => item.stacks > 0);

  const oncePerFightConsumed = hasConsumedOncePerFight(pillTracking);

  // Each item kind present in inventory gets its own tab, so the player can
  // deploy all of one type (e.g. all formation parts, all bombs) without
  // scrolling through realm headers.
  const availableItemKinds: ItemKind[] = [];
  {
    const seenKinds = new Set<ItemKind>();
    for (const item of adjustedInventory.map(getFullItem)) {
      if ((item.kind === 'concoction' || item.kind === 'consumable') && !seenKinds.has(item.kind)) {
        seenKinds.add(item.kind);
        availableItemKinds.push(item.kind);
      }
    }
    availableItemKinds.sort((a, b) => itemKinds.indexOf(a) - itemKinds.indexOf(b));
  }

  const pillItems = adjustedInventory
    .map(getFullItem)
    .filter(
      (e) =>
        e.kind === 'pill' &&
        e.pillKind === 'combat' &&
        (e.toxicity > 0
          ? Math.max(1, Math.ceil(getEffectivePillToxicity(e, player.realm, toxMultiplier)))
          : 0) +
          toxicity <=
          maxtoxicity,
    )
    .sort((a, b) => getValue(b) - getValue(a));

  const activeTabIsAvailable =
    activeTab === 'pills' ? pillItems.length > 0 : availableItemKinds.includes(activeTab);
  const resolvedActiveTab = activeTabIsAvailable
    ? activeTab
    : pillItems.length > 0
      ? 'pills'
      : availableItemKinds[0] ?? 'pills';

  const isPillTab = resolvedActiveTab === 'pills';

  const displayItems = isPillTab
    ? pillItems
    : adjustedInventory
        .map(getFullItem)
        .filter((e) => e.kind === resolvedActiveTab)
        .sort((a, b) => getValue(b) - getValue(a));

  const groupedItems = groupItems(displayItems, player.realm, 'all', getValue);

  return (
    <GameDialog
      id="combat-use-item"
      onClose={onClose}
      showBackdrop={true}
      width="sm"
      removePad
      title={t('Use Item')}
    >
      <GameFlowBinding flow={() => itemSelectionFlow(
        adjustedInventory.map(getFullItem).flatMap((item, index) => {
          if (!(item.kind === 'pill' && item.pillKind === 'combat') && item.kind !== 'concoction' && item.kind !== 'consumable') return [];
          const toxicityCost = item.kind === 'pill' && item.toxicity > 0
            ? Math.max(1, Math.ceil(getEffectivePillToxicity(item, player.realm, toxMultiplier))) : 0;
          const disabled = toxicity + toxicityCost > maxtoxicity ||
            isBuffAlreadyActive(getBuffsFromEffects(item.effects), entity) ||
            (item.kind === 'pill' && item.oncePerFight === true && oncePerFightConsumed);
          return [{ id: String(index), item, disabled, select: () => onUseItem(item) }];
        }),
      )} />
      <Box
        sx={{
          flexGrow: 1,
          mt: 2,
          display: "flex",
          flexDirection: "column"
        }}>
        <Box>
          <ScrollableTabs
            value={resolvedActiveTab}
            onChange={(_, val) => {
              setActiveTab(val);
              playSfx('ChangeTab');
            }}
            textColor="secondary"
            indicatorColor="secondary"
            centered
          >
            <Tab
              value="pills"
              label={
                <Typography onMouseEnter={() => playSfx('Hover')} sx={{
                  fontWeight: 600
                }}>
                  {t(itemKindPluralToName['pill'])}
                </Typography>
              }
            />
            {availableItemKinds.map((kind) => (
              <Tab
                key={kind}
                value={kind}
                label={
                  <Typography onMouseEnter={() => playSfx('Hover')} sx={{
                    fontWeight: 600
                  }}>
                    {t(itemKindPluralToName[kind])}
                  </Typography>
                }
              />
            ))}
          </ScrollableTabs>
        </Box>

        {isPillTab && (
          <Typography
            sx={{
              mt: 2,
              ml: 3,
              fontSize: "120%",
              fontWeight: 600
            }}>
            {t('Available Toxicity: {amount}', {
              amount: maxtoxicity - toxicity,
            })}
          </Typography>
        )}

        {displayItems.length === 0 ? (
          <Box
            sx={{
              flexGrow: 1,
              display: "flex",
              flexDirection: "column",
              justifyContent: "center"
            }}>
            <Typography
              sx={{
                textAlign: "center",
                fontSize: "150%"
              }}>
              <i>{isPillTab ? t('No available pills') : t('No available items')}</i>
            </Typography>
          </Box>
        ) : (
          <Box
            sx={{
              position: "relative",
              flexGrow: 1
            }}>
            <GestureGroupedVirtuoso
              style={{
                width: '100%',
                height: '100%',
                position: 'absolute',
              }}
              groupCounts={groupedItems.groups.map((e) => e.count)}
              itemContent={(index, groupIndex) => {
                const rawItem = groupedItems.items[index];
                const e = rawItem as CombatPillItem | ConcoctionItem | CombatItem;

                const buffs = getBuffsFromEffects(e.effects);
                const hasNonStackingBuff = isBuffAlreadyActive(buffs, entity);
                const isOncePerFightBlocked =
                  e.kind === 'pill' &&
                  e.pillKind === 'combat' &&
                  e.oncePerFight === true &&
                  oncePerFightConsumed;
                const isBlocked = hasNonStackingBuff || isOncePerFightBlocked;
                const quickAccess = savedPlayer.quickAccess ?? [];
                const isInQuickAccess = quickAccess.includes(e.name);
                const emptyQuickAccessSlot = Array.from({ length: 16 }, (_, slot) => slot).find(
                  (slot) => !quickAccess[slot],
                );
                const quickAccessLabel = isInQuickAccess
                  ? t('Remove from Quick Access')
                  : emptyQuickAccessSlot === undefined
                    ? t('Quick Access Full')
                    : t('Add to Quick Access');

                const group = groupedItems.groups[groupIndex];
                const groupKey = group.realm;

                return (
                  <Box
                    key={groupKey + 'items' + index}
                    sx={{
                      display: "flex",
                      width: "100%",
                      justifyContent: "center",
                      position: 'relative',
                      pt: 1,
                    }}>
                    <Box
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        if (isBlocked) return;
                        onUseItem(e);
                      }}
                      onMouseEnter={() => playSfx('Hover')}
                      style={cssVariableStyle({
                        '--afnm-useitemdialog-15-0': isBlocked
                          ? 'rgba(0,0,0,0.05)'
                          : 'rgba(0,0,0,0.1)',
                        opacity: isBlocked ? 0.5 : 1,
                        cursor: isBlocked ? 'not-allowed' : 'pointer',
                      })}
                      sx={{
                        display: "flex",
                        flexGrow: 1,
                        py: 0.5,
                        pl: 1,
                        background: 'rgba(0,0,0,0.2)',
                        border: '1px solid rgba(0,0,0,0.5)',
                        borderRadius: '4px',

                        '&:hover': {
                          background: 'var(--afnm-useitemdialog-15-0)',
                        }
                      }}>
                      <GameTooltip
                        provider={() => (
                          <ItemTooltip
                            item={e}
                            equipped={undefined}
                            entity={entity}
                            craftingEntity={{} as never}
                            player={player}
                          />
                        )}
                      >
                        <Box
                          role="button"
                          tabIndex={0}
                          onMouseEnter={() => playSfx('Hover')}
                          style={{
                            cursor: isBlocked ? 'not-allowed' : 'pointer',
                          }}
                          sx={{
                            display: "flex",
                            flexGrow: 1
                          }}>
                          <ItemComponent item={e} equipped={false} />
                          <Box
                            sx={{
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center",
                              ml: 3
                            }}>
                            <Typography
                              sx={{
                                fontSize: "120%",
                                fontWeight: 600
                              }}>
                              {t(e.displayName ?? e.name)}
                            </Typography>
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                fontSize: "80%",
                                opacity: 0.8
                              }}>
                              <TooltipLine>
                                {(() => {
                                  // Get the substituted tooltip (not yet translated)
                                  const effectsTooltip = describeTechniqueEffects(
                                    e.tooltip,
                                    e.effects,
                                    [],
                                    entity,
                                    () => {},
                                    getVariablesFromEntity(entity).asRecord(),
                                    [],
                                    new Set<string>(),
                                  );
                                  // Apply proper translation pipeline
                                  const { template: numberTemplate, values: numberValues } =
                                    extractNumericPlaceholders(effectsTooltip);
                                  const translated = t(numberTemplate);
                                  const reinserted = insertNumericPlaceholders(
                                    translated,
                                    numberValues,
                                  );
                                  const finalized = finalizeTooltip(reinserted);
                                  return parseTooltipLine(finalized);
                                })()}
                              </TooltipLine>
                              {hasNonStackingBuff && (
                                <Typography color="error" sx={{
                                  fontWeight: 600
                                }}>
                                  {t('Effect already active')}
                                </Typography>
                              )}
                              {isOncePerFightBlocked && (
                                <Typography color="error" sx={{
                                  fontWeight: 600
                                }}>
                                  {t('Already used this fight')}
                                </Typography>
                              )}
                            </Box>
                          </Box>
                          <Box sx={{
                            flexGrow: 1
                          }} />
                          {isPillTab && e.kind === 'pill' && e.pillKind === 'combat' && (
                            <Box
                              sx={{
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                mr: 3
                              }}>
                              <Typography
                                sx={{
                                  fontSize: "90%",
                                  opacity: 0.7
                                }}>
                                {t('Toxicity', {}, 'stat')}
                              </Typography>
                              <Typography
                                sx={[{
                                  textAlign: "center"
                                }, (theme) => ({
                                  color: theme.palette.mode === 'dark' ? '#29d629ff' : 'darkgreen',
                                  fontWeight: 600,
                                  fontSize: '150%',
                                })]}>
                                {Math.ceil(
                                  getEffectivePillToxicity(e, player.realm, toxMultiplier),
                                )}
                              </Typography>
                            </Box>
                          )}
                        </Box>
                      </GameTooltip>
                    </Box>
                    <GameTooltip
                      provider={() => (
                        <GameTooltipBox>
                          <TooltipLine>{quickAccessLabel}</TooltipLine>
                        </GameTooltipBox>
                      )}
                    >
                      <Box
                        component="span"
                        sx={{
                          display: 'inline-flex',
                          // Overlay the portrait, without taking width from the item row.
                          position: 'absolute',
                          top: '13px',
                          left: 'calc(1px + 8px + 75px - 28px)',
                          width: 28,
                          height: 28,
                          zIndex: 1,
                        }}
                      >
                        <GameIconButton
                          aria-label={quickAccessLabel}
                          aria-pressed={isInQuickAccess}
                          disabled={!isInQuickAccess && emptyQuickAccessSlot === undefined}
                          clickSfx={isInQuickAccess ? 'RemoveItem' : 'SelectItem'}
                          onClick={(event) => {
                            event.stopPropagation();
                            const nextQuickAccess = [...quickAccess];
                            if (isInQuickAccess) {
                              for (let slot = 0; slot < nextQuickAccess.length; slot += 1) {
                                if (nextQuickAccess[slot] === e.name) {
                                  nextQuickAccess[slot] = undefined;
                                }
                              }
                            } else if (emptyQuickAccessSlot !== undefined) {
                              nextQuickAccess[emptyQuickAccessSlot] = e.name;
                            }
                            dispatch(updatePlayer({ ...savedPlayer, quickAccess: nextQuickAccess }));
                          }}
                          sx={{
                            width: 28,
                            height: 28,
                            p: 0.5,
                            '& .MuiSvgIcon-root': { fontSize: 18 },
                            '&:focus-visible': { outline: '2px solid #ffd75e', outlineOffset: 2 },
                            color: isInQuickAccess ? '#ffd75e' : 'rgba(232, 212, 160, 0.7)',
                          }}
                        >
                          {isInQuickAccess ? (
                            <Star fontSize="small" />
                          ) : (
                            <StarBorder fontSize="small" />
                          )}
                        </GameIconButton>
                      </Box>
                    </GameTooltip>
                  </Box>
                );
              }}
              groupContent={(i) => {
                const group = groupedItems.groups[i];
                return (
                  <Box
                    key={group.realm}
                    sx={[{
                      display: "flex"
                    }, (theme) => ({
                      background: getSeparatorBackground(theme),
                    })]}>
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                    <Typography
                      sx={{
                        fontSize: "90%",
                        alignSelf: "center",
                        opacity: 0.8
                      }}>
                      {t(`${realmToName[group.realm]} (${realmToTier[group.realm]})`)}
                    </Typography>
                    <Divider sx={{ alignSelf: 'center', flexGrow: 1, mx: 5 }} />
                  </Box>
                );
              }}
            />
          </Box>
        )}
      </Box>
    </GameDialog>
  );
};
