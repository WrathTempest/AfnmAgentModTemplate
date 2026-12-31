import { getEquippedFlames } from '../../../util/equippedFlames';
import { applyProduction } from '../../../util/craftingUtils';
import { Box, Typography } from '@mui/material';
import { AutorenewOutlined, Star } from '@mui/icons-material';
import { useState } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../../store';
import { Item } from '../../../types/item';
import { usePlayerCombatEntities } from '../../hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../hooks/usePlayerCraftingEntities';
import { deriveRecipeDifficulty } from '../../../util/deriveRecipeDifficulty';
import { getBonusAndChance, calcPerfectionStacksRange } from '../../../util/craftingUtils';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ItemTooltip } from '../../tooltip/ItemTooltip';
import ItemComponent from '../ItemComponent';
import { GameButton } from '../../mui/GameButton';
import { pathOfSublimeCraftingComplete } from '../../../data/quests/pathOfSublimeCrafting';
import { useGameFlags } from '../../hooks/useGameFlags';
import {
  recipePerfectionEffect,
  supportsInstantSublimeCraft,
  supportsSublimeCraft,
} from '../../../util/recipePerfectionEffect';
import { filterEffectiveHarmonies, itemKindHasHarmonyStat } from '../../../util/harmonyAugment';
import { getUnlockedHarmonies } from '../../../harmony';
import { t } from '../../../util/translation';
import { GameTooltipBox } from '../../tooltip/GameTooltipBox';
import { TooltipLine } from '../../tooltip/TooltipLine';
import { parseTooltipLine } from '../../tooltip/tooltipUtils';
import { usePlaySfx } from '../../audio/usePlaySfx';
import { HarmonyPreviewDialog } from './HarmonyPreviewDialog';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';
import type { RecipeResultColumnsProps } from '../../../types/components';

interface CraftResultColumnProps {
  item: Item;
  title: string;
  bestResult: number | undefined;
  bestPercentage: number;
  bestCompletion?: number;
  bestReclaimPercentage?: number;
  craftType: 'basic' | 'perfect' | 'sublime';
  isSublimeCraft: boolean;
  /** When provided, the column shows a "Preview Bonuses" button that opens a
   *  read-only dialog listing the per-harmony sublime bonuses for this item.
   *  Used by the sublime column so the player can inspect bonuses from the
   *  recipes page, without having to enter the crafting flow first. */
  onPreviewBonuses?: () => void;
  /** Disables the preview button when no harmony would grant this item any
   *  bonus. Hides the button entirely when the player has not unlocked any
   *  harmony (see isSublimeCraft). */
  previewDisabled?: boolean;
  openBulkCraft: (craftType: 'basic' | 'perfect' | 'sublime') => void;
  getInstantCraftDisabled: (craftType: 'basic' | 'perfect' | 'sublime') => boolean;
  getInstantCraftButtonContent: (craftType: 'basic' | 'perfect' | 'sublime') => React.ReactNode;
  days: number;
  producesRange?: { min: number; max: number };
  /** When false, this column shows no instant-craft button. */
  allowInstant?: boolean;
}

