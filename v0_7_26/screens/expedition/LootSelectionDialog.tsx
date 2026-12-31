import { z } from 'zod';
import { GameFlowBinding } from '../../mcp/GameFlowBinding';
import { defineGameFlow } from '../../mcp/gameFlows';
import { Box, Typography, Divider } from '@mui/material';
import { useState, useMemo, useEffect, useRef } from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import { GameDialog } from '../../components/game/GameDialog';
import { GameButton } from '../../components/mui/GameButton';
import { ItemWCount, TeamPoints } from '../../types/expedition';
import { getItemPointValue } from './expeditionUtils';
import { items } from '../../data/items/items';
import { t } from '../../util/translation';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { getItemBgCol } from './expeditionUtils';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { getItemKey } from '../../util/itemMatching';

/** Duration in ms for the claim/select flash animation. */
const CLAIM_FLASH_MS = 650;

interface LootSelectionDialogProps {
  availableItems: ItemWCount[];
  teamPoints: TeamPoints;
  failedExpedition: boolean;
  onConfirm: (selectedItems: ItemWCount[]) => void;
}

interface ItemSelectionState {
  item: ItemWCount;
  selectedCount: number;
  maxAvailable: number;
}

type TurnType = 'player' | 'npc';

interface TurnInfo {
  type: TurnType;
  npcIndex?: number;
}

