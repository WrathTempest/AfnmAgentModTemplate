import { Box, Typography } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { TooltipAvoid } from '../../components/tooltip/TooltipAvoid';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { parseTooltipLine } from '../../components/tooltip/tooltipUtils';
import { t } from '../../util/translation';

import barBorderImg from '../../assets/ui/titledBarBorder.png';
import barInsetImg from '../../assets/ui/titledBarBorderInset.png';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';

import Crack from '../../assets/crack1.svg?react';
import { safeUrlEncode } from '../../util/safeUrlEncode';

// Border positioning constants - adjust these to fit the bar inside the border image
const BORDER_OFFSET_X = 50.05;
const BORDER_OFFSET_Y = 50;
const BORDER_SCALE_X = 0.903;
const BORDER_SCALE_Y = 2.5;
// The clear interior of titledBarBorder.png spans about 78.8% of the bar row.
const BAR_HORIZONTAL_INSET = '10.6%';

// Inset positioning constants - adjust these to align the inset with the bar
const INSET_OFFSET_X = 50;
const INSET_OFFSET_Y = 50;
const INSET_SCALE_X = 1.13;
const INSET_SCALE_Y = 2.05;

interface TitledBarProps {
  title?: string;
  contents: string;
  tooltip?: string;
  tooltipDisabled?: boolean;
  percentage: number;
  penalty?: number;
  previewPercentage?: number;
  height?: string;
  colour: string;
  elementId?: string;
  dontAvoid?: boolean;
  noBorder?: boolean;
  barRef?: React.MutableRefObject<HTMLElement | undefined>;
}

// Reusable component for the filled bar with gradient and sparkles
const FilledBar: React.FC<{
  width: string;
  colour: string;
  bonusNum: number;
  showSparkles?: boolean;
  energyOverlayY?: number;
}> = ({ width, colour, bonusNum, showSparkles = true, energyOverlayY }) => {
  return (
    <Box
      style={{
        width: width,
      }}
      sx={{
        height: '100%',
        position: 'absolute',
        transition: 'width 0.1s linear',
        borderRight: '1px solid rgba(0,0,0,0.5)',
        overflow: 'hidden',
      }}
    >
      {/* Base layer - bright center color */}
      <Box
        style={{
          background: colour,
          filter:
            bonusNum > 0
              ? `hue-rotate(${bonusNum * 10}deg) brightness(${1 + bonusNum * 0.1})`
              : undefined,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
        }}
      />
      {/* Dark saturated overlay distinguishes genuine overfill tiers. */}
      {bonusNum > 0 && (
        <Box
          style={{
            background: colour,
            filter: `hue-rotate(${bonusNum * 10}deg) brightness(${1 + bonusNum * 0.1}) brightness(0.3) saturate(2)`,
            maskImage: `radial-gradient(ellipse 200px 100px at ${(50 / parseFloat(width)) * 100}% 50%, transparent 0%, transparent 35%, black 100%)`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
          }}
        />
      )}
      {/* Sparkle animation */}
      {showSparkles &&
        Array.from({ length: 8 }, (_, i) => (
          <Box
            key={i}
            style={{
              background: colour,
              boxShadow: `0 0 6px ${colour}`,
              left: `${5 + i * 12}%`,
              top: `${20 + (i % 3) * 25}%`,
              animation: `sparkle-${i} ${3 + i * 0.4}s infinite ease-in-out`,
            }}
            sx={{
              position: 'absolute',
              width: '3px',
              height: '3px',
              borderRadius: '50%',
              filter: 'brightness(1.5) saturate(1.5)',
              opacity: 0,

              '@keyframes sparkle-0': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '50%': { opacity: 0.7, transform: 'scale(1)' },
              },

              '@keyframes sparkle-1': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '30%': { opacity: 0.6, transform: 'scale(1)' },
              },

              '@keyframes sparkle-2': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '60%': { opacity: 0.8, transform: 'scale(1.2)' },
              },

              '@keyframes sparkle-3': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '40%': { opacity: 0.5, transform: 'scale(0.8)' },
              },

              '@keyframes sparkle-4': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '70%': { opacity: 0.9, transform: 'scale(1.1)' },
              },

              '@keyframes sparkle-5': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '20%': { opacity: 0.4, transform: 'scale(0.9)' },
              },

              '@keyframes sparkle-6': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '80%': { opacity: 0.7, transform: 'scale(1)' },
              },

              '@keyframes sparkle-7': {
                '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                '35%': { opacity: 0.6, transform: 'scale(1.3)' },
              },
            }}
          />
        ))}
      {/* Energy overlay within filled bar only */}
      {energyOverlayY !== undefined && (
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
            backgroundPosition: `50% ${energyOverlayY}%`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundSize: '500px auto',
            backgroundRepeat: 'no-repeat',
            pointerEvents: 'none',
            mixBlendMode: 'overlay',
            zIndex: 5,
            opacity: 0.2,
          }}
        />
      )}
    </Box>
  );
};

