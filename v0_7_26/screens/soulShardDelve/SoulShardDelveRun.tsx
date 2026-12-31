import { Avatar, Badge, Box, Typography } from '@mui/material';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { BuffTooltip } from '../../components/tooltip/BuffTooltip';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { blessingMap } from '../../data/mysticalRegion/blessings/blessings';
import { getDelveRewardPool } from '../../data/soulShardDelve/rewardPools/allDelveRewardPools';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { buildDelveRoom } from '../../data/soulShardDelve/roomDefs/buildDelveRoom';
import { collectNodeReward } from '../../store/slices/soulShardDelveSlice';
import { getThresholdQither } from '../../types/soulShardDelve';
import type { AppDispatch, RootState } from '../../store';
import {
  PendingReward,
  SoulShardDelveConfig,
  SoulShardDelveRunState,
} from '../../types/soulShardDelve';
import { getRemnantGlowColour } from './remnantGlow';
import { withCombatBuffs } from '../../util/withCombatBuffs';
import { usePlayerCombatEntities } from '../../components/hooks/usePlayerCombatEntities';
import { getPlayerEntityCacheRevision } from '../../util/playerEntityCacheRevision';
import { t } from '../../util/translation';
import { summarizeRunBlessings } from '../../util/delveBlessingChoices';
import { ChestEntry, DelveChestOverlay } from './DelveChestOverlay';
import { DelveProgressComponent } from './DelveProgressComponent';
import { DelveBlessingStep } from './steps/DelveBlessingStep';
import { DelveCombatStep } from './steps/DelveCombatStep';
import { DelveCompletionStep } from './steps/DelveCompletionStep';
import { DelveCurseStep } from './steps/DelveCurseStep';
import { DelveEventStep } from './steps/DelveEventStep';
import { DelveRewardStep } from './steps/DelveRewardStep';
import { DelveThresholdStep } from './steps/DelveThresholdStep';

import bg from '../../assets/screens/soulShard/bg.jpg';

import stepReward from '../../assets/screens/soulShard/remnant.png';

interface Props {
  config: SoulShardDelveConfig;
  currentRun: SoulShardDelveRunState;
}

