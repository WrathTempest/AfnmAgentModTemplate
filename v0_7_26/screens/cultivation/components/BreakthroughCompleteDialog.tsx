import { ArrowRightAlt } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { GameDialog } from '../../../components/game/GameDialog';
import { closeBreakthroughResult } from '../../../data/tutorial/tutorialIds';
import type { RootState } from '../../../store';
import {
  combatStatToDescription,
  combatStatToName,
  combatStatistics,
  craftingStatToDescription,
  craftingStatToName,
  craftingStatistics,
  percentageCombatStats,
  percentageCraftingStats,
  physicalStatToDescription,
  physicalStatToName,
  physicalStatistics,
  socialStatToDescription,
  socialStatToName,
} from '../../../types/stat';
import { Realm, realmToName, realmToTier } from '../../../types/realm';
import { getCraftingLoadoutLength } from '../../../util/getCraftingLoadoutLength';
import { getLifeSpan } from '../../../util/getLifespan';
import { getTechniqueSlots } from '../../../util/getTechniqueSlots';
import { StatRow } from './StatRow';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';
import { t } from '../../../util/translation';
import { PlayerEntity, CombatEntity, CraftingEntity } from '../../../types/entity';
import { RealmProgress } from '../../../types/realm';
import { getCurrentForgedStatName } from '../../../util/getMeridianEffects';
import { getEffectivePhysicalStats } from '../../../util/getEffectivePhysicalStats';

interface BreakthroughInfo {
  breakthroughName: string;
  playerBefore: PlayerEntity;
  playerAfter: PlayerEntity;
  realmBefore: Realm;
  realmAfter: Realm;
  progressBefore: RealmProgress;
  progressAfter: RealmProgress;
  combatBefore: CombatEntity;
  combatAfter: CombatEntity;
  craftingBefore: CraftingEntity;
  craftingAfter: CraftingEntity;
}

interface BreakthroughCompleteDialogProps {
  breakthroughComplete: BreakthroughInfo | undefined;
  doBreakthrough: boolean;
  onClose: () => void;
}

