import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { getCorruptionName } from '../../util/itemCorruption';
import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Divider, Typography } from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useMemo, useCallback } from 'react';
import GestureGroupedVirtuoso from '../../components/mui/GestureGroupedVirtuoso';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import ItemComponent from '../../components/game/ItemComponent';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import type { AppDispatch, RootState } from '../../store';
import { getFullItem } from '../../util/getFullItem';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { getItemCost } from '../../util/getItemCost';
import { rarities, rarityToColour } from '../../types/rarity';
import { realms, realmToName } from '../../types/realm';
import { Item } from '../../types/item';
import { AuctionItem } from '../../types/auction';
import {
  addPlayerItemsToAuction,
  clearPlayerSellSelection,
  initAuctionItem,
} from '../../store/slices/auctionSlice';
import { removeItem } from '../../store/slices/inventorySlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { formatNumber } from '../../util/formatNumber';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { compareItem, itemBelongsInRealmGroup } from '../../util/groupItems';
import { t } from '../../util/translation';
import { getItemKey } from '../../util/itemMatching';

interface AuctionItemSelectionDialogProps {
  onClose: () => void;
}

const getEstimatedAuctionEarnings = (item: Item): number =>
  Math.floor(Math.ceil(getItemCost(item) * 0.8) * 0.7);

