import { Add, Remove } from '@mui/icons-material';
import { Box, IconButton, Slider, Typography } from '@mui/material';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Item, ItemDesc, RecipeItem } from '../../../types/item';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { getLifeSpan } from '../../../util/getLifespan';
import { GameDialog } from '../GameDialog';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import ItemComponent from '../ItemComponent';
import { GameButton } from '../../mui/GameButton';
import { formatNumber } from '../../../util/formatNumber';
import { getFullItem } from '../../../util/getFullItem';
import { t } from '../../../util/translation';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { countIngredientAcrossVariants } from '../../../util/ingredientVariants';
import { DAYS_PER_YEAR, MAX_BULK_CRAFT_YEARS } from './bulkCraftYearCap';

export type BulkInstantCraftType = 'basic' | 'perfect' | 'sublime';

interface BulkInstantCraftDialogProps {
  /** Resolved item that will be produced by the craft. */
  item: Item | undefined;
  /** Possible quality tiers, including their harmony bonuses. */
  previewItems?: Item[];
  /** Display title for the result tier (e.g. "Perfect"). */
  tierTitle: string;
  /** Recipe being crafted. Used for ingredient totals and day cost. */
  selected: RecipeItem;
  /** Total in-game days for a chosen batch count. */
  getDaysForCount: (count: number) => number;
  /** Maximum number of crafts possible with the available ingredients. */
  maxCount: number;
  /** Range display shown beneath the produced item icon, if any. */
  producesRange?: { min: number; max: number };
  craftType: BulkInstantCraftType;
  onClose: () => void;
  onConfirm: (count: number) => void;
}

