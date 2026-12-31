import { Box, Typography } from '@mui/material';
import React from 'react';
import { getDelveRewardRarity, getThresholdQither } from '../../types/soulShardDelve';
import { rarityToColour, rarityToTier } from '../../types/rarity';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { t } from '../../util/translation';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { delveProgressBar } from '../../data/tutorial/tutorialIds';

import energyOverlayImg from '../../assets/ui/energyOverlay.png';

interface DelveProgressBarProps {
  accumulatedQither: number;
  thresholdIndex: number;
  thresholdCount: number;
  isFullyComplete: boolean;
  configIcon: string;
  nodeQither: number;
}

export const DelveProgressBar: React.FC<DelveProgressBarProps> = ({
  accumulatedQither,
  thresholdIndex,
  thresholdCount,
  isFullyComplete,
  configIcon,
  nodeQither,
}) => {
  const segCount = thresholdCount;

  const segStart = thresholdIndex === 0 ? 0 : getThresholdQither(thresholdIndex);
  const segEnd = thresholdIndex < segCount ? getThresholdQither(thresholdIndex + 1) : segStart;
  const segProgress = segEnd > segStart ? (accumulatedQither - segStart) / (segEnd - segStart) : 1;
  const fillPercent = Math.min(
    100,
    ((thresholdIndex + Math.min(1, Math.max(0, segProgress))) / segCount) * 100,
  );

  const previewTotal = Math.min(accumulatedQither + nodeQither, segEnd);
  const previewSegProgress =
    segEnd > segStart ? (previewTotal - segStart) / (segEnd - segStart) : 1;
  const previewFillPercent = Math.min(
    100,
    ((thresholdIndex + Math.min(1, Math.max(0, previewSegProgress))) / segCount) * 100,
  );

  return (
    <TutorialWrapper elementId={delveProgressBar}>
      <Box
        sx={{
          zIndex: 500,
          pointerEvents: 'auto',
          px: '44px',
          pt: '10px',
          pb: '4px',
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
        }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <Box
          sx={{
            position: 'relative',
            height: '25px',
            mx: '18px',
          }}
        >
          {/* Track background */}
          <Box
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              background: '#080408',
              borderRadius: '13px',
              boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.8)',
            }}
          />

          {/* Preview fill */}
          {nodeQither > 0 && (
            <Box
              style={{
                width: previewFillPercent + '%',
              }}
              sx={{
                position: 'absolute',
                height: '100%',
                background: 'linear-gradient(90deg, #3a2800, #7a5500, #c8900a)',
                borderRadius: '13px',
                transition: 'width 0.4s ease-out',
                opacity: 0.45,
              }}
            />
          )}

          {/* Fill */}
          <Box
            style={{
              width: fillPercent + '%',
            }}
            sx={{
              position: 'absolute',
              height: '100%',
              background: 'linear-gradient(90deg, #3a2200, #8a5800, #c8920a)',
              borderRadius: '13px',
              transition: 'width 0.5s ease-out',
              overflow: 'hidden',
              boxShadow: '0 0 8px rgba(200,150,10,0.4)',
            }}
          >
            {/* Shimmer */}
            <Box
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',

                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.2) 50%, transparent 100%)',

                backgroundSize: '200% 100%',
              }}
            />
            {/* Energy overlay */}
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundSize: '500px auto',
                backgroundRepeat: 'no-repeat',
                backgroundPosition: '50% 50%',
                mixBlendMode: 'overlay',
                opacity: 0.3,
              }}
            />
            {/* Sparkles */}
            {Array.from({ length: 8 }, (_, si) => (
              <Box
                key={si}
                style={{
                  left: `${6 + si * 12}%`,
                  top: `${15 + (si % 3) * 25}%`,
                  animation: `afnm-delveprogressbar-8-animation-0 ${2.5 + si * 0.35}s infinite ease-in-out`,
                }}
                sx={{
                  position: 'absolute',
                  width: '3px',
                  height: '3px',
                  background: '#ffd060',
                  borderRadius: '50%',
                  boxShadow: '0 0 5px rgba(255,200,80,0.9)',
                  opacity: 0,

                  '@keyframes afnm-delveprogressbar-8-animation-0': {
                    '0%': { opacity: 0, transform: 'scale(0.5)' },
                    '50%': { opacity: 1, transform: 'scale(1.5)' },
                    '100%': { opacity: 0, transform: 'scale(0.5)' },
                  },
                }}
              />
            ))}
          </Box>

          {/* Current segment label */}
          {!isFullyComplete &&
            (() => {
              const segStartPct = (thresholdIndex / segCount) * 100;
              const segEndPct = ((thresholdIndex + 1) / segCount) * 100;
              const segMidPct = (segStartPct + segEndPct) / 2;
              return (
                <Box
                  style={{
                    left: segMidPct + '%',
                  }}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 6,
                    pointerEvents: 'none',
                  }}
                >
                  <Typography
                    sx={{
                      fontSize: '80%',
                      fontWeight: 600,
                      color: 'rgba(255,255,255,0.8)',

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
                    }}
                  >
                    {accumulatedQither}
                    {nodeQither > 0 && (
                      <Box component="span" sx={{ color: 'rgba(255,200,80,0.85)' }}>
                        {' '}
                        (+{nodeQither})
                      </Box>
                    )}{' '}
                    / {getThresholdQither(thresholdIndex + 1)}
                  </Typography>
                </Box>
              );
            })()}

          {/* Threshold circles */}
          {Array.from({ length: thresholdCount }, (_, i) => i).map((i) => {
            if (i === thresholdCount - 1) return null;
            const leftPct = ((i + 1) / segCount) * 100;
            const target = getThresholdQither(i + 1);
            const reached = accumulatedQither >= target;
            const { base, cap } = getDelveRewardRarity(i + 1);
            const prevTier = i === 0 ? 'Early' : i === 1 ? 'Middle' : 'Late';
            const newTier = i + 1 === 1 ? 'Middle' : 'Late';
            const raisesTier = prevTier !== newTier;
            return (
              <GameTooltip
                key={`th-${i}`}
                provider={() => (
                  <GameTooltipBox>
                    <Typography
                      sx={{
                        fontSize: '150%',
                        fontWeight: 600,
                      }}
                    >
                      {t('Delve Threshold')}
                    </Typography>
                    <TooltipLine>{t('Expands the fragmented soul pillar.')}</TooltipLine>
                    {raisesTier && (
                      <TooltipLine>
                        {t('Empowers the figments within to Life Flourishing {tier}.', {
                          tier: t(newTier),
                        })}
                      </TooltipLine>
                    )}

                    <TooltipLine>
                      <Box component="span">{t('Remnant rarity becomes:')}</Box>{' '}
                      <Box
                        component="span"
                        style={{
                          color: rarityToColour[base],
                        }}
                      >
                        {t(rarityToTier[base])}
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
                          color: rarityToColour[cap],
                        }}
                      >
                        {t(rarityToTier[cap])}
                      </Box>
                    </TooltipLine>
                  </GameTooltipBox>
                )}
              >
                <Box
                  style={{
                    background: reached
                      ? 'radial-gradient(circle, #ffd060 0%, #a06800 70%, #3a2200 100%)'
                      : 'radial-gradient(circle, #0e0c04 0%, #060500 100%)',
                    border: reached
                      ? '2px solid rgba(255,200,80,0.7)'
                      : '2px solid rgba(80,60,10,0.8)',
                    boxShadow: reached
                      ? '0 0 10px rgba(200,150,10,0.5), inset 0 0 6px rgba(255,210,80,0.3)'
                      : 'inset 0 1px 3px rgba(0,0,0,0.6)',
                    animation: reached ? 'thresholdGlow 3s ease-in-out infinite' : undefined,
                    left: leftPct + '%',
                  }}
                  sx={{
                    position: 'absolute',
                    top: '50%',
                    transform: 'translate(-50%, -50%)',
                    zIndex: 10,
                    width: 32,
                    height: 32,
                    borderRadius: '50%',

                    '@keyframes thresholdGlow': {
                      '0%': {
                        boxShadow:
                          '0 0 8px rgba(200,150,10,0.3), inset 0 0 4px rgba(255,210,80,0.2)',
                      },
                      '50%': {
                        boxShadow:
                          '0 0 14px rgba(200,150,10,0.6), inset 0 0 8px rgba(255,210,80,0.4)',
                      },
                      '100%': {
                        boxShadow:
                          '0 0 8px rgba(200,150,10,0.3), inset 0 0 4px rgba(255,210,80,0.2)',
                      },
                    },
                  }}
                />
              </GameTooltip>
            );
          })}

          {/* Start circle */}
          <Box
            sx={{
              position: 'absolute',
              left: 0,
              top: '50%',
              transform: 'translate(-50%, -50%)',
              zIndex: 10,
              width: 38,
              height: 38,
              borderRadius: '50%',
              background: 'radial-gradient(circle, #0e0c04 0%, #060500 100%)',
              border: '2px solid rgba(160,110,10,0.6)',
              boxShadow: '0 0 6px rgba(160,110,10,0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Box
              component="img"
              src={configIcon}
              sx={{
                width: '22px',
                height: '22px',
                objectFit: 'contain',
                filter: 'brightness(0.8) saturate(0.7)',
              }}
            />
          </Box>

          {/* End circle */}
          <GameTooltip
            provider={() => (
              <GameTooltipBox>
                <Typography
                  sx={{
                    fontSize: '150%',
                    fontWeight: 600,
                  }}
                >
                  {t('Delve Threshold')}
                </Typography>
                <TooltipLine>{t('See the final memories of this broken soul.')}</TooltipLine>
              </GameTooltipBox>
            )}
          >
            <Box
              style={{
                background: isFullyComplete
                  ? 'radial-gradient(circle, #ffe080 0%, #a06800 70%, #3a2200 100%)'
                  : 'radial-gradient(circle, #0e0c04 0%, #060500 100%)',
                border: isFullyComplete
                  ? '2px solid rgba(255,210,80,0.8)'
                  : '2px solid rgba(80,60,10,0.5)',
                boxShadow: isFullyComplete
                  ? '0 0 14px rgba(200,150,10,0.6)'
                  : 'inset 0 1px 3px rgba(0,0,0,0.6)',
                animation: isFullyComplete ? 'masteryPulse 2s ease-in-out infinite' : undefined,
              }}
              sx={{
                position: 'absolute',
                right: 0,
                top: '50%',
                transform: 'translate(50%, -50%)',
                zIndex: 10,
                width: 38,
                height: 38,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',

                '@keyframes masteryPulse': {
                  '0%': { boxShadow: '0 0 10px rgba(200,150,10,0.4)' },
                  '50%': { boxShadow: '0 0 20px rgba(200,150,10,0.8)' },
                  '100%': { boxShadow: '0 0 10px rgba(200,150,10,0.4)' },
                },
              }}
            >
              <Typography
                style={{
                  color: isFullyComplete ? 'rgba(255,240,180,0.95)' : 'rgba(130,90,10,0.4)',
                }}
                sx={{
                  fontFamily: 'fancyFont',
                  fontSize: '80%',
                  lineHeight: 1,
                }}
              >
                ✧
              </Typography>
            </Box>
          </GameTooltip>
        </Box>
      </Box>
    </TutorialWrapper>
  );
};
