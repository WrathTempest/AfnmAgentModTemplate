import { Box, Divider, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import { craftingTechniqueMap } from '../../data/crafting/allActions';
import { worldAspectMap } from '../../data/life/worldAspects';
import { techniqueMap } from '../../data/techniques/techniques';
import type { RootState } from '../../store';
import type { CombatEntity, CraftingEntity } from '../../types/entity';
import { SoulShardDelveConfig } from '../../types/soulShardDelve';
import { statToName } from '../../types/stat';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { usePlayerCraftingEntities } from '../../components/hooks/usePlayerCraftingEntities';
import { formatEssenceRate } from '../../util/formatEssenceRate';
import { getFullItem } from '../../util/getFullItem';
import { getIntensityRewardLabel } from '../../util/getIntensityRewardLabel';
import { t } from '../../util/translation';
import { ResponsiveTypography } from '../../components/mui/ResponsiveTypography';
import {
  defaultProgressState,
  defaultRecipeStats,
} from '../../components/tooltip/defaultCraftingState';
import { CraftingTechniqueTooltip } from '../../components/tooltip/CraftingTechniqueTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { ItemTooltip } from '../../components/tooltip/ItemTooltip';
import { TechniqueTooltip } from '../../components/tooltip/TechniqueTooltip';

type IntensityReward = SoulShardDelveConfig['intensityRewards'][number];
type Player = RootState['player']['player'];

interface IntensityRewardTooltipProps {
  entry: IntensityReward;
  player: Player;
  combatEntity: CombatEntity;
  craftingEntity: CraftingEntity;
}

const IntensityRewardTooltip: React.FC<IntensityRewardTooltipProps> = ({
  entry,
  player,
  combatEntity,
  craftingEntity,
}) => {
  if ('reward' in entry) {
    return (
      <ItemTooltip
        item={getFullItem(entry.reward)}
        equipped={undefined}
        entity={combatEntity}
        craftingEntity={craftingEntity}
        player={player}
      />
    );
  }

  if ('minorAspectId' in entry) {
    const aspect = worldAspectMap[entry.minorAspectId];
    return (
      <GameTooltipBox>
        <Typography
          sx={{
            fontSize: "130%",
            fontFamily: "fancyFont",
            color: "#f3e3b8"
          }}>
          {aspect ? t(aspect.displayName) : entry.minorAspectId}
        </Typography>
        {aspect?.essenceGeneration.map((generation) => (
          <Typography key={generation.essence} sx={{
            fontSize: "100%"
          }}>
            {formatEssenceRate(generation)}
          </Typography>
        ))}
      </GameTooltipBox>
    );
  }

  if ('unlockTechnique' in entry) {
    const technique = techniqueMap[entry.unlockTechnique];
    return technique ? (
      <TechniqueTooltip technique={technique} entity={combatEntity} opponent={undefined} />
    ) : (
      <GameTooltipBox>
        <Typography>{t(entry.unlockTechnique)}</Typography>
      </GameTooltipBox>
    );
  }

  if ('unlockCraftingTechnique' in entry) {
    const technique = craftingTechniqueMap[entry.unlockCraftingTechnique];
    return technique ? (
      <CraftingTechniqueTooltip
        technique={technique}
        entity={craftingEntity}
        recipe={defaultRecipeStats}
        progressState={defaultProgressState}
      />
    ) : (
      <GameTooltipBox>
        <Typography>{t(entry.unlockCraftingTechnique)}</Typography>
      </GameTooltipBox>
    );
  }

  const stat = 'physicalStat' in entry ? entry.physicalStat : entry.socialStat;
  const translationContext = 'physicalStat' in entry ? 'physicalStat' : 'socialStat';
  return (
    <GameTooltipBox>
      <Typography>
        {t('{stat} increased by {amount}', {
          stat: t(statToName[stat], {}, translationContext),
          amount: entry.amount,
        })}
      </Typography>
    </GameTooltipBox>
  );
};

interface DelveIntensityRewardsPanelProps {
  intensityRewards: SoulShardDelveConfig['intensityRewards'];
  /** Projected qither this run will earn from the current shard layout. Intensity
   *  rewards gate on a single run's qither, not the pillar-wide accumulated total. */
  currentRunQither: number;
  /** How many intensity rewards have already been claimed from past victories. */
  claimedIntensityRewards: number;
}

/** Compact intensity-rewards list rendered inside the delve control panel. Each
 *  entry shows its current claim state, the reward label (revealed once claimed,
 *  "????" until then), and the qither target. Progress is measured against the
 *  qither the current shard layout projects for a single run, since intensity
 *  rewards gate on one run's qither. This state lives here, not in the per-node
 *  tooltip, so the same thresholds are not repeated on every shard node. */
export const DelveIntensityRewardsPanel: React.FC<DelveIntensityRewardsPanelProps> = ({
  intensityRewards,
  currentRunQither,
  claimedIntensityRewards,
}) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const { getPlayerCraftingEntity } = usePlayerCraftingEntities();
  const player = useSelector((state: RootState) => state.player.player);
  const combatEntity = getPlayerCombatEntity();
  const craftingEntity = getPlayerCraftingEntity();

  if (intensityRewards.length === 0) return null;

  return (
    <>
      <Box sx={{
        mt: 0.5
      }} />
      <Divider sx={{ opacity: 0.5 }} />
      <Box>
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 0.25
          }}>
          {intensityRewards.map((entry, i) => {
            const isClaimed = i < claimedIntensityRewards;
            const reached = currentRunQither >= entry.intensity;
            const showProgress = !isClaimed;
            const displayProgress = currentRunQither;
            const rowColour = isClaimed
              ? 'rgba(180,255,140,0.85)'
              : reached
                ? 'rgba(255,215,80,0.85)'
                : 'rgba(255,255,255,0.5)';
            const label = isClaimed ? getIntensityRewardLabel(entry) : '????';
            const rowLabel = (
              <Box
                sx={{
                  flexGrow: 1,
                  position: "relative"
                }}>
                <ResponsiveTypography
                  fontSize="100%"
                  sx={{ whiteSpace: 'nowrap' }}
                  style={{
                    color: rowColour,
                  }}
                >
                  <Box component="span" sx={{ fontWeight: 600, mr: 0.5 }}>
                    {isClaimed ? '✓' : reached ? '◆' : '✗'}
                  </Box>
                  {label}
                </ResponsiveTypography>
              </Box>
            );
            return (
              <React.Fragment key={i}>
                <Box
                  sx={{
                    display: "flex",
                    gap: 1,
                    minHeight: '18px'
                  }}>
                  {isClaimed ? (
                    <GameTooltip
                      provider={() => (
                        <IntensityRewardTooltip
                          entry={entry}
                          player={player}
                          combatEntity={combatEntity}
                          craftingEntity={craftingEntity}
                        />
                      )}
                    >
                      {rowLabel}
                    </GameTooltip>
                  ) : (
                    rowLabel
                  )}
                  <Typography
                    style={{
                      color: rowColour,
                    }}
                    sx={{
                      fontSize: "120%",
                      color: "rgba(255,255,255,0.45)",
                      fontVariantNumeric: 'tabular-nums'
                    }}>
                    {isClaimed
                      ? t('Acquired')
                      : showProgress
                        ? `${displayProgress}/${entry.intensity}`
                        : `${entry.intensity}`}
                  </Typography>
                </Box>
              </React.Fragment>
            );
          })}
        </Box>
      </Box>
    </>
  );
};