const TitledBar: React.FC<TitledBarProps> = (props) => {
  const tutorialBlocksTooltip = useSelector((state: RootState) => {
    const step = state.tutorial.currentTutorial?.steps[state.tutorial.currentStep];
    return step?.kind === 'general' || step?.kind === 'describe';
  });
  let percentage = props.percentage % 100;
  if (props.percentage === 0 && props.percentage > 0) {
    percentage = 100;
  }
  const bonusNum = Math.floor(props.percentage / 100);

  // Generate random Y position based on title hash for consistency
  const getRandomYFromTitle = (title: string = '') => {
    let hash = 0;
    for (let i = 0; i < title.length; i++) {
      const char = title.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    // Use hash to generate Y position between 25% and 75%
    return 25 + (Math.abs(hash) % 50);
  };

  const energyOverlayY = getRandomYFromTitle(props.title);

  // Calculate preview percentage
  const hasPreview = props.previewPercentage !== undefined;
  let previewPercentage = 0;

  if (props.previewPercentage !== undefined) {
    // Calculate the preview percentage relative to the current bar (0-100 range)
    const rawPreviewPercentage = props.previewPercentage % 100;
    previewPercentage = Math.max(0, Math.min(rawPreviewPercentage, 100));
  }

  const contents = (
    <Box
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {props.title && (
        <Typography
          id="label"
          sx={{
            color: 'white',
            textAlign: 'center',
            fontWeight: 600,
            fontSize: '150%',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {props.title}
        </Typography>
      )}

      <TutorialWrapper elementId={props.elementId ?? ''}>
        <Box
          style={{
            height: props.height ?? '25px',
          }}
          sx={{
            width: '100%',
            position: 'relative',
            overflow: 'visible',
          }}
        >
          <Box
            data-tutorial-bounds
            sx={{ position: 'absolute', pointerEvents: 'none' }}
            style={{
              left: props.noBorder ? 0 : `${(100 - BORDER_SCALE_X * 100) / 2}%`,
              width: props.noBorder ? '100%' : `${BORDER_SCALE_X * 100}%`,
              top: props.noBorder ? 0 : `${(1 - BORDER_SCALE_Y) * 50}%`,
              height: props.noBorder ? '100%' : `${BORDER_SCALE_Y * 100}%`,
            }}
          />
          {/* Border image overlay - positioned outside to extend beyond bar */}
          {!props.noBorder && (
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(barBorderImg)})`,
                backgroundSize: `${33.33 * BORDER_SCALE_X}% ${25 * BORDER_SCALE_Y}%`,
                backgroundPosition: `${BORDER_OFFSET_X}% ${BORDER_OFFSET_Y}%`,
              }}
              sx={{
                position: 'absolute',
                width: '300%',
                height: '400%',
                top: '-150%',
                left: '-100%',
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none',
                zIndex: 1,
              }}
            />
          )}
          <Box
            ref={props.barRef}
            sx={{
              position: 'relative',
              height: '100%',
              mx: props.noBorder ? 0 : BAR_HORIZONTAL_INSET,
            }}
          >
            {/* Overfill background bar */}
            {bonusNum > 0 && (
              <FilledBar
                width="100%"
                colour={props.colour}
                bonusNum={bonusNum - 1}
                showSparkles={true}
                energyOverlayY={energyOverlayY}
              />
            )}
            {/* Default background */}
            {bonusNum === 0 && (
              <Box
                sx={{
                  width: '100%',
                  height: '100%',
                  position: 'absolute',
                  background: 'darkgrey',
                }}
              />
            )}
            {/* Preview bar that shows when hovering over a technique */}
            {hasPreview && previewPercentage > percentage && (
              <Box
                style={{
                  background: props.colour,
                  filter: `hue-rotate(${bonusNum * 10}deg) brightness(${1 + bonusNum * 0.1})`,
                }}
                sx={{
                  width: previewPercentage + '%',
                  height: '100%',
                  position: 'absolute',
                  opacity: 0.2,
                  borderRight: '1px solid rgba(0,0,0,0.5)',
                  animation: 'flash 1s infinite',

                  '@keyframes flash': {
                    '0%': { opacity: 0.15 },
                    '50%': { opacity: 0.3 },
                    '100%': { opacity: 0.15 },
                  },
                }}
              />
            )}
            <Box
              style={{
                width: percentage + '%',
              }}
              sx={{
                height: '100%',
                position: 'absolute',
                background: 'grey',
                transition: 'width 1s linear',
                borderRight: '1px solid rgba(0,0,0,0.5)',
              }}
            />
            {props.penalty !== undefined && (
              <Box
                style={{
                  width: props.penalty + '%',
                }}
                sx={{
                  height: '100%',
                  position: 'absolute',
                  right: 0,
                  background: '#525252',
                  transition: 'width 1s linear',
                  borderLeft: '1px solid rgba(0,0,0,0.5)',
                  overflow: 'hidden',
                }}
              >
                <Crack
                  style={{
                    position: 'absolute',
                    left: '-20',
                    top: '-20',
                    fill: '#b5b5b5',
                    opacity: 0.7,
                    width: 'calc(min(20vw, 20vh))',
                    height: 'calc(min(20vw, 20vh))',
                  }}
                />
                <Crack
                  style={{
                    position: 'absolute',
                    left: 'calc(min(20vw, 20vh) - 30px)',
                    top: '-20',
                    fill: '#b5b5b5',
                    opacity: 0.7,
                    width: 'calc(min(20vw, 20vh))',
                    height: 'calc(min(20vw, 20vh))',
                  }}
                />
              </Box>
            )}
            {/* Main filled bar */}
            <FilledBar
              width={percentage + '%'}
              colour={props.colour}
              bonusNum={bonusNum}
              showSparkles={true}
              energyOverlayY={energyOverlayY}
            />
            {hasPreview && previewPercentage < percentage && (
              <Box
                style={{
                  width: percentage - previewPercentage + '%',
                }}
                sx={{
                  left: previewPercentage + '%',
                  height: '100%',
                  position: 'absolute',
                  background: 'black',
                  opacity: 0.2,
                  borderRight: '1px solid rgba(0,0,0,0.5)',
                  borderLeft: '1px solid rgba(0,0,0,0.5)',
                  animation: 'flash 1s infinite',

                  '@keyframes flash': {
                    '0%': { opacity: 0.15 },
                    '50%': { opacity: 0.3 },
                    '100%': { opacity: 0.15 },
                  },
                }}
              />
            )}
            <Box
              aria-label={t('{title} {contents}', {
                title: props.title ?? '',
                contents: props.contents.replace('/', t(' out of ')),
              })}
              role="status"
              aria-live="polite"
              sx={{
                display: 'flex',
                width: '100%',
                height: '100%',
                position: 'absolute',
                justifyContent: 'center',
                mt: '1px',
              }}
            >
              {props.dontAvoid ? (
                <Typography
                  aria-hidden="true"
                  sx={{
                    color: 'white',
                    fontWeight: 600,

                    textShadow:
                      '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                    whiteSpace: 'break-spaces',
                  }}
                >
                  {props.contents}
                </Typography>
              ) : (
                <TooltipAvoid>
                  <Typography
                    aria-hidden="true"
                    sx={{
                      color: 'white',
                      fontWeight: 600,

                      textShadow:
                        '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',

                      whiteSpace: 'break-spaces',
                    }}
                  >
                    {props.contents}
                  </Typography>
                </TooltipAvoid>
              )}
            </Box>
            <Box
              sx={{
                width: '100%',
                height: '100%',
                position: 'absolute',
                border: '1px solid black',
              }}
            />
            {/* Inset overlay applied to entire bar */}
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(barInsetImg)})`,
                backgroundSize: `${100 * INSET_SCALE_X}% ${100 * INSET_SCALE_Y}%`,
                backgroundPosition: `${INSET_OFFSET_X}% ${INSET_OFFSET_Y}%`,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                zIndex: 3,
                opacity: 1,
              }}
            />
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(barInsetImg)})`,
                backgroundSize: `${100 * INSET_SCALE_X}% ${100 * INSET_SCALE_Y}%`,
                backgroundPosition: `${INSET_OFFSET_X}% ${INSET_OFFSET_Y}%`,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                zIndex: 3,
                opacity: 0.5,
              }}
            />
            <Box
              style={{
                backgroundImage: `url(${safeUrlEncode(barInsetImg)})`,
                backgroundSize: `${100 * INSET_SCALE_X}% ${100 * INSET_SCALE_Y}%`,
                backgroundPosition: `${INSET_OFFSET_X}% ${INSET_OFFSET_Y}%`,
              }}
              sx={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                backgroundRepeat: 'no-repeat',
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                filter: 'blur(3px)',
                zIndex: 3,
                opacity: 1,
              }}
            />
          </Box>
        </Box>
      </TutorialWrapper>
    </Box>
  );

  if (props.tooltip) {
    return (
      <GameTooltip
        disabled={props.tooltipDisabled || tutorialBlocksTooltip}
        provider={() => (
          <GameTooltipBox>
            <TooltipLine>{parseTooltipLine(props.tooltip!)}</TooltipLine>
          </GameTooltipBox>
        )}
      >
        {contents}
      </GameTooltip>
    );
  }

  return contents;
};
export const MemoTitledBar = React.memo(TitledBar);
