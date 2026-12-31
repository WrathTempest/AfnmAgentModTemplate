import { Box, Typography } from '@mui/material';
import React, { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import { setAutoUseEnabled } from '../../store/slices/playerSlice';
import { CombatEntity, AutoUseItem } from '../../types/entity';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import ItemComponent from '../../components/game/ItemComponent';
import { AutoUseEnabledCheckbox } from '../../components/game/AutoUseControls';
import { getFullItem } from '../../util/getFullItem';
import { previewToxicityCappedAutoUseSlots } from '../../combat/consumeAutoUseItems';
import { t } from '../../util/translation';
import { getToxicityMultiplier } from '../../util/getResistance';

interface AutoUseItemsBarProps {
  autoUseItems: AutoUseItem[] | undefined;
  entity: CombatEntity;
  consumedPills?: number;
  pillsPerRound?: number;
}

/**
 * The upcoming auto-use consumables for the player, shown as a compact row under
 * the player's artefact stances on the left of the combat screen. Each item is
 * badged with the round it will fire on; items queued for a future round are
 * dimmed. Relocated from the old per-entity stance row, then from a fixed-position
 * bar above the action bar, into the player-side corner readout.
 *
 * Also carries the mid-fight kill switch for the auto-use loadout (issue #8399)
 * so the player can disable consumption without leaving the fight.
 */
const AutoUseItemsBar: React.FC<AutoUseItemsBarProps> = ({
  autoUseItems,
  entity,
  consumedPills,
  pillsPerRound,
}) => {
  const dispatch = useDispatch<AppDispatch>();
  const inventory = useSelector((state: RootState) => state.inventory);
  const autoUseEnabled = useSelector(
    (state: RootState) => state.player.player.autoUseEnabled ?? true,
  );
  const autoUseDisplayData = useMemo(() => {
    const displayItems = (autoUseItems ?? []).slice(0, 8);
    const inventoryItems = inventory.items ?? [];
    return displayItems.map((slot, index) => {
      const itemName = slot.item ?? '';
      return {
        slot,
        index,
        fullItem: getFullItem(
          inventoryItems.find((e) => e.name === itemName) ?? {
            name: itemName,
            stacks: 0,
          },
        ),
      };
    });
  }, [autoUseItems, inventory.items]);

  // Per-slot toxicity cap, mirroring the consumption loop's branch without
  // mutating state. Capped slots stay in the row but get a distinct visual so
  // the preview reflects the fix from issue #8983: a single capped pill no
  // longer aborts the rest of the loadout.
  const toxicityCappedRowIndices = useMemo(() => {
    const availableLike = (autoUseItems ?? []).slice(0, 8).map((slot, index) => ({
      slot,
      rowIndex: index,
    }));
    const toxMultiplier = getToxicityMultiplier(entity.stats.resistance ?? 0);
    return new Set(
      previewToxicityCappedAutoUseSlots(
        availableLike,
        inventory.items ?? [],
        entity.realm,
        toxMultiplier,
        entity.stats.toxicity ?? 0,
        entity.stats.maxtoxicity ?? 0,
      ),
    );
  }, [autoUseItems, inventory.items, entity]);

  if (autoUseDisplayData.length === 0) {
    return null;
  }

  const perRound = pillsPerRound ?? 1;
  const consumed = consumedPills ?? 0;
  const remainingThisRound = Math.max(0, perRound - consumed);

  const getRoundForItem = (consumedPosition: number) => {
    if (consumedPosition < 0) {
      // Capacity exhausted this round (already consumed all pillsPerRound).
      return 1;
    }
    if (remainingThisRound > 0 && consumedPosition < remainingThisRound) {
      return 1;
    }
    const indexInFutureRounds = consumedPosition - remainingThisRound;
    return 2 + Math.floor(indexInFutureRounds / perRound);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        pointerEvents: 'all',
        mt: '3px',
        mx: '20px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '4px',
          justifyContent: 'flex-start',
        }}
      >
        {autoUseDisplayData.map(({ fullItem, index }) => {
          const isToxicityCapped = toxicityCappedRowIndices.has(index);
          // Capped items don't consume a slot in their round, so the round
          // index for any surviving item is its position in the consumed
          // order. Walk the configured slots ahead of this one, subtracting
          // any that were capped, to derive that position.
          let consumedPosition = isToxicityCapped ? -1 : 0;
          for (let i = 0; i < index; i++) {
            if (toxicityCappedRowIndices.has(i)) continue;
            consumedPosition += 1;
          }
          const roundIndex = isToxicityCapped ? 0 : getRoundForItem(consumedPosition);
          const displayItem = { ...fullItem, stacks: roundIndex };

          return (
            <GameTooltip
              key={index}
              provider={() => (
                <>
                  <ItemTooltip
                    item={fullItem}
                    equipped={undefined}
                    entity={entity}
                    player={undefined}
                    craftingEntity={undefined}
                  />
                  {isToxicityCapped ? (
                    <GameTooltipBox>
                      <Typography
                        sx={{
                          fontSize: '95%',
                          color: '#ff9090',
                        }}
                      >
                        {t('Will not fire: toxicity cap would be exceeded')}
                      </Typography>
                    </GameTooltipBox>
                  ) : (
                    <GameTooltipBox isAux={true}>
                      <Typography
                        sx={{
                          fontSize: '95%',
                        }}
                      >
                        {roundIndex === 1
                          ? t('Will be used before the next combat round.')
                          : t('Will be used before combat round {round} in the queue.', {
                              round: roundIndex,
                            })}
                      </Typography>
                    </GameTooltipBox>
                  )}
                </>
              )}
            >
              <Box
                style={{
                  opacity: isToxicityCapped ? 0.35 : roundIndex === 1 ? 1 : 0.5,
                  outline: isToxicityCapped ? '1px dashed rgba(200, 80, 80, 0.7)' : 'none',
                  outlineOffset: isToxicityCapped ? '1px' : 0,
                }}
                sx={{
                  position: 'relative',
                  transition: 'opacity 0.2s',
                  borderRadius: '3px',
                }}
              >
                <ItemComponent
                  item={displayItem}
                  equipped={false}
                  size="36px"
                  showIfZero
                  disabled={fullItem.stacks <= 0}
                />
              </Box>
            </GameTooltip>
          );
        })}
      </Box>
      {/* Kill switch for the auto-use loadout, mirroring the checkbox on the
        stances screen so the player can disable consumption mid-fight
        (issue #8399). */}
      <AutoUseEnabledCheckbox
        enabled={autoUseEnabled}
        onToggleEnabled={(enabled) => dispatch(setAutoUseEnabled(enabled))}
        sx={{ mt: 0.25 }}
      />
    </Box>
  );
};

export const MemoAutoUseItemsBar = React.memo(AutoUseItemsBar);