const CraftResultColumn: React.FC<CraftResultColumnProps> = ({
  item,
  title,
  bestResult,
  bestPercentage,
  bestCompletion,
  bestReclaimPercentage,
  craftType,
  isSublimeCraft,
  onPreviewBonuses,
  previewDisabled,
  openBulkCraft,
  getInstantCraftDisabled,
  getInstantCraftButtonContent,
  days: _days,
  producesRange,
  allowInstant = true,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const inventory = useSelector((state: RootState) => state.inventory);

  const getTotalItemCount = (itemName: string) => {
    const inventoryCount = inventory.items.find((i) => i.name === itemName)?.stacks ?? 0;
    const storageCount = inventory.storage.find((i) => i.name === itemName)?.stacks ?? 0;

    // Count equipped items
    let equippedCount = 0;
    if (player.clothing?.name === itemName) equippedCount += player.clothing.stacks ?? 1;
    if (player.cauldron?.name === itemName) equippedCount += player.cauldron.stacks ?? 1;
    for (const flame of getEquippedFlames(player)) {
      if (flame.name === itemName) equippedCount += flame.stacks ?? 1;
    }
    if (player.mount?.name === itemName) equippedCount += player.mount.stacks ?? 1;
    player.talismans.forEach((talisman) => {
      if (talisman?.name === itemName) equippedCount += talisman.stacks ?? 1;
    });
    player.artefacts.forEach((artefact) => {
      if (artefact?.name === itemName) equippedCount += artefact.stacks ?? 1;
    });

    return {
      inventoryCount,
      storageCount,
      equippedCount,
      totalCount: inventoryCount + storageCount + equippedCount,
    };
  };

  const counts = getTotalItemCount(item.name);
  const bestValue = bestResult ? t('{percentage}%', { percentage: bestPercentage }) : t('---');
  const reclaimValue = bestCompletion
    ? t('{percentage}%', { percentage: bestReclaimPercentage ?? 0 })
    : t('---');

  return (
    <Box
      data-controller-recipe-result={craftType}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: 0.5,
        flexGrow: 1,
        flexBasis: 0,
        minWidth: 0,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          width: '100%',
          minWidth: 0,
        }}
      >
        <Typography
          sx={{
            fontWeight: 600,
            fontSize: '100%',
            textAlign: 'center',
            lineHeight: 1.1,
          }}
        >
          {title}
        </Typography>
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
          <Box>
            <ItemComponent item={item} equipped={false} producesRange={producesRange} />
          </Box>
        </GameTooltip>
        <Typography
          sx={{
            fontSize: '100%',
            textAlign: 'center',
            lineHeight: 1.1,
            opacity: 0.7,
          }}
        >
          {t('{calculated_value} held {conditional_value}', {
            calculated_value: counts.inventoryCount + counts.equippedCount,
            conditional_value:
              counts.storageCount > 0
                ? t(' (+{count} in storage)', { count: counts.storageCount })
                : '',
          })}
        </Typography>
        <Box
          sx={{
            width: '100%',
            minWidth: 0,
          }}
        >
          <ResponsiveTypography
            sizeToContent
            fontSize="100%"
            sx={{ textAlign: 'center', whiteSpace: 'nowrap', opacity: 0.7 }}
          >
            <GameTooltip
              provider={() => (
                <GameTooltipBox>
                  <TooltipLine>
                    {parseTooltipLine(
                      t('Best: {conditional_value}', {
                        conditional_value: bestValue,
                      }),
                    )}
                  </TooltipLine>
                </GameTooltipBox>
              )}
            >
              <Box
                component="span"
                sx={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 0.25,
                  whiteSpace: 'nowrap',
                }}
              >
                <Star titleAccess={t('Best')} sx={{ fontSize: '1em' }} />
                {bestValue}
              </Box>
            </GameTooltip>
            {isSublimeCraft && (
              <GameTooltip
                provider={() => (
                  <GameTooltipBox>
                    <TooltipLine>
                      {parseTooltipLine(
                        t('Reclaim: {conditional_value}', {
                          conditional_value: reclaimValue,
                        }),
                      )}
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  component="span"
                  sx={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 0.25,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <AutorenewOutlined titleAccess={t('Reclaim')} sx={{ fontSize: '1em' }} />
                  {reclaimValue}
                </Box>
              </GameTooltip>
            )}
          </ResponsiveTypography>
        </Box>
      </Box>
      {onPreviewBonuses && (
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>
                {parseTooltipLine(
                  t(
                    'Preview the stat bonuses each harmony would grant to this item when crafted sublime.',
                  ),
                )}
              </TooltipLine>
            </GameTooltipBox>
          )}
        >
          <GameButton
            responsiveText
            sx={{
              padding: 0.5,
              mr: 0.5,
              height: '52px',
              minHeight: '52px',
              boxSizing: 'border-box',
            }}
            onClick={onPreviewBonuses}
            disabled={previewDisabled}
          >
            <Typography
              sx={{
                fontSize: '100%',
              }}
            >
              {t('Preview Bonuses')}
            </Typography>
          </GameButton>
        </GameTooltip>
      )}
      {allowInstant && (
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <GameButton
            sx={{
              padding: 0.5,
              mr: 0.5,
              height: '52px',
              minHeight: '52px',
              boxSizing: 'border-box',
            }}
            onClick={() => openBulkCraft(craftType)}
            data-controller-key={`recipe-instant-${craftType}`}
            disabled={getInstantCraftDisabled(craftType)}
          >
            {getInstantCraftButtonContent(craftType)}
          </GameButton>
        </Box>
      )}
    </Box>
  );
};

