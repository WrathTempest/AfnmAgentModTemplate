import { cssVariableStyle } from '../../util/inlineStyles';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameDialog } from '../../components/game/GameDialog';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import {
  DelveRunNodeTooltipBox,
  DelveBossTooltipBox,
} from '../../components/tooltip/DelveVestigeTooltipSection';
import { DelveNodeCountBadge } from './DelveNodeCountBadge';
import { SoulShardDelveConfig, getDelveRewardRarity } from '../../types/soulShardDelve';
import { rarityToColour, rarityToTier } from '../../types/rarity';
import { t } from '../../util/translation';
import { DelveSimulationResult } from './soulShardDelveSimulation';
import { locationMap } from '../../data/locations/locations';

import dialogBg from '../../assets/screens/mysticalRegion/mysticRegionBg.png';
import bossPortal from '../../assets/screens/mysticalRegion/bossPortal.png';
import stepEncounterBoss from '../../assets/screens/mysticalRegion/stepEncounterBoss.png';
import stepEncounter from '../../assets/screens/mysticalRegion/stepEncounter.png';
import { RootState } from '../../store';
import { useSelector } from 'react-redux';
import { getYearElement } from '../../util/getYearElement';
import { elementToName } from '../../types';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';

interface DelveEnterDialogProps {
  pendingSimResult: DelveSimulationResult;
  config: SoulShardDelveConfig;
  thresholdIndex: number;
  claimedIntensityRewards: number;
  onClose: () => void;
  onConfirm: () => void;
}