export const SoulShardDelveRun: React.FC<Props> = ({ config, currentRun }) => {
  const { getPlayerCombatEntity } = usePlayerCombatEntities();
  const dispatch = useDispatch<AppDispatch>();
  const delveKey = useSelector((state: RootState) => state.soulShardDelve.delveKey);
  const progression = useSelector((state: RootState) =>
    delveKey ? state.soulShardDelve.progression?.[delveKey] : undefined,
  );
  const {
    currentRoomIndex,
    currentStageIndex,
    nodes = [],
    failedRun,
    blessings,
    curses,
    rewards,
    openedRewards,
    nodeRewards,
  } = currentRun;

  const [pendingChests, setPendingChests] = useState<ChestEntry[]>([]);
  const chestIdRef = useRef(0);
  const pendingChestsRef = useRef<ChestEntry[]>([]);
  pendingChestsRef.current = pendingChests;
  const nodeRewardsQueued = useRef(false);

  const isBossPhase = !failedRun && currentRoomIndex === nodes.length;
  const isDone = currentRoomIndex > nodes.length || failedRun;

  const thresholdIndex = progression?.thresholdIndex ?? 0;
  const accumulatedQither = progression?.accumulatedQither ?? 0;
  const thresholdCount = config.thresholdEvents.length;
  const newTotal = accumulatedQither + currentRun.progressQither;
  const willCrossThreshold =
    !failedRun &&
    thresholdIndex < thresholdCount &&
    newTotal >= getThresholdQither(thresholdIndex + 1);

  // Queue node reward chests once when the boss is beaten
  useEffect(() => {
    if (isDone && !failedRun && nodeRewards.length > 0 && !nodeRewardsQueued.current) {
      nodeRewardsQueued.current = true;
      const newChests: ChestEntry[] = nodeRewards.map((reward) => ({
        id: chestIdRef.current++,
        reward,
        onCollect: () => dispatch(collectNodeReward()),
      }));
      setPendingChests((prev) => [...prev, ...newChests]);
    }
  }, [isDone, failedRun, nodeRewards, dispatch]);

  const onRewardReady = useCallback((reward: PendingReward, onCollect: () => void) => {
    const entry: ChestEntry = {
      id: chestIdRef.current++,
      reward,
      onCollect,
    };
    setPendingChests((prev) => [...prev, entry]);
  }, []);

  const handleCollectAll = useCallback(() => {
    pendingChestsRef.current.forEach((c) => c.onCollect());
    setPendingChests([]);
  }, []);

  const currentNode = !isDone && !isBossPhase ? nodes[currentRoomIndex] : undefined;
  const currentRoom = isBossPhase
    ? config.boss
    : currentNode
      ? buildDelveRoom(currentNode.room)
      : undefined;
  const currentStage = currentRoom?.stages[currentStageIndex];
  const stageCount = currentRoom?.stages.length ?? 1;
  const combatStrengthMult = currentNode?.combatStrengthMult ?? 1;

  const entityRevision = getPlayerEntityCacheRevision();
  const tooltipBlessings = useMemo(
    () =>
      Object.freeze(
        summarizeRunBlessings(blessings, blessingMap).map(({ blessing, stacks }) => ({
          ...blessing.buff,
          stacks,
        })),
      ),
    [blessings, entityRevision],
  );
  const createPlayerEntityForTooltip = () =>
    withCombatBuffs(getPlayerCombatEntity(), tooltipBlessings);

  const renderStep = () => {
    if (isDone && pendingChests.length === 0 && nodeRewards.length === 0) {
      if (willCrossThreshold && !currentRun.thresholdEventPlayed) {
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveThresholdStep config={config} />
          </Box>
        );
      }
      return (
        <Box
          sx={{
            position: 'relative',
            flexGrow: 1,
          }}
        >
          <DelveCompletionStep config={config} currentRun={currentRun} />
        </Box>
      );
    }

    if (isDone) return null;

    if (!currentStage) return null;

    switch (currentStage.kind) {
      case 'combat':
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveCombatStep
              stage={currentStage}
              config={config}
              currentRun={currentRun}
              combatStrengthMult={combatStrengthMult}
            />
          </Box>
        );
      case 'blessing':
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveBlessingStep
              stage={currentStage}
              currentRun={currentRun}
              stageCount={stageCount}
            />
          </Box>
        );
      case 'curse':
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveCurseStep stage={currentStage} currentRun={currentRun} stageCount={stageCount} />
          </Box>
        );
      case 'reward':
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveRewardStep
              key={`${currentRoomIndex}-${currentStageIndex}`}
              stage={currentStage}
              currentRun={currentRun}
              stageCount={stageCount}
              onRewardReady={onRewardReady}
            />
          </Box>
        );
      case 'event':
        return (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              gap: '100px',
              flexGrow: 1,
            }}
          >
            <DelveEventStep stage={currentStage} currentRun={currentRun} stageCount={stageCount} />
          </Box>
        );
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle, #2a2520, black)',
        }}
      >
        <Box
          component="img"
          src={bg}
          alt=""
          aria-hidden="true"
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            left: '0',
            top: '0',
            objectFit: 'cover',
            opacity: 0.6,
          }}
        />
      </Box>

      <Box
        sx={{
          flexGrow: 1,
          m: 1,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          zIndex: 1,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'center',
            width: '100%',
          }}
        >
          <Box
            role="list"
            aria-label={t('Delve Progress')}
            sx={{
              display: 'flex',
              justifyContent: 'center',
              mt: 9,
              width: '100%',
            }}
          >
            <DelveProgressComponent config={config} />
          </Box>
        </Box>

        {renderStep()}

        {pendingChests.length > 0 && (
          <DelveChestOverlay chests={pendingChests} onCollectAll={handleCollectAll} />
        )}

        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            role="region"
            aria-label={t('Active Blessings')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '200px',
              px: 2,
              py: 1,
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
                fontWeight: 600,
              }}
            >
              {t('Blessings')}
            </Typography>
            <Box
              role="list"
              sx={{
                display: 'grid',
                justifyContent: 'center',
                minHeight: '30px',
                gap: '5px',
                gridTemplateRows: 'repeat(3, 40px)',
                gridAutoFlow: 'column',
                gridAutoColumns: 'min-content',
                overflowX: 'auto',
                overflowY: 'hidden',
                maxWidth: '100%',
              }}
            >
              {summarizeRunBlessings(blessings, blessingMap).map(({ name, blessing, stacks }) => {
                return (
                  <GameTooltip
                    key={name}
                    provider={() => (
                      <BuffTooltip
                        buff={{
                          ...blessing.buff,
                          name: t('Blessing of {name}', {
                            name: t(blessing.buff.displayName ?? blessing.buff.name),
                          }),
                          colour: 'darkgreen',
                          stacks,
                        }}
                        entity={createPlayerEntityForTooltip()}
                      />
                    )}
                  >
                    <Box role="listitem">
                      <Badge
                        badgeContent={
                          <Box
                            sx={{
                              display: 'flex',
                              flexDirection: 'column',
                              justifyContent: 'center',
                              width: '16px',
                              height: '16px',
                              background: 'black',
                              color: 'white',
                              borderRadius: '50%',
                              p: 0.25,
                              marginTop: '-15px',
                              marginRight: '25px',
                            }}
                          >
                            <Typography
                              sx={{
                                textAlign: 'center',
                                fontSize: '90%',
                              }}
                            >
                              {stacks}
                            </Typography>
                          </Box>
                        }
                        anchorOrigin={{
                          vertical: 'bottom',
                          horizontal: 'right',
                        }}
                      >
                        <Avatar
                          src={blessing.buff.icon}
                          aria-label={t(
                            'Blessing of {name}, {stacks} [[{stacks} | 1 : stack | stacks]]',
                            {
                              name: t(blessing.buff.displayName ?? blessing.buff.name),
                              stacks,
                            },
                          )}
                          sx={{ background: 'darkgreen', border: '2px outset gold' }}
                        />
                      </Badge>
                    </Box>
                  </GameTooltip>
                );
              })}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            role="region"
            aria-label={t('Active Curses')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '200px',
              px: 2,
              py: 1,
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
                fontWeight: 600,
              }}
            >
              {t('Curses')}
            </Typography>
            <Box
              role="list"
              sx={{
                display: 'grid',
                justifyContent: 'center',
                minHeight: '30px',
                gap: '5px',
                gridTemplateRows: 'repeat(3, 40px)',
                gridAutoFlow: 'column',
                gridAutoColumns: 'min-content',
                overflowX: 'auto',
                overflowY: 'hidden',
                maxWidth: '100%',
              }}
            >
              {summarizeRunBlessings(curses, blessingMap).map(
                ({ name, blessing: curse, stacks }) => {
                  return (
                    <GameTooltip
                      key={name}
                      provider={() => (
                        <BuffTooltip
                          buff={{
                            ...curse.buff,
                            displayName: t('Curse of {name}', {
                              name: t(curse.buff.displayName ?? curse.buff.name),
                            }),
                            colour: 'darkred',
                            stacks,
                          }}
                          entity={createPlayerEntityForTooltip()}
                        />
                      )}
                    >
                      <Box role="listitem">
                        <Badge
                          badgeContent={
                            <Box
                              sx={{
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                width: '16px',
                                height: '16px',
                                background: 'black',
                                color: 'white',
                                borderRadius: '50%',
                                p: 0.25,
                                marginTop: '-15px',
                                marginRight: '25px',
                              }}
                            >
                              <Typography
                                sx={{
                                  textAlign: 'center',
                                  fontSize: '90%',
                                }}
                              >
                                {stacks}
                              </Typography>
                            </Box>
                          }
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                        >
                          <Avatar
                            src={curse.buff.icon}
                            aria-label={t(
                              'Curse of {name}, {stacks} [[{stacks} | 1 : stack | stacks]]',
                              {
                                name: t(curse.buff.displayName ?? curse.buff.name),
                                stacks,
                              },
                            )}
                            sx={{ background: 'darkred', border: '2px outset gold' }}
                          />
                        </Badge>
                      </Box>
                    </GameTooltip>
                  );
                },
              )}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Box
            role="region"
            aria-label={t('Earned Rewards')}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              width: '200px',
              px: 2,
              py: 1,
            }}
          >
            <Typography
              sx={{
                textAlign: 'center',
                fontSize: '120%',
                fontWeight: 600,
              }}
            >
              {t('Rewards')}
            </Typography>
            <Box
              role="list"
              sx={{
                display: 'grid',
                justifyContent: 'center',
                gap: '5px',
                gridTemplateRows: 'repeat(3, 40px)',
                gridAutoFlow: 'column',
                gridAutoColumns: 'min-content',
              }}
            >
              {rewards.map((reward, i) => {
                const pool = getDelveRewardPool(reward.pool);
                const glow = getRemnantGlowColour(reward.increasedRarity);
                const label = pool
                  ? t('Grants a <name>{pool}</name> remnant.', {
                      pool: t(pool.displayName),
                    })
                  : t('Grants a remnant.');
                return (
                  <GameTooltip
                    key={i}
                    provider={() => (
                      <GameTooltipBox>
                        <TooltipLine>{parseTooltipLine(label)}</TooltipLine>
                      </GameTooltipBox>
                    )}
                  >
                    <Box
                      role="listitem"
                      aria-label={label}
                      sx={{
                        position: 'relative',
                        animation: 'rewardArrive 0.35s cubic-bezier(0.34, 1.56, 0.64, 1) both',

                        '@keyframes rewardArrive': {
                          '0%': { transform: 'scale(0)', opacity: 0 },
                          '100%': { transform: 'scale(1)', opacity: 1 },
                        },
                      }}
                    >
                      <Avatar
                        src={stepReward}
                        aria-hidden="true"
                        style={{
                          filter: `drop-shadow(0 0 6px ${glow})`,
                        }}
                      />
                      {openedRewards[i] && (
                        <Box
                          sx={{
                            position: 'absolute',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            inset: 0,
                            pointerEvents: 'none',
                          }}
                        >
                          <Box
                            sx={{
                              width: '18px',
                              height: '18px',
                              borderRadius: '50%',
                              background: 'rgba(0,0,0,0.65)',
                              border: '1px solid gold',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: 'gold',
                              fontSize: '12px',
                              lineHeight: 1,
                            }}
                          >
                            ✓
                          </Box>
                        </Box>
                      )}
                    </Box>
                  </GameTooltip>
                );
              })}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};
