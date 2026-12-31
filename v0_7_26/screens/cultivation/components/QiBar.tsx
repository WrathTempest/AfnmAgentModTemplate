import { Box, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import TutorialWrapper from '../../../components/tutorial/TutorialWrapper';
import type { RootState } from '../../../store';
import { Realm, RealmProgress, realmToName, realmToTier } from '../../../types/realm';
import { formatNumber } from '../../../util/formatNumber';
import { getBreakthroughQi } from '../../../util/getMaxQi';
import { bottleneckBar } from '../../../data/tutorial/tutorialIds';
import { BottleneckBreakthroughButton } from './BottleneckBreakthroughButton';
import { t } from '../../../util/translation';
import { ResponsiveTypography } from '../../../components/mui/ResponsiveTypography';
import { BOTTLENECK_DURATION_MS, BOTTLENECK_DISSOLVE_MS } from './breakthroughShader';

interface QiBarProps {
  realm: Realm;
  nextRealm: Realm;
  hasRequiredQi: boolean;
  doBreakthrough: boolean;
  doBottleneckBreakthrough: boolean;
  bottleneckPresentation: boolean;
  onBottleneckBreakthrough: (tier: RealmProgress) => void;
}

export const QiBar: React.FC<QiBarProps> = ({
  realm,
  nextRealm,
  hasRequiredQi,
  doBreakthrough,
  doBottleneckBreakthrough,
  bottleneckPresentation,
  onBottleneckBreakthrough,
}) => {
  const player = useSelector((state: RootState) => state.player.player);

  // Calculate unified progress across the entire realm
  const getUnifiedProgress = () => {
    const currentProgress = player.realmProgress;
    const currentQi = player.qi;
    const requiredQi = getBreakthroughQi(realm, currentProgress);

    // Base progress for completed bottlenecks
    let baseProgress = 0;
    if (currentProgress === 'Middle' || currentProgress === 'Late') {
      baseProgress += 33.33; // Early completed
    }
    if (currentProgress === 'Late') {
      baseProgress += 33.33; // Middle completed
    }

    // Current section progress (0-33.33%) - cap at 33.33% to prevent overflow
    const currentSectionProgress = Math.min((currentQi / requiredQi) * 33.33, 33.33);

    // During breakthrough, drain completely
    if (doBreakthrough || doBottleneckBreakthrough) {
      return 0;
    }

    return Math.min(100, baseProgress + currentSectionProgress);
  };

  const unifiedProgress = getUnifiedProgress();

  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        mt: 5,
      }}
    >
      <TutorialWrapper elementId={bottleneckBar}>
        <Box
          sx={{
            width: '100%',
            position: 'relative',
            display: 'flex',
          }}
        >
          {/* Unified Qi Bar */}
          <Box
            sx={{
              width: '100%',
              height: '25px',
              position: 'relative',
              background: 'linear-gradient(135deg, rgba(139, 69, 19, 0.8), rgba(101, 67, 33, 0.8))',
              borderRadius: '15px',
              border: '2px inset #8B4513',
              boxShadow: 'inset 0 2px 5px rgba(0,0,0,0.3)',
            }}
          >
            {/* Progress Fill with Shimmer */}
            <Box
              sx={{
                position: 'absolute',
                height: '100%',
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%), linear-gradient(45deg, #FFD700, #FFA500, #FFD700, #FFFF99)',
                backgroundSize: '200% 100%, 100% 100%',
                backgroundPosition: '-200% 0, 0 0',
                borderRadius: '15px',
                transition: `width ${
                  doBottleneckBreakthrough
                    ? BOTTLENECK_DURATION_MS
                    : bottleneckPresentation
                      ? BOTTLENECK_DISSOLVE_MS
                      : 5000
                }ms`,
              }}
              style={{
                width: unifiedProgress + '%',
              }}
            />

            {/* Section Dividers */}
            <Box
              sx={{
                position: 'absolute',
                left: '33.33%',
                top: 0,
                bottom: 0,
                width: '2px',
                background: 'rgba(139, 69, 19, 0.6)',
              }}
            />
            <Box
              sx={{
                position: 'absolute',
                left: '66.66%',
                top: 0,
                bottom: 0,
                width: '2px',
                background: 'rgba(139, 69, 19, 0.6)',
              }}
            />

            {/* Qi Amount Display */}
            <Box
              sx={{
                display: 'flex',
                width: '100%',
                height: '100%',
                position: 'absolute',
                justifyContent: 'center',
                alignItems: 'center',
                pointerEvents: 'none',
              }}
            >
              <Typography
                sx={{
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '110%',
                  textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                }}
              >
                {t('{currentQi} / {maxQi}', {
                  currentQi: formatNumber(player.qi),
                  maxQi: formatNumber(getBreakthroughQi(realm, player.realmProgress)),
                })}
              </Typography>
            </Box>
          </Box>

          {/* Breakthrough Buttons */}
          {/* Middle Bottleneck Button - positioned at 33.33% */}
          <Box
            sx={{
              position: 'absolute',
              left: '33.33%',
              bottom: 0,
              transform: 'translateX(-50%)',
              zIndex: 20,
            }}
          >
            <BottleneckBreakthroughButton
              tier="Middle"
              keepVisible={bottleneckPresentation}
              realm={realm}
              hasRequiredQi={hasRequiredQi}
              doBottleneckBreakthrough={
                doBreakthrough || doBottleneckBreakthrough || bottleneckPresentation
              }
              onBottleneckBreakthrough={onBottleneckBreakthrough}
            />
          </Box>

          {/* Late Bottleneck Button - positioned at 66.66% */}
          <Box
            sx={{
              position: 'absolute',
              left: '66.66%',
              bottom: 0,
              transform: 'translateX(-50%)',
              zIndex: 20,
            }}
          >
            <BottleneckBreakthroughButton
              tier="Late"
              keepVisible={bottleneckPresentation}
              realm={realm}
              hasRequiredQi={hasRequiredQi}
              doBottleneckBreakthrough={
                doBreakthrough || doBottleneckBreakthrough || bottleneckPresentation
              }
              onBottleneckBreakthrough={onBottleneckBreakthrough}
            />
          </Box>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t(`${realmToName[realm]} (${realmToTier[realm]}) Early Bottleneck`)}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '75px',
                height: '75px',
                bottom: 0,
                left: -25,
                pointerEvents: 'all',
              }}
            >
              <Box
                sx={{
                  width: '100%',
                  height: '100%',

                  background: `
                    radial-gradient(
                      ellipse at center,
                      rgba(0, 0, 0, 0.98) 0%,
                      rgba(5, 5, 5, 0.95) 30%,
                      rgba(10, 10, 10, 0.93) 50%,
                      rgba(15, 15, 15, 0.91) 70%,
                      rgba(20, 20, 20, 0.9) 100%
                    ),
                    linear-gradient(180deg,
                      rgba(10, 10, 10, 0.95) 0%,
                      rgba(5, 5, 5, 0.97) 100%
                    )
                  `,

                  borderRadius: '50%',

                  boxShadow: `
                    inset 0 2px 4px rgba(0, 0, 0, 0.3),
                    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                    inset 2px 0 4px rgba(0, 0, 0, 0.2),
                    inset -2px 0 4px rgba(0, 0, 0, 0.2),
                    0 2px 4px rgba(0, 0, 0, 0.3),
                    0 0 12px rgba(212, 175, 55, 0.25)
                  `,

                  border: '2px outset goldenrod',
                  position: 'relative',
                  overflow: 'hidden',

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '3px',
                    left: '3px',
                    right: '3px',
                    bottom: '3px',
                    border: '1px solid rgba(212, 175, 55, 0.4)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  },
                }}
              >
                <ResponsiveTypography
                  multiline
                  sx={{
                    textAlign: 'center',
                    fontWeight: 600,
                    color: 'gold',
                    lineHeight: 0.9,

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t('Realm')}
                  <br />
                  {t(realmToTier[realm])}
                  <br />
                  {t('Early')}
                </ResponsiveTypography>
              </Box>
            </Box>
          </GameTooltip>
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '120%',
                  }}
                >
                  {t(`${realmToName[nextRealm]} (${realmToTier[nextRealm]}) Early Bottleneck`)}
                </Typography>
              </GameTooltipBox>
            )}
          >
            <Box
              sx={{
                position: 'absolute',
                width: '75px',
                height: '75px',
                bottom: 0,
                right: -20,
                pointerEvents: 'all',
              }}
            >
              <Box
                style={{
                  animation:
                    hasRequiredQi && player.realmProgress === 'Late'
                      ? 'ready 5s linear infinite'
                      : undefined,
                }}
                sx={{
                  width: '100%',
                  height: '100%',

                  background: `
                    radial-gradient(
                      ellipse at center,
                      rgba(0, 0, 0, 0.98) 0%,
                      rgba(5, 5, 5, 0.95) 30%,
                      rgba(10, 10, 10, 0.93) 50%,
                      rgba(15, 15, 15, 0.91) 70%,
                      rgba(20, 20, 20, 0.9) 100%
                    ),
                    linear-gradient(180deg,
                      rgba(10, 10, 10, 0.95) 0%,
                      rgba(5, 5, 5, 0.97) 100%
                    )
                  `,

                  borderRadius: '50%',

                  boxShadow: `
                    inset 0 2px 4px rgba(0, 0, 0, 0.3),
                    inset 0 -2px 4px rgba(0, 0, 0, 0.5),
                    inset 2px 0 4px rgba(0, 0, 0, 0.2),
                    inset -2px 0 4px rgba(0, 0, 0, 0.2),
                    0 2px 4px rgba(0, 0, 0, 0.3),
                    0 0 12px rgba(212, 175, 55, 0.25)
                  `,

                  border: '5px outset darkgrey',
                  position: 'relative',
                  overflow: 'hidden',

                  '@keyframes ready': {
                    '0%': {
                      border: '5px outset gold',
                    },
                    '50%': {
                      border: '5px outset #ad5700',
                    },
                    '100%': {
                      border: '5px outset gold',
                    },
                  },

                  '&::after': {
                    content: '""',
                    position: 'absolute',
                    top: '3px',
                    left: '3px',
                    right: '3px',
                    bottom: '3px',
                    border: '1px solid rgba(212, 175, 55, 0.4)',
                    borderRadius: '50%',
                    pointerEvents: 'none',
                  },
                }}
              >
                <ResponsiveTypography
                  multiline
                  sx={{
                    textAlign: 'center',
                    fontWeight: 600,
                    color: 'gold',
                    lineHeight: 0.9,

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                  }}
                >
                  {t('Realm')}
                  <br />
                  {t(realmToTier[nextRealm])}
                  <br />
                  {t('Early')}
                </ResponsiveTypography>
              </Box>
            </Box>
          </GameTooltip>
        </Box>
      </TutorialWrapper>
    </Box>
  );
};