export const LootSelectionDialog: React.FC<LootSelectionDialogProps> = ({
  availableItems,
  teamPoints,
  failedExpedition,
  onConfirm,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const playSfx = usePlaySfx();

  const [playerPoints, setPlayerPoints] = useState(teamPoints.playerPoints);
  const [selectedItems, setSelectedItems] = useState<ItemWCount[]>([]);
  const freeClaims = useRef(new Set<string>());
  const [stackSelectItem, setStackSelectItem] = useState<ItemSelectionState | null>(null);
  const [claimedByNpcs, setClaimedByNpcs] = useState<ItemWCount[]>([]);
  const [turnOrder, setTurnOrder] = useState<TurnInfo[]>([]);
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0);
  const [skippedParticipants, setSkippedParticipants] = useState<Set<number>>(new Set());
  const [npcRemainingPoints, setNpcRemainingPoints] = useState<number[]>([]);
  const [showConfirmWarning, setShowConfirmWarning] = useState(false);
  /**
   * Tracks item keys that were just claimed or selected, paired with a tick value.
   * The tick guards against clearing an entry that has already been replaced by a
   * newer flash on the same item (we only clear the latest tick). Entries are
   * cleared after the animation duration so we don't keep stale flags around.
   */
  const [npcClaimFlashes, setNpcClaimFlashes] = useState<Record<string, number>>({});
  const [playerSelectFlashes, setPlayerSelectFlashes] = useState<Record<string, number>>({});
  const npcFlashCounterRef = useRef(0);
  const playerFlashCounterRef = useRef(0);
  /** Helper to flash an item key for a short window, then clear it. */
  const flashKey = (
    key: string,
    setter: React.Dispatch<React.SetStateAction<Record<string, number>>>,
    counterRef: React.MutableRefObject<number>,
  ) => {
    counterRef.current += 1;
    const tick = counterRef.current;
    setter((prev) => ({ ...prev, [key]: tick }));
    window.setTimeout(() => {
      setter((prev) => {
        if (prev[key] !== tick) return prev;
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }, CLAIM_FLASH_MS + 50);
  };

  const npcPoints = teamPoints.npcPoints;

  // Calculate available items for player, accounting for counts already claimed by NPCs
  const playerAvailableItems = useMemo(() => {
    return availableItems
      .map((item) => {
        const claimedCount = claimedByNpcs.reduce((sum, claimed) => {
          if (getItemKey(claimed.item) === getItemKey(item.item)) {
            return sum + claimed.count;
          }
          return sum;
        }, 0);
        const availableCount = Math.max(0, item.count - claimedCount);
        return { ...item, count: availableCount };
      })
      .filter((item) => item.count > 0);
  }, [availableItems, claimedByNpcs]);

  const itemsWithPoints = useMemo(() => {
    return availableItems.map((item) => {
      const claimedByNpcCount = claimedByNpcs.reduce((sum, claimed) => {
        if (getItemKey(claimed.item) === getItemKey(item.item)) {
          return sum + claimed.count;
        }
        return sum;
      }, 0);

      const playerSelectedCount = selectedItems.reduce((sum, sel) => {
        if (getItemKey(sel.item) === getItemKey(item.item)) {
          return sum + sel.count;
        }
        return sum;
      }, 0);
      const playerAvailCount = Math.max(0, item.count - claimedByNpcCount - playerSelectedCount);
      return {
        ...item,
        pointCost: getItemPointValue(item),
        selected: playerSelectedCount > 0,
        playerAvailableCount: playerAvailCount,
        claimedByNpcCount: claimedByNpcCount,
      };
    });
  }, [availableItems, claimedByNpcs, selectedItems]);

  /** Variable for showing early leave warning */
  const canPlayerAffordMoreItems = useMemo(() => {
    if (playerPoints === 0) return false;
    return itemsWithPoints.some((item) => {
      const pointCost = item.pointCost;
      return !item.selected && pointCost <= playerPoints && item.playerAvailableCount > 0;
    });
  }, [playerPoints, itemsWithPoints]);

  /** Loops through members */
  const advanceTurn = () => {
    let nextIndex = currentTurnIndex + 1;
    let wrapped = false;

    while (true) {
      if (nextIndex >= turnOrder.length) {
        // End of cycle - wrap to beginning
        nextIndex = 0;
        wrapped = true;
      }

      if (wrapped && nextIndex === currentTurnIndex) {
        break;
      }

      if (!skippedParticipants.has(nextIndex)) {
        setCurrentTurnIndex(nextIndex);
        break;
      }

      nextIndex++;
    }
  };

  /** NPC selection logic */
  const handleNpcSelect = (npcIndex: number) => {
    const npcPointsRemaining = npcRemainingPoints[npcIndex];
    if (npcPointsRemaining === undefined || npcPointsRemaining <= 0) {
      setSkippedParticipants((prev) =>
        new Set(prev).add(turnOrder.findIndex((t) => t.type === 'npc' && t.npcIndex === npcIndex)),
      );
      advanceTurn();
      return;
    }

    const availableWithPlayerClaim = playerAvailableItems
      .map((item) => {
        const playerSelectedCount = selectedItems.reduce((sum, sel) => {
          if (getItemKey(sel.item) === getItemKey(item.item)) {
            return sum + sel.count;
          }
          return sum;
        }, 0);
        return { item, playerSelectedCount };
      })
      .filter(({ item, playerSelectedCount }) => {
        // Only exclude if player has claimed ALL available stacks
        const pointCost = getItemPointValue(item);
        return npcPointsRemaining >= pointCost && playerSelectedCount < item.count;
      });

    if (availableWithPlayerClaim.length === 0) {
      setSkippedParticipants((prev) =>
        new Set(prev).add(turnOrder.findIndex((t) => t.type === 'npc' && t.npcIndex === npcIndex)),
      );
      playSfx('Cancel');
      advanceTurn();
      return;
    }

    // Random selection among affordable items
    const randomIndex = Math.floor(Math.random() * availableWithPlayerClaim.length);
    const { item, playerSelectedCount } = availableWithPlayerClaim[randomIndex];
    const pointCost = getItemPointValue(item);
    const maxAffordable = Math.floor(npcPointsRemaining / pointCost);
    // Subtract what the player has already selected so NPCs can't claim
    // over the player's existing share. Otherwise re-selecting after
    // changing your mind lets NPCs keep claiming items the player chose.
    const maxAvailable = item.count - playerSelectedCount;
    const toClaim = Math.min(maxAffordable, maxAvailable);

    // Update NPC points in state
    setNpcRemainingPoints((prev) =>
      prev.map((pts, i) => (i === npcIndex ? pts - pointCost * toClaim : pts)),
    );

    // Add to claimed items
    const existingClaim = claimedByNpcs.find((c) => getItemKey(c.item) === getItemKey(item.item));
    if (existingClaim) {
      setClaimedByNpcs((prev) =>
        prev.map((c) =>
          getItemKey(c.item) === getItemKey(item.item)
            ? { ...c, count: c.count + toClaim }
            : c,
        ),
      );
    } else {
      setClaimedByNpcs((prev) => [...prev, { ...item, count: toClaim }]);
    }

    // Flash the source item to make the NPC claim visible, and play a claim sfx.
    flashKey(getItemKey(item.item), setNpcClaimFlashes, npcFlashCounterRef);
    playSfx('TakeItem');

    advanceTurn();
  };

  // Auto-trigger NPC turns
  useEffect(() => {
    const currentTurn = turnOrder[currentTurnIndex];
    if (currentTurn?.type === 'npc' && currentTurn.npcIndex !== undefined) {
      const npcIndex = currentTurn.npcIndex as number;
      // Small delay for visual feedback, then auto-select
      const timer = setTimeout(() => {
        handleNpcSelect(npcIndex);
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [currentTurnIndex, turnOrder]);

  // Initialize turn order when dialog opens
  useEffect(() => {
    const order: TurnInfo[] = [{ type: 'player' }];
    npcPoints.forEach((_, idx) => order.push({ type: 'npc', npcIndex: idx }));
    setTurnOrder(order);
    setCurrentTurnIndex(0);
    setSkippedParticipants(new Set());
    setNpcRemainingPoints(npcPoints.map((n) => n.points));
  }, [npcPoints]);

  const claimCost = (pointCost: number, count: number) =>
    playerPoints === 0 && count === 1 ? 0 : pointCost * count;

  const handlePlayerSelectItem = (item: ItemWCount, pointCost: number, count: number = 1) => {
    const cost = claimCost(pointCost, count);
    if (cost > playerPoints) return;
    if (cost === 0) {
      freeClaims.current.add(getItemKey(item.item));
    } else {
      setPlayerPoints((prev) => prev - cost);
    }
    setSelectedItems((prev) => {
      const existing = prev.find((e) => getItemKey(e.item) === getItemKey(item.item));
      if (existing) {
        return prev.map((e) => (e === existing ? { ...e, count: e.count + count } : e));
      }
      return [...prev, { ...item, count }];
    });

    flashKey(getItemKey(item.item), setPlayerSelectFlashes, playerFlashCounterRef);
    playSfx('SelectItem');

    advanceTurn();
  };

  const handleOpenStackSelect = (item: ItemWCount, pointCost: number) => {
    const npcClaimed = claimedByNpcs.reduce((sum, claimed) => {
      if (getItemKey(claimed.item) === getItemKey(item.item)) {
        return sum + claimed.count;
      }
      return sum;
    }, 0);
    const playerSelected = selectedItems.reduce((sum, sel) => {
      if (getItemKey(sel.item) === getItemKey(item.item)) {
        return sum + sel.count;
      }
      return sum;
    }, 0);
    const maxAvailable = Math.max(0, item.count - npcClaimed - playerSelected);

    // Allow 1 free item even if player has 0 points
    const effectivePoints = playerPoints === 0 ? pointCost : playerPoints;
    const maxAffordable = Math.floor(effectivePoints / pointCost);
    setStackSelectItem({
      item,
      selectedCount: Math.min(maxAffordable, maxAvailable),
      maxAvailable,
    });
  };

  const handleRemoveItem = (item: ItemWCount, pointCost: number, count: number = 1) => {
    const key = getItemKey(item.item);
    const totalCost = freeClaims.current.has(key) ? 0 : pointCost * count;
    if (count === item.count) freeClaims.current.delete(key);
    setPlayerPoints((prev) => prev + totalCost);
    setSelectedItems((prev) => {
      const existing = prev.find((e) => getItemKey(e.item) === getItemKey(item.item));
      if (existing) {
        if (existing.count <= count) {
          return prev.filter((e) => e !== existing);
        }
        return prev.map((e) => (e === existing ? { ...e, count: e.count - count } : e));
      }
      return prev;
    });
    playSfx('RemoveItem');
  };

  const handleConfirmStackSelect = () => {
    if (stackSelectItem) {
      const { item, selectedCount } = stackSelectItem;
      const pointCost = getItemPointValue(item);
      handlePlayerSelectItem(item, pointCost, selectedCount);
      setStackSelectItem(null);
    }
  };

  const handleCancelStackSelect = () => {
    setStackSelectItem(null);
  };

  const handleFinishSelection = () => {
    if (canPlayerAffordMoreItems) {
      setShowConfirmWarning(true);
    } else {
      onConfirm(selectedItems);
    }
  };

  const handleConfirmWarningConfirm = () => {
    setShowConfirmWarning(false);
    onConfirm(selectedItems);
  };

  const handleConfirmWarningCancel = () => {
    setShowConfirmWarning(false);
  };

  return (
    <GameDialog
      width="lg"
      height="80vh"
      showBackdrop
      title={t('Loot Selection')}
      id={'loot-selection'}
    >
      <GameFlowBinding flow={() => stackSelectItem || showConfirmWarning ? undefined : defineGameFlow(z.discriminatedUnion('action', [
        z.object({ action: z.literal('claim'), item: z.number().int().nonnegative(), count: z.number().int().positive(), maxPoints: z.number().nonnegative() }).strict(),
        z.object({ action: z.literal('return'), item: z.number().int().nonnegative(), count: z.number().int().positive() }).strict(),
        z.object({ action: z.literal('finish') }).strict(),
      ]), {
        name: 'expedition_loot_turn',
        description: 'Claim a quantity of one available loot stack during your turn, return selected loot, or finish with the normal unspent-share warning. NPC claims resolve between turns.',
        priority: 0,
        state: { playerPoints, turn: turnOrder[currentTurnIndex]?.type, selected: selectedItems.map((entry, id) => ({ id, variant: getItemKey(entry.item), name: entry.item.name, count: entry.count })) },
        options: itemsWithPoints.map((entry, id) => ({ id, name: entry.item.name, enchantment: entry.item.enchantment, available: entry.selected ? 0 : entry.playerAvailableCount, pointCost: entry.pointCost })),
        plan(input) {
          if (input.action === 'finish') return { summary: { finish: true }, commit: handleFinishSelection };
          if (turnOrder[currentTurnIndex]?.type !== 'player') throw new Error('Wait for your turn.');
          if (input.action === 'return') {
            const item = selectedItems[input.item];
            if (!item || input.count > item.count) throw new Error('Selected stack unavailable.');
            return { summary: input, commit: () => handleRemoveItem(item, getItemPointValue(item), input.count) };
          }
          const item = itemsWithPoints[input.item];
          if (!item || item.selected || input.count > item.playerAvailableCount) throw new Error('Choose an available stack.');
          const cost = claimCost(item.pointCost, input.count);
          if (cost > playerPoints || cost > input.maxPoints) throw new Error('Share or spending ceiling exceeded.');
          return { summary: { ...input, cost }, commit: () => handlePlayerSelectItem(item, item.pointCost, input.count) };
        },
      })} />
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          flexGrow: 1,
          p: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            mb: 2,
          }}
        >
          <Typography sx={{ color: 'gold', fontSize: '140%' }}>
            {t('Your Share: {points}p', { points: playerPoints })}
          </Typography>
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-end',
            }}
          >
            <Typography
              sx={{
                fontSize: '140%',
              }}
            >
              {failedExpedition ? t('Extracted Items') : t('Recovered Items')}
            </Typography>
            {turnOrder.length > 0 && turnOrder[currentTurnIndex]?.type === 'player' && (
              <Typography
                sx={{
                  fontSize: '100%',
                  color: '#5bc989',
                }}
              >
                {t('Your turn')}
              </Typography>
            )}
            {turnOrder.length > 0 && turnOrder[currentTurnIndex]?.type === 'npc' && (
              <Typography
                sx={{
                  fontSize: '100%',
                  color: '#9999ff',
                }}
              >
                {t('Team turn')}
              </Typography>
            )}
          </Box>
        </Box>

        <Divider sx={{ mb: 2 }} />

        {stackSelectItem && (
          <Box
            sx={{
              mb: 2,
              p: 2,
              border: '1px solid gold',
              borderRadius: '8px',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                mb: 2,
                textAlign: 'center',
              }}
            >
              {t('Select stacks to take:')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
              }}
            >
              <GameButton
                onClick={() =>
                  setStackSelectItem((prev) =>
                    prev
                      ? {
                          ...prev,
                          selectedCount: Math.max(1, prev.selectedCount - 1),
                        }
                      : null,
                  )
                }
              >
                <Typography>-</Typography>
              </GameButton>
              <Typography
                sx={{
                  fontSize: '140%',
                }}
              >
                {stackSelectItem.selectedCount}
              </Typography>
              <GameButton
                onClick={() =>
                  setStackSelectItem((prev) =>
                    prev
                      ? {
                          ...prev,
                          selectedCount: Math.min(prev.maxAvailable, prev.selectedCount + 1),
                        }
                      : null,
                  )
                }
              >
                <Typography>+</Typography>
              </GameButton>
            </Box>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 1,
                mt: 1,
              }}
            >
              <Typography>{t('Cost: ')}</Typography>
              <Typography
                sx={{
                  fontSize: '130%',
                  color: '#ff9999',
                }}
              >
                {t('-{cost}p', {
                  cost: claimCost(getItemPointValue(stackSelectItem.item), stackSelectItem.selectedCount),
                })}
              </Typography>
            </Box>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
                mt: 2,
              }}
            >
              <GameButton onClick={handleCancelStackSelect}>
                <Typography>{t('Cancel')}</Typography>
              </GameButton>
              <GameButton
                onClick={handleConfirmStackSelect}
                disabled={
                  stackSelectItem.selectedCount < 1 ||
                  claimCost(getItemPointValue(stackSelectItem.item), stackSelectItem.selectedCount) > playerPoints
                }
              >
                <Typography>{t('Confirm')}</Typography>
              </GameButton>
            </Box>
          </Box>
        )}

        {showConfirmWarning && (
          <Box
            sx={{
              mb: 2,
              p: 2,
              border: '2px solid #ff9999',
              borderRadius: '8px',
              backgroundColor: 'rgba(255, 153, 153, 0.1)',
              overflow: 'hidden',
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: '120%',
                mb: 2,
                textAlign: 'center',
                color: '#ff9999',
              }}
            >
              {t('Unused Points Remaining')}
            </Typography>
            <Typography
              sx={{
                fontSize: '100%',
                textAlign: 'center',
              }}
            >
              {t('You still have {points}p remaining', {
                points: playerPoints,
              })}
            </Typography>
            <Typography
              sx={{
                fontSize: '100%',
                mb: 2,
                textAlign: 'center',
              }}
            >
              {t('Are you sure you want to leave with your current selection?')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                gap: 2,
                mt: 2,
              }}
            >
              <GameButton onClick={handleConfirmWarningCancel}>
                <Typography>{t('Cancel')}</Typography>
              </GameButton>
              <GameButton onClick={handleConfirmWarningConfirm}>
                <Typography>{t('Confirm')}</Typography>
              </GameButton>
            </Box>
          </Box>
        )}

        <Box
          sx={{
            mb: 2,
            flexGrow: 1,
            overflowY: 'auto',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'row',
              flexWrap: 'wrap',
              flexGrow: 1,
              justifyContent: 'center',
            }}
          >
            {itemsWithPoints.map((itemWithPoints) => {
              const item = items.find((w) => w.name === itemWithPoints.item.name);
              if (!item) return null;

              const isSelected = itemWithPoints.selected;

              const isClaimedByNpc = itemWithPoints.claimedByNpcCount > 0;
              const isAffordable = playerPoints === 0 || playerPoints >= itemWithPoints.pointCost;
              // Selected items are not interactable in the source area. They can
              // only be returned by clicking the chosen item in the chosen list.
              const canPlayerSelect =
                !isSelected && itemWithPoints.playerAvailableCount > 0 && isAffordable;
              const isNpcClaimFlash = npcClaimFlashes[getItemKey(itemWithPoints.item)] !== undefined;

              return (
                <Box
                  key={getItemKey(itemWithPoints.item)}
                  sx={{
                    m: 1,
                  }}
                >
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
                      role="button"
                      tabIndex={0}
                      onClick={() => {
                        const currentTurn = turnOrder[currentTurnIndex];
                        if (currentTurn?.type !== 'player') return;
                        if (!canPlayerSelect) return;

                        if (itemWithPoints.playerAvailableCount === 1) {
                          handlePlayerSelectItem(itemWithPoints, itemWithPoints.pointCost, 1);
                        } else if (itemWithPoints.playerAvailableCount > 1) {
                          handleOpenStackSelect(itemWithPoints, itemWithPoints.pointCost);
                        }
                      }}
                      style={{
                        border: isSelected
                          ? '2px solid #5bc989'
                          : isClaimedByNpc
                            ? '2px solid #9999ff'
                            : '1px solid gold',
                        background: getItemBgCol(item),
                        cursor: canPlayerSelect ? 'pointer' : 'not-allowed',
                        opacity: canPlayerSelect ? 1 : 0.6,
                        animation: isNpcClaimFlash
                          ? `expeditionNpcClaimFlash ${CLAIM_FLASH_MS}ms ease-out`
                          : undefined,
                      }}
                      sx={{
                        position: 'relative',
                        height: '60px',
                        width: '60px',
                        borderRadius: '8px',

                        '@keyframes expeditionNpcClaimFlash': {
                          '0%': {
                            boxShadow: '0 0 0 0 rgba(153, 153, 255, 0)',
                            transform: 'scale(1)',
                          },
                          '20%': {
                            boxShadow: '0 0 14px 4px rgba(153, 153, 255, 0.85)',
                            transform: 'scale(1.12)',
                          },
                          '60%': {
                            boxShadow: '0 0 8px 2px rgba(153, 153, 255, 0.5)',
                            transform: 'scale(1.04)',
                          },
                          '100%': {
                            boxShadow: '0 0 0 0 rgba(153, 153, 255, 0)',
                            transform: 'scale(1)',
                          },
                        },
                      }}
                    >
                      <Box
                        component="img"
                        src={item.icon}
                        alt={item.name}
                        sx={{
                          height: '60px',
                          width: '60px',
                          borderRadius: '8px',
                          display: 'block',
                        }}
                      />
                      <Typography
                        sx={{
                          color: 'white',
                          fontSize: '100%',
                          position: 'absolute',
                          bottom: -8,
                          right: 0,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                          fontWeight: 'bold',
                        }}
                      >
                        {itemWithPoints.playerAvailableCount}/{itemWithPoints.count}
                      </Typography>
                      <Typography
                        sx={{
                          color: 'yellow',
                          fontSize: '80%',
                          position: 'absolute',
                          top: -8,
                          right: 0,

                          textShadow:
                            '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                        }}
                      >
                        {t('{points}p', { points: itemWithPoints.pointCost })}
                      </Typography>
                      {isClaimedByNpc && (
                        <Typography
                          sx={{
                            fontSize: '60%',
                            color: '#9999ff',
                            position: 'absolute',
                            bottom: -8,
                            left: 0,

                            textShadow:
                              '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                          }}
                        >
                          Claimed
                        </Typography>
                      )}
                    </Box>
                  </GameTooltip>
                </Box>
              );
            })}
          </Box>

          {selectedItems.length > 0 && (
            <>
              <Divider sx={{ mb: 2 }} />
              <Box
                sx={{
                  mb: 2,
                }}
              >
                <Typography
                  sx={{
                    fontSize: '120%',
                    color: '#5bc989',
                    mb: 1,
                  }}
                >
                  {t('Chosen Items:')}
                </Typography>
                <Box
                  sx={{
                    display: 'flex',
                    flexWrap: 'wrap',
                  }}
                >
                  {selectedItems.map((item) => {
                    const fullItem = items.find((w) => w.name === item.item.name);
                    if (!fullItem) return null;

                    const isPlayerSelectFlash =
                      playerSelectFlashes[getItemKey(item.item)] !== undefined;
                    return (
                      <Box
                        key={getItemKey(item.item)}
                        sx={{
                          display: 'flex',
                          alignItems: 'center',
                          mr: 2,
                          mb: 1,
                        }}
                      >
                        <GameTooltip
                          provider={() => (
                            <ItemTooltip
                              item={fullItem}
                              equipped={undefined}
                              entity={getPlayerCombatEntity()}
                              craftingEntity={getPlayerCraftingEntity()}
                              player={player}
                            />
                          )}
                        >
                          <Box
                            role="button"
                            tabIndex={0}
                            component="img"
                            src={fullItem.icon}
                            alt={fullItem.name}
                            onClick={() => {
                              const currentTurn = turnOrder[currentTurnIndex];
                              if (currentTurn?.type !== 'player') return;
                              // Return every stack of this item so the source tile becomes selectable again.
                              handleRemoveItem(item, getItemPointValue(item), item.count);
                            }}
                            style={{
                              background: getItemBgCol(fullItem),
                              animation: isPlayerSelectFlash
                                ? `expeditionPlayerSelectPop ${CLAIM_FLASH_MS}ms ease-out`
                                : undefined,
                            }}
                            sx={{
                              height: '60px',
                              width: '60px',
                              borderRadius: '8px',
                              border: '1px solid gold',
                              cursor: 'pointer',

                              '@keyframes expeditionPlayerSelectPop': {
                                '0%': {
                                  boxShadow: '0 0 0 0 rgba(91, 201, 137, 0)',
                                  transform: 'scale(0.4)',
                                  opacity: 0,
                                },
                                '55%': {
                                  boxShadow: '0 0 14px 4px rgba(91, 201, 137, 0.85)',
                                  transform: 'scale(1.18)',
                                  opacity: 1,
                                },
                                '100%': {
                                  boxShadow: '0 0 0 0 rgba(91, 201, 137, 0)',
                                  transform: 'scale(1)',
                                  opacity: 1,
                                },
                              },
                            }}
                          />
                        </GameTooltip>
                        <Typography
                          sx={{
                            fontSize: '100%',
                            ml: 1,
                          }}
                        >
                          ?{item.count}
                        </Typography>
                      </Box>
                    );
                  })}
                </Box>
              </Box>
            </>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            gap: 2,
            flexShrink: 0,
          }}
        >
          <GameButton keybinding="Enter" onClick={handleFinishSelection}>
            <Typography>{t('Confirm')}</Typography>
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};