export const AuctionItemSelectionDialog: React.FC<AuctionItemSelectionDialogProps> = ({
  onClose,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const player = useSelector((state: RootState) => state.player.player);
  const inventoryItems = useSelector((state: RootState) => state.inventory.items);
  const favoritedItems = useSelector((state: RootState) => state.inventory.favoritedItems ?? []);
  const auctionExists = useSelector((state: RootState) => !!state.auction.auction);

  const [selectedItems, setSelectedItems] = useState<Item[]>([]);

  const getSelectionItemKey = useCallback((item: Item) => {
    return getItemKey(item);
  }, []);

  const isItemSelected = useCallback(
    (item: Item) => {
      const key = getSelectionItemKey(item);
      return selectedItems.some((selected) => getSelectionItemKey(selected) === key);
    },
    [selectedItems, getSelectionItemKey],
  );

  // Group items by realm for virtualized display
  const { groups, rows } = useMemo(() => {
    // Filter eligible items
    const favoritedSet = new Set(favoritedItems);
    const eligibleItems = inventoryItems
      .map((itemState) => getFullItem(itemState))
      .filter((item) => {
        if (
          item.valueTier === 0 ||
          item.kind === 'battle_treasure' ||
          item.kind === 'trophy' ||
          item.kind === 'condensation_art' ||
          item.kind === 'pillar_pattern'
        ) {
          return false;
        }

        if (favoritedSet.has(getItemKey(item))) {
          return false;
        }

        const rarityIndex = rarities.indexOf(item.rarity);
        const resplendentIndex = rarities.indexOf('resplendent');
        return rarityIndex >= resplendentIndex;
      });

    const groups: { realm: string; count: number }[] = [];
    const rows: Item[][] = [];

    // Group by realm (highest to lowest)
    for (let i = realms.length - 1; i >= 0; i--) {
      const realm = realms[i];
      const realmItems = eligibleItems
        .filter((item) => itemBelongsInRealmGroup(item, realm, player.realm))
        .sort(
          (a, b) =>
            getEstimatedAuctionEarnings(b) - getEstimatedAuctionEarnings(a) ||
            rarities.indexOf(b.rarity) - rarities.indexOf(a.rarity) ||
            compareItem(a, b),
        );

      if (realmItems.length > 0) {
        groups.push({ realm, count: 1 });
        rows.push(realmItems);
      }
    }

    return { groups, rows };
  }, [inventoryItems, player.realm, favoritedItems]);

  const addItemToSelection = useCallback(
    (item: Item) => {
      if (selectedItems.length < 3 && !isItemSelected(item)) {
        setSelectedItems((prev) => [...prev, item]);
      }
    },
    [selectedItems.length, isItemSelected],
  );

  const removeItemFromSelection = useCallback((index: number) => {
    setSelectedItems((prev) => prev.filter((_, i) => i !== index));
  }, []);

  // Safety check: don't render if auction isn't initialized
  if (!auctionExists) {
    onClose();
    return null;
  }

  const handleConfirm = () => {
    // Convert selected items to auction items
    const auctionItems: AuctionItem[] = [];

    // Go through selected items
    for (const item of selectedItems) {
      const cost = getItemCost(item);
      const startPrice = Math.ceil(cost * 0.8); // Player items start at 80% of market value
      const step = Math.ceil(cost * 0.15);

      auctionItems.push({
        item: {
          name: item.name,
          stacks: 1,
          enchantment: item.enchantment,
          harmonyAugment: item.harmonyAugment,
          attunements: item.attunements,
          corruption: getCorruptionName(item.corruption),
          hiddenPotential: item.hiddenPotential,
        },
        fullPrice: cost,
        startPrice,
        currentPrice: startPrice,
        step,
        isPlayerItem: true,
      });

      // Remove item from inventory
      dispatch(
        removeItem({
          name: item.name,
          stacks: 1,
          enchantment: item.enchantment,
          harmonyAugment: item.harmonyAugment,
          attunements: item.attunements,
          corruption: getCorruptionName(item.corruption),
          hiddenPotential: item.hiddenPotential,
        }),
      );
    }

    // Add player items to auction
    if (auctionItems.length > 0) {
      dispatch(addPlayerItemsToAuction(auctionItems));
    }

    // Clear the flag (this will close the dialog via AuctionScreen's useEffect)
    dispatch(clearPlayerSellSelection());

    // Initialize first auction item
    dispatch(initAuctionItem());

    playSfx('Confirm');
  };

  const handleSkip = () => {
    // Clear the flag (this will close the dialog via AuctionScreen's useEffect)
    dispatch(clearPlayerSellSelection());

    // Initialize first auction item
    dispatch(initAuctionItem());

    playSfx('Confirm');
  };

  return (
    <GameDialog id="auction-item-selection" width="md" height="70vh" showBackdrop removePad>
      <GameFlowBinding flow={() => defineGameFlow(z.object({ items: z.array(z.string()).max(3) }).strict(), {
        name: 'prepare_auction_sales', description: 'Select up to three eligible owned variants to consign to the auction. Favourites and protected item kinds are excluded. Each lot sells one item. The normal confirmation submits the lots with the auction house commission.', priority: 0,
        state: { selected: selectedItems.map(getItemKey), commissionPercent: 30 },
        options: rows.flat().map(item => ({ id: getItemKey(item), name: item.name, quantity: item.stacks, estimatedValue: getItemCost(item) })),
        plan(input) {
          const available = rows.flat();
          if (new Set(input.items).size !== input.items.length) throw new Error('Duplicate variant.');
          const proposed = input.items.map(id => {
            const item = available.find(item => getItemKey(item) === id && item.stacks > 0);
            if (!item) throw new Error('Variant unavailable or protected.');
            return item;
          });
          return { summary: input, commit: () => setSelectedItems(proposed) };
        },
      })} />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
          p: 2,
        }}
      >
        <Typography
          sx={{
            fontSize: '200%',
            fontWeight: 600,
            textAlign: 'center',
            mb: 2,
          }}
        >
          {t('Sell Items at Auction')}
        </Typography>

        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
            mb: 1,
          }}
        >
          {t('Select up to 3 items to sell (Resplendent rarity or higher)')}
        </Typography>

        <Typography
          sx={{
            fontSize: '95%',
            textAlign: 'center',
            mb: 1,
            color: 'text.secondary',
            fontStyle: 'italic',
          }}
        >
          {t('The auction house will retain a commission of 30% from each sale')}
        </Typography>

        {/* Selection Slots */}
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            mb: 2,
            px: 2,
          }}
        >
          {[0, 1, 2].map((slotIndex) => {
            const item = selectedItems[slotIndex];
            return (
              <Box
                role="button"
                tabIndex={0}
                key={slotIndex}
                sx={{
                  width: '100px',
                  height: '100px',
                  borderRadius: '5px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  position: 'relative',
                  transition: 'all 0.2s',
                  '&:where([data-afnm-auctionitemselectiondialog-style-7-0="true"]):hover': {
                    border: '3px solid #ff4444',
                    background: 'rgba(61, 0, 0, 0.5)',
                  },
                  border: 'var(--afnm-cascade-auctionitemselectiondialog-6-0)',
                  background: 'var(--afnm-cascade-auctionitemselectiondialog-6-1)',
                }}
                onClick={() => {
                  if (item) {
                    removeItemFromSelection(slotIndex);
                    playSfx('SelectItem');
                  }
                }}
                style={cssVariableStyle({
                  '--afnm-cascade-auctionitemselectiondialog-6-0': item
                    ? '3px solid gold'
                    : '3px dashed rgba(255, 215, 0, 0.3)',
                  '--afnm-cascade-auctionitemselectiondialog-6-1': item
                    ? 'rgba(61, 34, 0, 0.5)'
                    : 'rgba(0, 0, 0, 0.3)',
                  cursor: item ? 'pointer' : 'default',
                })}
                data-afnm-auctionitemselectiondialog-style-7-0={item ? 'true' : 'false'}
              >
                {item ? (
                  <GameTooltip
                    provider={() => (
                      <ItemTooltip
                        item={item}
                        equipped={undefined}
                        entity={getPlayerCombatEntity()}
                        craftingEntity={getPlayerCraftingEntity()}
                        player={player}
                      />
                    )}
                  >
                    <Box
                      sx={{
                        position: 'relative',
                        width: '100%',
                        height: '100%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <ItemComponent item={{ ...item, stacks: 0 }} equipped={false} />
                      <Typography
                        sx={{
                          position: 'absolute',
                          bottom: 2,
                          left: 0,
                          right: 0,
                          textAlign: 'center',
                          fontSize: '70%',
                          fontWeight: 700,
                          color: 'white',

                          textShadow:
                            '1px 1px 2px black, -1px -1px 2px black, 1px -1px 2px black, -1px 1px 2px black',

                          pointerEvents: 'none',
                        }}
                      >
                        {t('~{amount}', {
                          amount: formatNumber(
                            getEstimatedAuctionEarnings(item),
                          ),
                        })}
                      </Typography>
                    </Box>
                  </GameTooltip>
                ) : (
                  <Typography
                    sx={{
                      fontSize: '300%',
                      color: 'rgba(255, 215, 0, 0.2)',
                    }}
                  >
                    {slotIndex + 1}
                  </Typography>
                )}
              </Box>
            );
          })}
        </Box>

        {selectedItems.length > 0 && (
          <Typography
            sx={{
              fontSize: '120%',
              textAlign: 'center',
              mb: 1,
              color: 'success.main',
              fontWeight: 600,
            }}
          >
            {t('Est. Earnings: ~{amount} Spirit Stones', {
              amount: formatNumber(
                selectedItems.reduce(
                  (total: number, item) =>
                    total + getEstimatedAuctionEarnings(item),
                  0,
                ),
              ),
            })}
          </Typography>
        )}

        <Box
          sx={{
            flexGrow: 1,
            position: 'relative',
          }}
        >
          {rows.length > 0 ? (
            <Box
              sx={{
                position: 'relative',
                width: '100%',
                height: '100%',
              }}
            >
              <GestureGroupedVirtuoso
                style={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                }}
                groupCounts={groups.map((g) => g.count)}
                itemContent={(index) => {
                  const items = rows[index];
                  const isFull = selectedItems.length >= 3;
                  return (
                    <Box
                      key={`realm-items-${index}`}
                      sx={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        mr: 1,
                        mb: 1,
                      }}
                    >
                      {items.map((item) => {
                        const key = getSelectionItemKey(item);
                        const isSelected = isItemSelected(item);
                        const isDisabled = isFull && !isSelected;

                        return (
                          <GameTooltip
                            key={key}
                            provider={() => (
                              <ItemTooltip
                                item={item}
                                equipped={undefined}
                                entity={getPlayerCombatEntity()}
                                craftingEntity={getPlayerCraftingEntity()}
                                player={player}
                              />
                            )}
                          >
                            <Box
                              sx={{
                                mt: 1,
                                ml: 1,
                              }}
                            >
                              <Box
                                role="button"
                                tabIndex={0}
                                onClick={() => {
                                  if (!isDisabled && !isSelected) {
                                    addItemToSelection(item);
                                    playSfx('SelectItem');
                                  }
                                }}
                                style={{
                                  cursor: isDisabled || isSelected ? 'default' : 'pointer',
                                  opacity: isSelected ? 0.4 : isDisabled ? 0.3 : 1,
                                }}
                                data-afnm-auctionitemselectiondialog-style-22-0={
                                  !isDisabled && !isSelected ? 'true' : 'false'
                                }
                                sx={{
                                  position: 'relative',
                                  border: '3px solid transparent',
                                  borderRadius: '5px',
                                  transition: 'opacity 0.2s, border 0.2s',

                                  '&:where([data-afnm-auctionitemselectiondialog-style-22-0="true"]):hover':
                                    {
                                      border: '3px solid grey',
                                    },
                                }}
                              >
                                <ItemComponent item={{ ...item, stacks: 0 }} equipped={false} />
                                {isSelected && (
                                  <Box
                                    sx={{
                                      position: 'absolute',
                                      top: 0,
                                      left: 0,
                                      right: 0,
                                      bottom: 0,
                                      display: 'flex',
                                      alignItems: 'center',
                                      justifyContent: 'center',
                                      background: 'rgba(0, 0, 0, 0.7)',
                                      borderRadius: '5px',
                                      pointerEvents: 'none',
                                    }}
                                  >
                                    <Typography
                                      sx={{
                                        color: 'gold',
                                        fontSize: '80%',
                                        fontWeight: 700,
                                      }}
                                    >
                                      {t('SELECTED')}
                                    </Typography>
                                  </Box>
                                )}
                                <Box
                                  style={{
                                    background: `linear-gradient(to top, ${rarityToColour[item.rarity]}, transparent)`,
                                  }}
                                  sx={{
                                    position: 'absolute',
                                    bottom: 0,
                                    left: 0,
                                    right: 0,
                                    height: '30%',
                                    pointerEvents: 'none',
                                    borderBottomLeftRadius: '5px',
                                    borderBottomRightRadius: '5px',
                                  }}
                                />
                                <Typography
                                  sx={{
                                    position: 'absolute',
                                    bottom: 4,
                                    left: 0,
                                    right: 0,
                                    textAlign: 'center',
                                    fontSize: '75%',
                                    fontWeight: 700,
                                    color: 'white',

                                    textShadow:
                                      '1px 1px 2px black, -1px -1px 2px black, 1px -1px 2px black, -1px 1px 2px black',

                                    pointerEvents: 'none',
                                  }}
                                >
                                  {t('~{amount}', {
                                    amount: formatNumber(
                                      getEstimatedAuctionEarnings(item),
                                    ),
                                  })}
                                </Typography>
                              </Box>
                            </Box>
                          </GameTooltip>
                        );
                      })}
                    </Box>
                  );
                }}
                groupContent={(i) => {
                  const group = groups[i];
                  return (
                    <Box
                      key={group.realm}
                      sx={[
                        {
                          display: 'flex',
                          mt: 1,
                        },
                        (theme) => ({
                          background: getSeparatorBackground(theme),
                          mx: 2,
                        }),
                      ]}
                    >
                      <Divider
                        sx={{
                          alignSelf: 'center',
                          flexGrow: 1,
                          mx: 3,
                          opacity: 0.5,
                        }}
                      />
                      <Typography
                        sx={{
                          fontSize: '120%',
                          textTransform: 'capitalize',
                        }}
                      >
                        {t(realmToName[group.realm], {}, 'realm')}
                      </Typography>
                      <Divider
                        sx={{
                          alignSelf: 'center',
                          flexGrow: 1,
                          mx: 3,
                          opacity: 0.5,
                        }}
                      />
                    </Box>
                  );
                }}
              />
            </Box>
          ) : (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                height: '100%',
              }}
            >
              <Typography
                sx={{
                  textAlign: 'center',
                  fontSize: '120%',
                  color: 'text.secondary',
                }}
              >
                {t('No eligible items (Resplendent rarity or higher required)')}
              </Typography>
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mt: 2,
            gap: 2,
            zIndex: 1,
          }}
        >
          <GameButton onClick={handleSkip} sx={{ flexGrow: 1 }}>
            {t("Skip - Don't Sell Items")}
          </GameButton>
          <GameButton
            onClick={handleConfirm}
            disabled={selectedItems.length === 0}
            fancyBorder
            sx={{
              flexGrow: 1,
            }}
          >
            {t('Confirm Selection')}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