export const BreakthroughCompleteDialog: React.FC<BreakthroughCompleteDialogProps> = ({
  breakthroughComplete,
  doBreakthrough,
  onClose,
}) => {
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const [readyResult, setReadyResult] = useState<BreakthroughInfo | undefined>(undefined);

  useEffect(() => {
    if (!breakthroughComplete) return;
    const timer = setTimeout(() => setReadyResult(breakthroughComplete), 400);
    return () => clearTimeout(timer);
  }, [breakthroughComplete]);

  if (!breakthroughComplete || readyResult !== breakthroughComplete) {
    return null;
  }

  let animationIndex = 0;

  return (
    <GameDialog
      id="breakthrough-complete"
      onClose={onClose}
      showBackdrop
      width="md"
      closeElementId={closeBreakthroughResult}
      tutorialEnabled={!doBreakthrough}
      title={t('Breakthrough Complete')}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          mt: 2,
          overflowY: 'auto',
          overflowX: 'hidden',
          scrollbarWidth: 'none',
          '&::-webkit-scrollbar': { display: 'none' },
        }}
      >
        <Typography
          sx={{
            color: 'gold',
            textAlign: 'center',
            fontSize: '300%',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
            opacity: 0,
            animation: 'titleWashIn 1s ease-out forwards',

            '@keyframes titleWashIn': {
              '0%': {
                opacity: 0,
                transform: 'translateY(-20px) scale(0.9)',
                filter: 'blur(5px)',
              },
              '50%': {
                opacity: 1,
                transform: 'translateY(0) scale(1.05)',
                filter: 'blur(0px)',
              },
              '100%': {
                opacity: 1,
                transform: 'translateY(0) scale(1)',
                filter: 'blur(0px)',
              },
            },
          }}
        >
          {breakthroughComplete.breakthroughName}
        </Typography>
        <Typography
          sx={{
            textAlign: 'center',
            fontSize: '120%',
            display: 'flex',
            justifyContent: 'center',
            opacity: 0,
            animation: 'realmTransition 1s ease-out forwards',
            animationDelay: '0.5s',

            '@keyframes realmTransition': {
              '0%': {
                opacity: 0,
                transform: 'scale(0.8)',
              },
              '50%': {
                opacity: 1,
                color: 'gold',
                textShadow: '0 0 15px gold',
              },
              '100%': {
                opacity: 1,
                transform: 'scale(1)',
                color: 'inherit',
                textShadow: 'none',
              },
            },
          }}
        >
          {t(
            `${realmToName[breakthroughComplete.realmBefore]} (${realmToTier[breakthroughComplete.realmBefore]}) {progressBefore}`,
            {
              progressBefore: breakthroughComplete.progressBefore,
            },
          )}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              mx: 1,
            }}
          >
            <ArrowRightAlt />
          </Box>
          {t(
            `${realmToName[breakthroughComplete.realmAfter]} (${realmToTier[breakthroughComplete.realmAfter]}) {progressAfter}`,
            {
              progressAfter: breakthroughComplete.progressAfter,
            },
          )}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {physicalStatistics.map((e, _index) => (
                <StatRow
                  key={e}
                  tooltip={
                    <Typography
                      sx={{
                        fontSize: '100%',
                      }}
                    >
                      {parseTooltipLine(t(physicalStatToDescription[e]))}
                    </Typography>
                  }
                  name={t('{stat}:', {
                    stat: breakthrough.bodyForging?.forging?.forgedStats[e]
                      ? t(
                          getCurrentForgedStatName(
                            breakthrough,
                            e,
                            getEffectivePhysicalStats(
                              breakthroughComplete.playerAfter.physicalStats,
                              breakthrough,
                            )[e],
                          ),
                        )
                      : t(physicalStatToName[e], {}, 'physicalStat'),
                  })}
                  before={breakthroughComplete.playerBefore.physicalStats[e]}
                  after={breakthroughComplete.playerAfter.physicalStats[e]}
                  percent={false}
                  animationIndex={animationIndex++}
                />
              ))}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              <StatRow
                tooltip={
                  <Typography
                    sx={{
                      fontSize: '100%',
                    }}
                  >
                    {parseTooltipLine(t(socialStatToDescription.lifespan))}
                  </Typography>
                }
                name={t('{stat}:', {
                  stat: t(socialStatToName.lifespan, {}, 'socialStat'),
                })}
                before={getLifeSpan(breakthroughComplete.playerBefore, breakthrough)}
                after={getLifeSpan(breakthroughComplete.playerAfter, breakthrough)}
                percent={false}
                animationIndex={animationIndex++}
              />
              {['charisma', 'artefactslots', 'talismanslots', 'pillsPerRound']
                .filter(
                  (e) =>
                    (e !== 'artefactslots' && e !== 'talismanslots') ||
                    breakthroughComplete.playerAfter.socialStats[e] > 1,
                )
                .map((e) => (
                  <StatRow
                    key={e}
                    tooltip={
                      <Typography
                        sx={{
                          fontSize: '100%',
                        }}
                      >
                        {parseTooltipLine(t(socialStatToDescription[e]))}
                      </Typography>
                    }
                    name={t('{stat}:', {
                      stat: t(socialStatToName[e], {}, 'socialStat'),
                    })}
                    before={breakthroughComplete.playerBefore.socialStats[e]}
                    after={breakthroughComplete.playerAfter.socialStats[e]}
                    percent={false}
                    animationIndex={animationIndex++}
                  />
                ))}
              <StatRow
                tooltip={
                  <Typography
                    sx={{
                      fontSize: '100%',
                    }}
                  >
                    {t('The number of techniques that can be set into a stance.')}
                  </Typography>
                }
                name={t('Stance Length:')}
                before={getTechniqueSlots(breakthroughComplete.playerBefore.realm)}
                after={getTechniqueSlots(breakthroughComplete.playerAfter.realm)}
                percent={false}
                animationIndex={animationIndex++}
              />
              <StatRow
                tooltip={
                  <Typography
                    sx={{
                      fontSize: '100%',
                    }}
                  >
                    {t('The number of actions you can equip to use during crafting.')}
                  </Typography>
                }
                name={t('Crafting Loadout Length:')}
                before={getCraftingLoadoutLength(
                  breakthroughComplete.playerBefore.realm,
                  breakthroughComplete.playerBefore.socialStats.craftskill,
                )}
                after={getCraftingLoadoutLength(
                  breakthroughComplete.playerAfter.realm,
                  breakthroughComplete.playerAfter.socialStats.craftskill,
                )}
                percent={false}
                animationIndex={animationIndex++}
              />
            </Box>
          </Box>
        </Box>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
          }}
        >
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              style={{
                animationDelay: `${animationIndex * 0.05}s`,
              }}
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
                opacity: 0,
                animation: 'sectionHeaderWash 0.8s ease-out forwards',

                '@keyframes sectionHeaderWash': {
                  '0%': {
                    opacity: 0,
                    transform: 'translateY(-10px)',
                    color: 'gold',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'translateY(0)',
                    color: 'inherit',
                  },
                },
              }}
            >
              {t('Combat', {}, 'breakthrough')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {combatStatistics.map((e) => {
                const desc = combatStatToDescription[e];
                if (!desc || breakthroughComplete.combatAfter.stats[e] === 0) {
                  return null;
                }

                return (
                  <StatRow
                    key={e}
                    tooltip={
                      <Typography
                        sx={{
                          fontSize: '100%',
                        }}
                      >
                        {parseTooltipLine(t(desc))}
                      </Typography>
                    }
                    name={t('{stat}:', {
                      stat: t(combatStatToName[e], {}, 'combatStat'),
                    })}
                    before={breakthroughComplete.combatBefore.stats[e]}
                    after={breakthroughComplete.combatAfter.stats[e]}
                    percent={percentageCombatStats.has(e)}
                    animationIndex={animationIndex++}
                  />
                );
              })}
            </Box>
          </Box>
          <Box
            sx={{
              flexGrow: 1,
              minWidth: 0,
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Typography
              style={{
                animationDelay: `${animationIndex * 0.05}s`,
              }}
              sx={{
                fontWeight: 600,
                fontSize: '200%',
                textAlign: 'center',
                opacity: 0,
                animation: 'sectionHeaderWash 0.8s ease-out forwards',

                '@keyframes sectionHeaderWash': {
                  '0%': {
                    opacity: 0,
                    transform: 'translateY(-10px)',
                    color: 'gold',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'translateY(0)',
                    color: 'inherit',
                  },
                },
              }}
            >
              {t('Crafting', {}, 'breakthrough')}
            </Typography>
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {craftingStatistics.map((e) => {
                const desc = craftingStatToDescription[e];
                if (!desc || breakthroughComplete.craftingAfter.stats[e] === 0) {
                  return null;
                }

                return (
                  <StatRow
                    key={e}
                    tooltip={
                      <Typography
                        sx={{
                          fontSize: '100%',
                        }}
                      >
                        {parseTooltipLine(t(desc))}
                      </Typography>
                    }
                    name={t('{stat}:', {
                      stat: t(craftingStatToName[e], {}, 'craftingStat'),
                    })}
                    before={breakthroughComplete.craftingBefore.stats[e]}
                    after={breakthroughComplete.craftingAfter.stats[e]}
                    percent={percentageCraftingStats.has(e)}
                    animationIndex={animationIndex++}
                  />
                );
              })}
            </Box>
          </Box>
        </Box>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
      </Box>
    </GameDialog>
  );
};