export const DelveEnterDialog: React.FC<DelveEnterDialogProps> = ({
  pendingSimResult,
  config,
  thresholdIndex,
  claimedIntensityRewards,
  onClose,
  onConfirm,
}) => {
  const player = useSelector((state: RootState) => state.player.player);
  const calendar = useSelector((state: RootState) => state.calendar);
  const playSfx = usePlaySfx();

  const delveDuration = 30 + thresholdIndex * 10;
  const difficultyPct = Math.round((pendingSimResult.difficultyMultiplier - 1) * 100);
  const realmProgress =
    thresholdIndex === 0 ? t('Early') : thresholdIndex === 1 ? t('Middle') : t('Late');

  const rewardRarity = getDelveRewardRarity(thresholdIndex);

  // Project the calendar date the delve will complete on. The dive takes
  // delveDuration in-world days; combine with the current (year, month, day)
  // using the same "absolute day" formula the encounter seed uses, then split
  // back out. Months have 30 days, years have 12 months of 30 = 360 days.
  const currentAbsDay =
    (calendar.year - 1066) * 360 + (calendar.month - 1) * 30 + (calendar.day - 1);
  const exitAbsDay = currentAbsDay + delveDuration;
  const exitYear = Math.floor(exitAbsDay / 360) + 1066;
  const exitMonth = (Math.floor(exitAbsDay / 30) % 12) + 1;
  const exitDay = (exitAbsDay % 30) + 1;

  const delveLocation = locationMap[config.location];

  return (
    <GameDialog
      id="delve-enter"
      title={t('Enter Delve')}
      onClose={onClose}
      showBackdrop
      borderType="mystic"
      removePad
      width="md"
      height="480px"
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse at center, #1a1520 0%, #0a0810 100%)',
        }}
      >
        <Box
          component="img"
          src={dialogBg}
          alt=""
          aria-hidden="true"
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            left: '0',
            top: '0',
            objectFit: 'cover',
            opacity: 0.3,
            mixBlendMode: 'screen',
          }}
        />

        <Box
          sx={{
            display: 'flex',
            flexGrow: 1,
            zIndex: 1,
          }}
        >
          {/* Left column */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              width: '160px',
              flexShrink: 0,
              py: 2,
              pl: 2.5,
              pr: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.75,

                textShadow:
                  '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 4px rgba(0,0,0,0.6)',
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Total Qither')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                    color: 'rgba(232,212,160,0.9)',
                  }}
                >
                  {pendingSimResult.totalQither}
                </Typography>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Enemy Strength')}
                </Typography>
                <Typography
                  style={{
                    color: difficultyPct > 0 ? 'rgba(255,140,140,0.9)' : 'rgba(232,212,160,0.9)',
                  }}
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                  }}
                >
                  {difficultyPct > 0 ? `+${difficultyPct}%` : t('Base')}
                </Typography>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Difficulty')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                    color: 'rgba(232,212,160,0.9)',
                  }}
                >
                  {realmProgress}
                </Typography>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Reward Rarity')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '135%',
                    lineHeight: 1.1,
                  }}
                >
                  <Box
                    component="span"
                    style={{
                      color: rarityToColour[rewardRarity.base],
                    }}
                  >
                    {t(rarityToTier[rewardRarity.base])}
                  </Box>
                  <Box
                    component="span"
                    sx={{
                      color: 'rgba(255,255,255,0.5)',
                    }}
                  >
                    {' → '}
                  </Box>
                  <Box
                    component="span"
                    style={{
                      color: rarityToColour[rewardRarity.cap],
                    }}
                  >
                    {t(rarityToTier[rewardRarity.cap])}
                  </Box>
                </Typography>
              </Box>
            </Box>
          </Box>

          {/* Center column: Portal */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              flexGrow: 1,
              position: 'relative',
            }}
          >
            <Typography
              sx={{
                fontFamily: 'fancyFont',
                fontSize: '130%',
                color: 'rgba(200,180,255,0.85)',
                textShadow: '0 0 16px rgba(180,140,255,0.5)',
                position: 'absolute',
                top: 16,
              }}
            >
              {t(delveLocation.displayName ?? delveLocation.name)}
            </Typography>

            <Box
              sx={{
                position: 'absolute',
                width: 320,
                height: 320,
                borderRadius: '50%',
                background: 'radial-gradient(circle, rgba(140,80,220,0.15) 0%, transparent 70%)',
                filter: 'blur(20px)',
                animation: 'portalBreath 4s ease-in-out infinite',

                '@keyframes portalBreath': {
                  '0%, 100%': { opacity: 0.6, transform: 'scale(0.95)' },
                  '50%': { opacity: 1, transform: 'scale(1.05)' },
                },
              }}
            />

            <Box
              role="button"
              tabIndex={0}
              onClick={() => {
                if (player.injured) {
                  return;
                }

                playSfx('BreakthroughItemRemove');
                onConfirm();
              }}
              onKeyDown={(e) => {
                e.preventDefault();
                if (player.injured) {
                  return;
                }

                if (e.key === 'Enter' || e.key === ' ') {
                  playSfx('BreakthroughItemRemove');
                  onConfirm();
                }
              }}
              onMouseEnter={() => playSfx('Hover')}
              sx={{
                position: 'relative',
                transition: 'transform 0.2s ease',
                '&:hover': { transform: 'var(--afnm-delveenterdialog-24-0)' },
                '&:active': { transform: 'scale(1.02)' },
              }}
              style={cssVariableStyle({
                '--afnm-delveenterdialog-24-0': player.injured ? undefined : 'scale(1.08)',
                filter: player.injured ? 'grayscale(30%) brightness(70%)' : undefined,
                cursor: player.injured ? undefined : 'pointer',
              })}
            >
              <Box
                component="img"
                src={bossPortal}
                alt={t('Enter the Delve')}
                sx={{
                  width: 220,
                  height: 220,
                  objectFit: 'contain',
                  animation: 'portalSpin 90s linear infinite',
                  '@keyframes portalSpin': {
                    '0%': { transform: 'rotate(0deg)' },
                    '100%': { transform: 'rotate(360deg)' },
                  },
                  filter: 'drop-shadow(0 0 20px rgba(160,100,255,0.4))',
                }}
              />
              <Typography
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '300%',
                  color: 'rgba(232,212,160,0.95)',
                  textAlign: 'center',
                  position: 'absolute',
                  top: '50%',
                  left: '50%',
                  transform: 'translate(-50%, -50%)',

                  textShadow:
                    '-2px -2px 0 #000, 2px -2px 0 #000, -2px 2px 0 #000, 2px 2px 0 #000, 0 0 16px rgba(200,150,255,0.8), 0 0 32px rgba(160,100,255,0.5)',

                  pointerEvents: 'none',
                  lineHeight: '25px',
                }}
              >
                {t('Enter')}
                {player.injured && (
                  <>
                    <br />
                    <span style={{ fontSize: '50%', opacity: 0.8 }}>{t('(Injured)')}</span>
                  </>
                )}
              </Typography>
            </Box>
          </Box>

          {/* Right column */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              width: '160px',
              flexShrink: 0,
              py: 2,
              pr: 2.5,
              pl: 1,
            }}
          >
            <Box
              sx={{
                display: 'flex',
                flexDirection: 'column',
                gap: 1.75,

                textShadow:
                  '-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000, 0 0 4px rgba(0,0,0,0.6)',
              }}
            >
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Vestiges')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                    color: 'rgba(232,212,160,0.9)',
                  }}
                >
                  {pendingSimResult.vestigeCount}
                </Typography>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Duration')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '170%',
                    lineHeight: 1,
                    color: 'rgba(232,212,160,0.9)',
                  }}
                >
                  {t('{days} [[{days} | 1 : day | days]]', {
                    days: delveDuration,
                  })}
                </Typography>
              </Box>
              <Box>
                <Typography
                  sx={{
                    fontSize: '90%',
                    color: 'rgba(255,255,255,0.4)',
                  }}
                >
                  {t('Returns')}
                </Typography>
                <Typography
                  sx={{
                    fontFamily: 'fancyFont',
                    fontSize: '125%',
                    lineHeight: 1.1,
                    color: 'rgba(232,212,160,0.9)',
                  }}
                >
                  {parseTooltipLine(
                    t(
                      `Day <num>{day}</num> · Year <num>{year}</num> of <name>${elementToName[getYearElement(exitYear)]}</name> Month <num>{month}</num>`,
                      {
                        day: exitDay,
                        year: String(exitYear),
                        month: exitMonth,
                      },
                    ),
                  )}
                </Typography>
              </Box>
            </Box>
          </Box>
        </Box>

        {/* Path strip */}
        <Box
          sx={{
            zIndex: 1,
            borderTop: '1px solid rgba(255,255,255,0.06)',
            background: 'rgba(0,0,0,0.25)',
            px: 3,
            mx: 2,
            mb: 1,
            py: 1.5,
            minHeight: 64,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflowX: 'auto',
            maskImage:
              'linear-gradient(to right, transparent 0, #000 48px, #000 calc(100% - 48px), transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0, #000 48px, #000 calc(100% - 48px), transparent 100%)',
          }}
          role="list"
          aria-label={t('Delve Path')}
        >
          <Box
            sx={{
              width: '64px',
              minWidth: '64px',
            }}
          />
          {pendingSimResult.vestigeCount === 0 ? (
            <Typography
              sx={{
                color: 'rgba(255,200,100,0.4)',
                fontSize: '80%',
                fontStyle: 'italic',
              }}
            >
              {t('No shards placed. You will face the figment directly.')}
            </Typography>
          ) : (
            <>
              {pendingSimResult.nodes.map((node, idx) => {
                const icon = node.icon ?? stepEncounter;
                return (
                  <React.Fragment key={node.room.id + idx}>
                    {idx > 0 && (
                      <Box
                        sx={{
                          width: '28px',
                          height: '2px',
                          flexShrink: 0,
                          background: 'rgba(255,255,255,0.2)',
                        }}
                      />
                    )}
                    <GameTooltip provider={() => <DelveRunNodeTooltipBox node={node} />}>
                      <Box
                        role="listitem"
                        sx={{
                          position: 'relative',
                          width: 48,
                          height: 48,
                          flexShrink: 0,
                          borderRadius: '50%',
                          border: '2px solid rgba(180,140,255,0.6)',
                          background: 'rgba(80,40,120,0.4)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          cursor: 'default',
                          boxShadow: '0 0 6px rgba(180,140,255,0.25)',
                        }}
                      >
                        <Box
                          component="img"
                          src={icon}
                          alt=""
                          sx={{
                            width: '70%',
                            height: '70%',
                            objectFit: 'contain',
                            opacity: 1,
                            filter: 'drop-shadow(0 0 4px rgba(180,140,255,0.6))',
                          }}
                        />
                        <DelveNodeCountBadge count={node.count} />
                      </Box>
                    </GameTooltip>
                  </React.Fragment>
                );
              })}

              <Box
                sx={{
                  width: '28px',
                  height: '2px',
                  flexShrink: 0,
                  background: 'rgba(255,255,255,0.08)',
                }}
              />
              <GameTooltip
                provider={() => (
                  <DelveBossTooltipBox
                    boss={config.boss}
                    nodeRewards={pendingSimResult.nodeRewards}
                    intensityRewards={config.intensityRewards}
                    claimedIntensityRewards={claimedIntensityRewards}
                    progressQither={pendingSimResult.totalQither}
                  />
                )}
              >
                <Box
                  role="listitem"
                  sx={{
                    position: 'relative',
                    width: 52,
                    height: 52,
                    flexShrink: 0,
                    borderRadius: '50%',
                    border: '2px solid rgba(200,50,70,0.7)',
                    background: 'rgba(120,20,40,0.4)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    cursor: 'default',
                    boxShadow: '0 0 8px rgba(200,40,60,0.3)',
                  }}
                >
                  <Box
                    component="img"
                    src={stepEncounterBoss}
                    alt=""
                    sx={{
                      width: '70%',
                      height: '70%',
                      objectFit: 'contain',
                      opacity: 1,
                      filter: 'drop-shadow(0 0 5px rgba(200,40,60,0.7))',
                    }}
                  />
                </Box>
              </GameTooltip>
            </>
          )}
        </Box>
      </Box>
    </GameDialog>
  );
};