const RecipeResultColumns: React.FC<RecipeResultColumnsProps> = ({
  selected,
  openBulkCraft,
  getInstantCraftDisabled,
  getInstantCraftButtonContent,
  days,
  allowInstant,
}) => {
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const production = Math.max(
    getPlayerCraftingEntity().stats.production ?? 0,
    selected.savedProduction ?? 0,
  );
  const { flags } = useGameFlags();
  const playSfx = usePlaySfx();

  const recipeItem = selected.perfectItem;
  let perfectionEffect: 'none' | 'quality' | 'stacks' =
    selected.perfectionEffectOverride ??
    (recipeItem?.kind ? recipePerfectionEffect[recipeItem.kind] : 'none');
  if (perfectionEffect === 'stacks' && recipeItem?.stacks === 1) {
    perfectionEffect = 'none';
  }

  const canSublime =
    selected.forceSublimeCrafting === true ||
    (flags[pathOfSublimeCraftingComplete] === 1 && supportsSublimeCraft(selected));

  const recipeStats = deriveRecipeDifficulty(selected, flags);

  const averageBestBasicScore = getBonusAndChance(
    selected.basicBestResult ?? 0,
    recipeStats.completion,
  );
  const averageBestBasicPercentage = Math.floor(
    (averageBestBasicScore.guaranteed + averageBestBasicScore.bonusChance) * 100,
  );

  const averageBestPerfectScore = getBonusAndChance(
    selected.perfectBestResult ?? 0,
    recipeStats.perfection,
  );
  const averageBestPerfectPercentage = Math.floor(
    (averageBestPerfectScore.guaranteed + averageBestPerfectScore.bonusChance) * 100,
  );

  const averageBestSublimeScore = getBonusAndChance(
    selected.sublimeBestResult ?? 0,
    recipeStats.perfection,
  );
  const averageBestSublimePercentage = Math.floor(
    (averageBestSublimeScore.guaranteed + averageBestSublimeScore.bonusChance) * 100,
  );

  const calcReclaimPercentage = (bestCompletion: number | undefined) => {
    const score = getBonusAndChance(bestCompletion ?? 0, recipeStats.completion);
    const expected = score.guaranteed + score.bonusChance;
    return Math.floor(Math.max(0, Math.min((expected - 1) * 20, 80)));
  };

  const averageBestBasicReclaimPercentage = calcReclaimPercentage(selected.basicBestCompletion);
  const averageBestPerfectReclaimPercentage = calcReclaimPercentage(selected.perfectBestCompletion);
  const averageBestSublimeReclaimPercentage = calcReclaimPercentage(selected.sublimeBestCompletion);

  const perfectProducesRange =
    perfectionEffect === 'stacks'
      ? calcPerfectionStacksRange(
          selected.perfectItem.stacks,
          selected.perfectBestResult,
          (selected.perfectNum ?? 0) >= 1,
          recipeStats.perfection,
          1,
          production,
        )
      : undefined;

  const sublimeProducesRange =
    perfectionEffect === 'stacks' && selected.sublimeItem
      ? calcPerfectionStacksRange(
          selected.sublimeItem.stacks,
          selected.sublimeBestResult,
          (selected.sublimeNum ?? 0) >= 1,
          recipeStats.perfection,
          2,
          production,
        )
      : undefined;

  // The sublime column gains a "Preview Bonuses" button so the player can
  // inspect per-harmony bonuses without entering the crafting flow. Disabled
  // when no unlocked harmony would grant this item anything; the button is
  // hidden otherwise (the empty-list branch is rendered inside the dialog).
  const sublimeItem = selected.sublimeItem;
  const showPreviewButton =
    canSublime &&
    !!sublimeItem &&
    (itemKindHasHarmonyStat(sublimeItem.kind) || !!sublimeItem.upgradeHarmonies);
  const previewableHarmonies = sublimeItem
    ? filterEffectiveHarmonies(
        sublimeItem,
        selected.harmonyTypeOverride ? [selected.harmonyTypeOverride] : getUnlockedHarmonies(flags),
      )
    : [];
  const previewDisabled = previewableHarmonies.length === 0;

  const [previewOpen, setPreviewOpen] = useState(false);

  const openPreview = () => {
    playSfx('Learn');
    setPreviewOpen(true);
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-evenly',
          columnGap: 1.5,
        }}
      >
        <CraftResultColumn
          item={{
            ...selected.baseItem,
            stacks: applyProduction(selected.baseItem.stacks, production),
          }}
          title={t('Normal', {}, 'recipeCraftTier')}
          bestResult={selected.basicBestResult}
          bestPercentage={averageBestBasicPercentage}
          bestCompletion={selected.basicBestCompletion}
          bestReclaimPercentage={averageBestBasicReclaimPercentage}
          craftType="basic"
          openBulkCraft={openBulkCraft}
          getInstantCraftDisabled={getInstantCraftDisabled}
          getInstantCraftButtonContent={getInstantCraftButtonContent}
          days={days}
          isSublimeCraft={canSublime && perfectionEffect !== 'none'}
          allowInstant={allowInstant}
        />

        <CraftResultColumn
          item={{
            ...selected.perfectItem,
            stacks: applyProduction(selected.perfectItem.stacks, production),
          }}
          title={t('Perfect')}
          bestResult={selected.perfectBestResult}
          bestPercentage={averageBestPerfectPercentage}
          bestCompletion={selected.perfectBestCompletion}
          bestReclaimPercentage={averageBestPerfectReclaimPercentage}
          craftType="perfect"
          openBulkCraft={openBulkCraft}
          getInstantCraftDisabled={getInstantCraftDisabled}
          getInstantCraftButtonContent={getInstantCraftButtonContent}
          days={days}
          producesRange={perfectProducesRange}
          isSublimeCraft={canSublime && perfectionEffect !== 'none'}
          allowInstant={allowInstant}
        />

        {sublimeItem && canSublime && (
          <CraftResultColumn
            item={{ ...sublimeItem, stacks: applyProduction(sublimeItem.stacks, production) }}
            title={t('Sublime')}
            bestResult={selected.sublimeBestResult}
            bestPercentage={averageBestSublimePercentage}
            bestCompletion={selected.sublimeBestCompletion}
            bestReclaimPercentage={averageBestSublimeReclaimPercentage}
            craftType="sublime"
            openBulkCraft={openBulkCraft}
            getInstantCraftDisabled={getInstantCraftDisabled}
            getInstantCraftButtonContent={getInstantCraftButtonContent}
            days={days}
            producesRange={sublimeProducesRange}
            isSublimeCraft={canSublime && perfectionEffect !== 'none'}
            allowInstant={allowInstant && supportsInstantSublimeCraft(selected)}
            onPreviewBonuses={showPreviewButton ? openPreview : undefined}
            previewDisabled={previewDisabled}
          />
        )}
      </Box>
      {previewOpen && sublimeItem && (
        <HarmonyPreviewDialog
          item={sublimeItem}
          recipe={selected}
          harmonies={previewableHarmonies}
          onClose={() => setPreviewOpen(false)}
        />
      )}
    </Box>
  );
};

export default RecipeResultColumns;