const BulkInstantCraftDialog: React.FC<BulkInstantCraftDialogProps> = ({
  item,
  previewItems,
  tierTitle,
  selected,
  getDaysForCount,
  maxCount,
  producesRange,
  craftType,
  onClose,
  onConfirm,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const playSfx = usePlaySfx();
  const player = useSelector((state: RootState) => state.player.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const inventory = useSelector((state: RootState) => state.inventory);
  const calendar = useSelector((state: RootState) => state.calendar);

  // Floor to at least 1. The dialog is only opened when at least one craft is possible.
  const safeMax = Math.max(1, Math.floor(maxCount));

  // Cap the slider so a single bulk craft cannot push the player into their
  // ancient years (age > lifespan - 20). If the player is already ancient,
  // limit the bulk craft to a single year of advancement. This mirrors the
  // age tiers surfaced by `MonthEndDialog` and the entity factory helpers.
  const lifespan = getLifeSpan(player, breakthrough);
  const ancientThreshold = lifespan - 20;
  const isAlreadyAncient = player.socialStats.age > ancientThreshold;
  const maxAgeGain = isAlreadyAncient ? 1 : ancientThreshold - player.socialStats.age;

  // Calendar has 30-day months and 12-month years (month 13 wraps to month 1
  // of the next year). Mirrors the rollover logic in `advanceDays` so the
  // cap aligns with the actual year boundary crossings the craft will cause.
  const dayOffsetInYear = calendar.day - 1 + (calendar.month - 1) * 30;
  // The room discount applies to the entire batch, so find each time cap by
  // checking the same count-aware duration used by the confirmation and craft.
  const safeAgeDays =
    maxAgeGain >= 0
      ? DAYS_PER_YEAR * (maxAgeGain + 1) - dayOffsetInYear - 1
      : -1;
  const safeYearDays = MAX_BULK_CRAFT_YEARS * DAYS_PER_YEAR;
  const maxCountWithinDays = (maxDays: number): number => {
    if (safeMax <= 0 || getDaysForCount(1) <= 0) return 0;
    let low = 0;
    let high = safeMax;
    while (low < high) {
      const candidate = Math.ceil((low + high) / 2);
      if (getDaysForCount(candidate) <= maxDays) {
        low = candidate;
      } else {
        high = candidate - 1;
      }
    }
    return low;
  };
  const safeAgeMax = maxCountWithinDays(safeAgeDays);
  const safeYearMax = maxCountWithinDays(safeYearDays);
  const finalSafeMax = Math.min(safeMax, safeAgeMax, safeYearMax);
  const [count, setCount] = useState<number>(finalSafeMax >= 1 ? 1 : 0);

  const setCountClamped = (next: number) => {
    if (Number.isNaN(next)) return;
    setCount(Math.max(0, Math.min(finalSafeMax, Math.floor(next))));
  };

  const totalDays = getDaysForCount(count);

  const completionDay = calendar.day + totalDays;
  const completionMonth = calendar.month + Math.floor((completionDay - 1) / 30);
  const completionYears = Math.floor((completionMonth - 1) / 12);
  const completionDate = {
    year: calendar.year + completionYears,
    month: ((completionMonth - 1) % 12) + 1,
    day: ((completionDay - 1) % 30) + 1,
  };

  // True when the slider's max is being held below the ingredient/stone cap by
  // the age limit, so we can surface a short explanation to the player.
  const ageLimitApplied = safeAgeMax < safeMax;

  // Per-ingredient availability for the chosen count. Each row is annotated with
  // the held total so the player can see at a glance whether the count exceeds stock.
  // Held counts sum across the base + + + S variants so the dialog reflects the
  // higher-tier stock the player can use as a substitute (issue #8014).
  const ingredientRows = selected.ingredients.map((ingredient) => {
    const held = countIngredientAcrossVariants(inventory, ingredient.item.name);
    const required = ingredient.quantity * count;
    return {
      item: ingredient.item,
      required,
      held,
      hasEnough: held >= required,
    };
  });

  const allIngredientsSatisfied = ingredientRows.every((row) => row.hasEnough);
  const canConfirm = allIngredientsSatisfied && count >= 1;

  // Concrete shortfalls behind a blocked confirm, so the player is told exactly
  // which ingredient (and by how much) is short rather than a generic message.
  const missingIngredients = ingredientRows.filter((row) => !row.hasEnough);

  if (!item) {
    return null;
  }

  const fullPreviewItems = (previewItems ?? [item]).map((previewItem) => getFullItem(previewItem));

  // Total items created across all crafts. Each craft yields the perfection
  // stack range when one applies, otherwise the item's base stack count.
  const totalProducedMin = (producesRange?.min ?? item.stacks) * count;
  const totalProducedMax = (producesRange?.max ?? item.stacks) * count;

  return (
    <GameDialog
      id={`bulk-instant-craft-${craftType}`}
      showBackdrop
      onClose={onClose}
      width="sm"
      height="70vh"
      title={t('Bulk Craft')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flexGrow: 1,
          p: 3,
          gap: 2,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 2,
            mt: 1,
          }}
        >
          {fullPreviewItems.map((fullItem) => (
            <GameTooltip
              key={`${fullItem.name}-${fullItem.harmonyAugment?.quality ?? 0}`}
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
              <Box>
                <ItemComponent item={fullItem} equipped={false} producesRange={producesRange} />
              </Box>
            </GameTooltip>
          ))}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'flex-start',
            }}
          >
            <Typography
              sx={{
                fontSize: '140%',
                fontWeight: 600,
              }}
            >
              {t(item.displayName ?? item.name)}
            </Typography>
            <Typography
              sx={{
                fontSize: '110%',
                opacity: 0.8,
              }}
            >
              {tierTitle}
            </Typography>
            <Typography
              sx={{
                fontSize: '110%',
                mt: 0.5,
                opacity: 0.8,
              }}
            >
              {parseTooltipLine(
                totalProducedMin === totalProducedMax
                  ? t('Produces: <num>{count}</num>', {
                      count: formatNumber(totalProducedMin),
                    })
                  : t('Produces: <num>{min}</num>-<num>{max}</num>', {
                      min: formatNumber(totalProducedMin),
                      max: formatNumber(totalProducedMax),
                    }),
              )}
            </Typography>
          </Box>
        </Box>

        <Box
          sx={{
            width: '100%',
            px: 2,
            mt: 1,
          }}
        >
          {finalSafeMax > 1 && (
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <IconButton
                size="small"
                onClick={() => {
                  playSfx('Hover');
                  setCountClamped(count - 1);
                }}
                disabled={count <= 1}
                // Match the bottom margin MUI adds to sliders with mark labels
                // (.MuiSlider-marked) so the button centres on the track.
                sx={{ mb: '20px' }}
              >
                <Remove />
              </IconButton>
              <Slider
                aria-label={t('Craft count')}
                value={count}
                min={1}
                max={Math.max(1, finalSafeMax)}
                step={1}
                marks={
                  finalSafeMax > 1
                    ? [
                        { value: 1, label: '1' },
                        { value: finalSafeMax, label: String(finalSafeMax) },
                      ]
                    : undefined
                }
                onChange={(_e, val) => {
                  const next = Array.isArray(val) ? val[0] : val;
                  setCountClamped(next);
                }}
                onMouseDown={() => playSfx('Hover')}
              />
              <IconButton
                size="small"
                onClick={() => {
                  playSfx('Hover');
                  setCountClamped(count + 1);
                }}
                disabled={count >= finalSafeMax}
                sx={{ mb: '20px' }}
              >
                <Add />
              </IconButton>
            </Box>
          )}
          <Typography
            sx={{
              textAlign: 'center',
              fontSize: '110%',
            }}
          >
            {t('Craft count: {count}', { count: count })}
          </Typography>
          {ageLimitApplied && (
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '90%',
                color: 'rgb(255, 94, 0)',
                opacity: 0.95,
              }}
            >
              {parseTooltipLine(
                isAlreadyAncient
                  ? t('Capped to 1 year of advancement. Your character is already ancient.')
                  : t('Capped to keep your age from entering the ancient tier.'),
              )}
            </Typography>
          )}
        </Box>

        <Box
          sx={{
            width: '100%',
            flexGrow: 1,
            flexBasis: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 1,
            mt: 1,
            overflowY: 'auto',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
              fontWeight: 600,
            }}
          >
            {t('Ingredients')}
          </Typography>
          {ingredientRows.map((row, idx) => {
            const fullIngredient = getFullItem({
              ...(row.item as ItemDesc),
              stacks: 1,
            });
            return (
              <Box
                key={`${row.item.name}-${idx}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1.5,
                  p: 1,
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: 1,
                  background: 'rgba(0,0,0,0.15)',
                }}
              >
                <GameTooltip
                  provider={() => (
                    <ItemTooltip
                      item={fullIngredient}
                      equipped={undefined}
                      entity={getPlayerCombatEntity()}
                      craftingEntity={getPlayerCraftingEntity()}
                      player={player}
                    />
                  )}
                >
                  <Box>
                    <ItemComponent item={fullIngredient} equipped={false} size="44px" />
                  </Box>
                </GameTooltip>
                <Box
                  sx={{
                    flexGrow: 1,
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 600,
                    }}
                  >
                    {t(row.item.displayName ?? row.item.name)}
                  </Typography>
                  <Typography
                    style={{
                      color: row.hasEnough ? '#66bb6a' : '#ef5350',
                    }}
                    sx={{
                      fontSize: '90%',
                      fontWeight: 600,
                    }}
                  >
                    {parseTooltipLine(
                      t('<num>{required}</num> required (held: <num>{held}</num>)', {
                        required: formatNumber(row.required),
                        held: formatNumber(row.held),
                      }),
                    )}
                  </Typography>
                </Box>
              </Box>
            );
          })}

          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              mt: 1,
              px: 1,
            }}
          >
            <Box>
              <Typography
                sx={{
                  fontSize: '120%',
                  fontWeight: 600,
                }}
              >
                {t('Time')}
              </Typography>
              <Typography
                sx={{
                  fontSize: '100%',
                  opacity: 0.85,
                }}
              >
                {t('{days} [[{days} | 1 : day | days]]', { days: totalDays })}
              </Typography>
              <Typography
                sx={{
                  fontSize: '90%',
                  opacity: 0.7,
                }}
              >
                {parseTooltipLine(
                  t('Year {year}, Month {month}, Day {day}', {
                    year: String(completionDate.year),
                    month: String(completionDate.month),
                    day: String(completionDate.day),
                  }),
                )}
              </Typography>
            </Box>
          </Box>

          {!canConfirm && (
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                mt: 1,
              }}
            >
              {count < 1 ? (
                <Typography
                  sx={{
                    textAlign: 'center',
                    fontSize: '90%',
                    color: '#ef5350',
                  }}
                >
                  {t('A single craft would advance your age too far.')}
                </Typography>
              ) : (
                <>
                  {missingIngredients.map((row, idx) => (
                    <Typography
                      key={`${row.item.name}-${idx}`}
                      sx={{
                        textAlign: 'center',
                        fontSize: '90%',
                        color: '#ef5350',
                      }}
                    >
                      {parseTooltipLine(
                        t('Missing <num>{count}</num> <name>{item}</name>', {
                          count: formatNumber(row.required - row.held),
                          item: t(row.item.displayName ?? row.item.name),
                        }),
                      )}
                    </Typography>
                  ))}
                </>
              )}
            </Box>
          )}
        </Box>

        <Box
          sx={{
            display: 'flex',
            gap: 4,
            mt: 1,
          }}
        >
          <GameButton
            fancyBorder
            disabled={!canConfirm}
            onClick={() => {
              if (!canConfirm) return;
              playSfx('Confirm');
              onConfirm(count);
              onClose();
            }}
            sx={{ minWidth: 160 }}
          >
            {t('Craft {count}', { count })}
          </GameButton>
        </Box>
      </Box>
    </GameDialog>
  );
};

export default BulkInstantCraftDialog;
