import { Done, Close, KeyboardArrowRight, KeyboardArrowUp } from '@mui/icons-material';
import { Avatar, Box, Typography, useTheme } from '@mui/material';
import React, { ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import {
  DelveRunNodeTooltipBox,
  DelveBossTooltipBox,
} from '../../components/tooltip/DelveVestigeTooltipSection';
import { DelveNodeCountBadge } from './DelveNodeCountBadge';
import type { RootState } from '../../store';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { locationMap } from '../../data/locations/locations';

import {
  SoulShardDelveConfig,
  allDelveRewardsCollected,
  getThresholdQither,
} from '../../types/soulShardDelve';
import stepEncounter from '../../assets/screens/mysticalRegion/stepEncounter.png';
import stepEncounterBoss from '../../assets/screens/mysticalRegion/stepEncounterBoss.png';
import stepReward from '../../assets/screens/soulShard/remnant.png';

interface DelveProgressComponentProps {
  config: SoulShardDelveConfig;
}

const CurrentArrow: React.FC = () => (
  <>
    <Box
      sx={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <KeyboardArrowUp
        sx={{
          color: 'green',
          width: '30px',
          height: '30px',
          transform: 'translate3d(0,50%,0)',
          transformOrigin: 'top center',
          animation: 'pulse 1s linear infinite',
          '@keyframes pulse': {
            '0%': { transform: 'translate3d(0,50%,0) scale3d(1,1,1)', opacity: 1 },
            '100%': { transform: 'translate3d(0,50%,0) scale3d(1.5,1.5,1)', opacity: 0 },
          },
        }}
      />
    </Box>
    <Box
      sx={{
        position: 'absolute',
        left: 0,
        bottom: 0,
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: 'none',
      }}
    >
      <KeyboardArrowUp
        sx={{ color: 'green', transform: 'translate3d(0,50%,0)', width: '30px', height: '30px' }}
      />
    </Box>
  </>
);

const IconOverlay: React.FC<{ completed: boolean; failed: boolean }> = ({ completed, failed }) => {
  if (completed) {
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <Done sx={{ color: 'lime', alignSelf: 'center' }} />
      </Box>
    );
  }
  if (failed) {
    return (
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        <Close sx={{ color: 'red', alignSelf: 'center' }} />
      </Box>
    );
  }
  return null;
};

export const DelveProgressComponent: React.FC<DelveProgressComponentProps> = ({ config }) => {
  const theme = useTheme();
  const containerRef = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLDivElement>(null);
  const [offset, setOffset] = useState(0);
  const currentRun = useSelector((state: RootState) => state.soulShardDelve.currentRun);
  const delveKey = useSelector((state: RootState) => state.soulShardDelve.delveKey);
  const progression = useSelector((state: RootState) =>
    delveKey ? state.soulShardDelve.progression?.[delveKey] : undefined,
  );

  // Keep the current node centred in the visible strip, with completed nodes
  // sliding off to the left and upcoming ones to the right.
  const recenter = () => {
    const container = containerRef.current;
    const current = currentRef.current;
    if (!container || !current) return;
    const target = container.clientWidth / 2 - (current.offsetLeft + current.offsetWidth / 2);
    setOffset(target);
  };
  useLayoutEffect(recenter, [currentRun]);
  useEffect(() => {
    window.addEventListener('resize', recenter);
    return () => window.removeEventListener('resize', recenter);
  });

  if (!currentRun) return null;

  const { nodes = [], currentRoomIndex, failedRun, rewards, openedRewards } = currentRun;
  const isBossPhase = !failedRun && currentRoomIndex === nodes.length;
  const runComplete = currentRoomIndex > nodes.length || failedRun;

  const thresholdIndex = progression?.thresholdIndex ?? 0;
  const accumulatedQither = progression?.accumulatedQither ?? 0;
  const thresholdCount = config.thresholdEvents.length;
  const newTotal = accumulatedQither + currentRun.progressQither;
  const willCrossThreshold =
    !failedRun &&
    thresholdIndex < thresholdCount &&
    newTotal >= getThresholdQither(thresholdIndex + 1);
  const delveLocation = locationMap[config.location];
  const output: ReactNode[] = [];

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i];
    const roomName = node.room.displayName;
    const icon = node.icon ?? stepEncounter;

    if (output.length > 0) {
      output.push(
        <KeyboardArrowRight
          key={`arrow-${i}`}
          aria-hidden="true"
          sx={{ alignSelf: 'center', strokeWidth: '1px' }}
          style={{
            stroke: getIconStroke(theme),
          }}
        />,
      );
    }

    const nodeCompleted = i < currentRoomIndex;
    const nodeFailed = failedRun && i >= currentRoomIndex;
    const nodeCurrent = !failedRun && i === currentRoomIndex;

    output.push(
      <Box
        key={node.room.id + i}
        ref={nodeCurrent ? currentRef : undefined}
        role="listitem"
        sx={{
          position: 'relative',
        }}
      >
        <GameTooltip provider={() => <DelveRunNodeTooltipBox node={node} />}>
          <Avatar
            src={icon}
            aria-label={t('{name}{status}', {
              name: t(roomName),
              status: nodeCompleted
                ? t(' - Completed')
                : nodeFailed
                  ? t(' - Failed')
                  : nodeCurrent
                    ? t(' - Current')
                    : t(' - Upcoming'),
            })}
            style={{
              filter: nodeCompleted || nodeFailed ? 'brightness(0.5)' : undefined,
            }}
          />
        </GameTooltip>
        <DelveNodeCountBadge count={node.count} />
        <IconOverlay completed={nodeCompleted} failed={nodeFailed} />
        {nodeCurrent && <CurrentArrow />}
      </Box>,
    );
  }

  // Boss node
  output.push(
    <KeyboardArrowRight
      key="arrow-boss"
      aria-hidden="true"
      sx={{ alignSelf: 'center', strokeWidth: '1px' }}
      style={{
        stroke: getIconStroke(theme),
      }}
    />,
  );
  const bossCompleted = !failedRun && currentRoomIndex > nodes.length;
  const bossIsFailed = failedRun;
  const bossCurrent = isBossPhase;
  output.push(
    <Box
      key="boss"
      ref={bossCurrent ? currentRef : undefined}
      role="listitem"
      sx={{
        position: 'relative',
      }}
    >
      <GameTooltip
        provider={() => (
          <DelveBossTooltipBox
            boss={config.boss}
            nodeRewards={currentRun.nodeRewards ?? []}
            intensityRewards={config.intensityRewards}
            claimedIntensityRewards={progression?.claimedIntensityRewards ?? 0}
            progressQither={currentRun.progressQither}
          />
        )}
      >
        <Avatar
          src={stepEncounterBoss}
          aria-label={t('{name}{status}', {
            name: t(config.boss.name),
            status: bossCompleted
              ? t(' - Completed')
              : bossIsFailed
                ? t(' - Failed')
                : bossCurrent
                  ? t(' - Current')
                  : t(' - Upcoming'),
          })}
          style={{
            filter: bossCompleted || bossIsFailed ? 'brightness(0.5)' : undefined,
          }}
        />
      </GameTooltip>
      <IconOverlay completed={bossCompleted} failed={bossIsFailed} />
      {bossCurrent && <CurrentArrow />}
    </Box>,
  );

  const pendingChestsEmpty = !currentRun.nodeRewards || currentRun.nodeRewards.length === 0;

  // Threshold node (only shown when this run will cross a threshold)
  if (willCrossThreshold) {
    const thresholdDone = runComplete && currentRun.thresholdEventPlayed;
    const thresholdCurrent = runComplete && !currentRun.thresholdEventPlayed && pendingChestsEmpty;
    output.push(
      <KeyboardArrowRight
        key="arrow-threshold"
        aria-hidden="true"
        sx={{ alignSelf: 'center', strokeWidth: '1px' }}
        style={{
          stroke: getIconStroke(theme),
        }}
      />,
    );
    output.push(
      <Box
        key="threshold"
        ref={thresholdCurrent ? currentRef : undefined}
        role="listitem"
        sx={{
          position: 'relative',
        }}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <Typography
                sx={{
                  fontSize: '200%',
                  fontWeight: 600,
                  color: 'rgba(232,212,160,0.9)',
                }}
              >
                {t('Vision')}
              </Typography>
              <TooltipLine>{t('A threshold has been crossed. Experience a vision.')}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Avatar
            src={delveLocation.icon}
            aria-label={t('Vision{status}', {
              status: thresholdDone
                ? t(' - Completed')
                : thresholdCurrent
                  ? t(' - Current')
                  : t(' - Upcoming'),
            })}
            style={{
              filter: thresholdDone ? 'brightness(0.5)' : undefined,
            }}
          />
        </GameTooltip>
        <IconOverlay completed={!!thresholdDone} failed={false} />
        {thresholdCurrent && <CurrentArrow />}
      </Box>,
    );
  }

  // Reward node
  const allRewardsOpened = allDelveRewardsCollected(rewards, openedRewards);
  const rewardCurrent = runComplete && !allRewardsOpened;
  const rewardCompleted = runComplete && allRewardsOpened;
  // Whether an earlier node already claimed the centred (current) position. If
  // not, the reward node falls back to being centred so the strip is never
  // left without an anchor.
  const earlierNodeCurrent =
    (!failedRun && currentRoomIndex < nodes.length) ||
    isBossPhase ||
    (willCrossThreshold && runComplete && !currentRun.thresholdEventPlayed && pendingChestsEmpty);
  output.push(
    <KeyboardArrowRight
      key="arrow-reward"
      aria-hidden="true"
      sx={{ alignSelf: 'center', strokeWidth: '1px' }}
      style={{
        stroke: getIconStroke(theme),
      }}
    />,
  );
  output.push(
    <Box
      key="reward"
      ref={rewardCurrent || !earlierNodeCurrent ? currentRef : undefined}
      role="listitem"
      sx={{
        position: 'relative',
      }}
    >
      <GameTooltip
        provider={() => (
          <GameTooltipBox>
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
                color: 'rgba(232,212,160,0.9)',
              }}
            >
              {t('Rewards')}
            </Typography>
            <TooltipLine>{t('Open your collected remnants and leave the delve.')}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        <Avatar
          src={stepReward}
          aria-label={t('Rewards{status}', {
            status: rewardCurrent
              ? t(' - Current')
              : rewardCompleted
                ? t(' - Completed')
                : t(' - Upcoming'),
          })}
          style={{
            filter: rewardCompleted ? 'brightness(0.5)' : undefined,
          }}
        />
      </GameTooltip>
      <IconOverlay completed={rewardCompleted} failed={false} />
      {rewardCurrent && <CurrentArrow />}
    </Box>,
  );

  return (
    <Box
      ref={containerRef}
      sx={{
        width: '100%',
        overflow: 'hidden',
        // Fade the strip out towards both edges of the dialog.
        maskImage:
          'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
      }}
    >
      <Box
        style={{
          transform: `translate3d(${offset}px, 0, 0)`,
        }}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          width: 'max-content',

          // Headroom so the xN count badges (which sit above the avatars) and the
          // current-node arrow (which sits below) aren't clipped by the strip's
          // overflow: hidden.
          pt: '14px',

          pb: '16px',
          transition: 'transform 0.5s ease-in-out',
        }}
      >
        {output}
      </Box>
    </Box>
  );
};
