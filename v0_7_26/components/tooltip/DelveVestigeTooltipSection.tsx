import { Box, Divider, Typography } from '@mui/material';

import React from 'react';
import { PillarShardItem } from '../../types/item';
import {
  DelveRoom,
  DelveRunNode,
  PendingReward,
  SoulShardDelveConfig,
  collectRoomRewards,
} from '../../types/soulShardDelve';
import { getDelveRewardPool } from '../../data/soulShardDelve/rewardPools/allDelveRewardPools';
import { t } from '../../util/translation';
import { getIntensityRewardLabel } from '../../util/getIntensityRewardLabel';
import { GameTooltipBox } from './GameTooltipBox';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';

/** Group remnants by pool, preserving first-seen order, so the tooltip reads
 *  "2 Technique remnants, 1 Pill remnant" instead of one line per remnant. */
function aggregateRewardsByPool(rewards: PendingReward[]): { pool: string; count: number }[] {
  const order: string[] = [];
  const counts = new Map<string, number>();
  for (const reward of rewards) {
    if (!counts.has(reward.pool)) order.push(reward.pool);
    counts.set(reward.pool, (counts.get(reward.pool) ?? 0) + 1);
  }
  return order.map((pool) => ({ pool, count: counts.get(pool) ?? 0 }));
}

/** Renders one grouped "Grants N <pool> remnant(s)." line per distinct reward pool. */
const RewardGrantLines: React.FC<{ rewards: PendingReward[]; ml?: number }> = ({ rewards, ml }) => (
  <>
    {aggregateRewardsByPool(rewards).map(({ pool, count }) => {
      const poolData = getDelveRewardPool(pool);
      if (!poolData) return null;
      const label =
        count === 1
          ? t('Grants a <name>{pool}</name> remnant.', { pool: t(poolData.displayName) })
          : t('Grants <num>{count}</num> <name>{pool}</name> remnants.', {
              count,
              pool: t(poolData.displayName),
            });
      return (
        <TooltipLine key={pool} sx={{ ml }}>
          {parseTooltipLine(label)}
        </TooltipLine>
      );
    })}
  </>
);

interface Props {
  item: PillarShardItem;
}

/** Inline rows rendered inside a GameTooltipBox (Divider + label + manifests/grants lines). */
export const DelveVestigeInlineRows: React.FC<Props> = ({ item }) => {
  const room = item.delveRoomConfig;
  if (!room) return null;
  return (
    <>
      <Divider sx={{ my: 1 }} />
      <Typography>{t('Delve Vestige')}</Typography>
      <TooltipLine sx={{ ml: 1 }}>
        {parseTooltipLine(
          t('Manifests as a <name>{vestigeType}</name> vestige in a soul shard delve.', {
            vestigeType: t(room.displayName),
          }),
        )}
      </TooltipLine>
      <RewardGrantLines rewards={collectRoomRewards(room.steps)} ml={1} />
    </>
  );
};

interface AuxBoxProps extends Props {
  showGrants?: boolean;
}

interface BossTooltipBoxProps {
  boss: DelveRoom;
  nodeRewards: PendingReward[];
  intensityRewards: SoulShardDelveConfig['intensityRewards'];
  claimedIntensityRewards: number;
  progressQither: number;
}

/** Tooltip box for the boss node, matching the enter-dialog boss tooltip. Offerings
 *  fold their remnants into the boss's node rewards, so they are grouped by pool here. */
export const DelveBossTooltipBox: React.FC<BossTooltipBoxProps> = ({
  boss,
  nodeRewards,
  intensityRewards,
  claimedIntensityRewards,
  progressQither,
}) => {
  const unclaimedIntensity = intensityRewards.filter(
    (e, i) => i >= claimedIntensityRewards && progressQither >= e.intensity,
  );
  const hasGrants = nodeRewards.length > 0 || unclaimedIntensity.length > 0;
  return (
    <GameTooltipBox>
      <Typography
        sx={{
          fontSize: "200%",
          fontWeight: 600,
          color: "rgba(255,100,120,0.9)"
        }}>
        {t(boss.displayName ?? boss.name)}
      </Typography>
      <TooltipLine>{t('Defeat the original consciousness bound within this shard.')}</TooltipLine>
      {hasGrants && (
        <>
          <Divider sx={{ my: 1 }} />
          <RewardGrantLines rewards={nodeRewards} />
          {unclaimedIntensity.map((entry, i) => (
            <TooltipLine key={`intensity-${i}`}>
              {parseTooltipLine(
                t('Grants <name>{item}</name>.', { item: getIntensityRewardLabel(entry) }),
              )}
            </TooltipLine>
          ))}
        </>
      )}
    </GameTooltipBox>
  );
};

/** Standalone aux GameTooltipBox showing the room name, description, and optionally grants lines. */
export const DelveVestigeAuxBox: React.FC<AuxBoxProps> = ({ item, showGrants }) => {
  const room = item.delveRoomConfig;
  if (!room) return null;
  const rewards = showGrants ? collectRoomRewards(room.steps) : [];
  return (
    <GameTooltipBox isAux>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column"
        }}>
        <Typography
          sx={{
            fontSize: "200%",
            fontWeight: 600,
            color: "rgba(180,140,255,0.9)"
          }}>
          {t(room.displayName)}
        </Typography>
        <TooltipLine>{parseTooltipLine(t(room.description))}</TooltipLine>
        {rewards.length > 0 && (
          <>
            <Divider sx={{ my: 1 }} />
            <RewardGrantLines rewards={rewards} />
          </>
        )}
      </Box>
    </GameTooltipBox>
  );
};

/** Aux tooltip for a merged run node: room name, description, the combined enemy-strength
 *  bonus from stacked combat copies, and every merged vestige's remnants grouped by pool. */
export const DelveRunNodeTooltipBox: React.FC<{ node: DelveRunNode }> = ({ node }) => {
  const { room, count, combatStrengthMult } = node;
  const rewards = collectRoomRewards(room.steps);
  const strongerPct = Math.round((combatStrengthMult - 1) * 100);
  const hasBlessing = room.steps.some((s) => s.kind === 'blessing');
  const hasCurse = room.steps.some((s) => s.kind === 'curse');
  const showDivider = strongerPct > 0 || (count > 1 && (hasBlessing || hasCurse)) || rewards.length > 0;
  return (
    <GameTooltipBox isAux>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column"
        }}>
        <Typography
          sx={{
            fontSize: "200%",
            fontWeight: 600,
            color: "rgba(180,140,255,0.9)"
          }}>
          {t(room.displayName)}
        </Typography>
        <TooltipLine>{parseTooltipLine(t(room.description))}</TooltipLine>
        {showDivider && <Divider sx={{ my: 1 }} />}
        {strongerPct > 0 && (
          <TooltipLine>
            {parseTooltipLine(
              t('Enemies are <num>+{pct}%</num> stronger.', { pct: strongerPct }),
            )}
          </TooltipLine>
        )}
        {count > 1 && hasBlessing && (
          <TooltipLine>
            {parseTooltipLine(t('Choose a blessing <num>{count}</num> times.', { count }))}
          </TooltipLine>
        )}
        {count > 1 && hasCurse && (
          <TooltipLine>
            {parseTooltipLine(t('Choose a curse <num>{count}</num> times.', { count }))}
          </TooltipLine>
        )}
        <RewardGrantLines rewards={rewards} />
      </Box>
    </GameTooltipBox>
  );
};
