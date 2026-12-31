import { Box, Typography } from '@mui/material';
import React from 'react';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import { qiPoolBar } from '../../data/tutorial/tutorialIds';
import barBorderImg from '../../assets/ui/qiPoolBar.png';
import barInsetImg from '../../assets/ui/qiPoolBarInset.png';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';

// Border positioning constants - adjust these to fit the bar inside the border image
const BORDER_OFFSET_X = 50;
const BORDER_OFFSET_Y = 50;
const BORDER_SCALE_X = 0.97;
const BORDER_SCALE_Y = 2.5;

// Inset positioning constants - adjust these to align the inset with the bar
const INSET_OFFSET_X = 50;
const INSET_OFFSET_Y = 50;
const INSET_SCALE_X = 1.295;
const INSET_SCALE_Y = 2.05;

interface QiPoolBarProps {
  poolRef: React.MutableRefObject<HTMLElement | undefined>;
  pool: number;
  maxpool: number;
  previewPool?: number;
  borderConfig?: {
    offsetX?: number;
    offsetY?: number;
    scaleX?: number;
    scaleY?: number;
  };
}

export const QiPoolBar: React.FC<QiPoolBarProps> = ({
  poolRef,
  pool,
  maxpool,
  previewPool,
  borderConfig,
}) => {
  // Calculate preview percentage
  const previewPercentage = previewPool !== undefined ? (previewPool / maxpool) * 100 : undefined;
  const hasPreview = previewPercentage !== undefined;
  const percentage = (pool / maxpool) * 100;

  // Default border configuration
  const {
    offsetX = BORDER_OFFSET_X,
    offsetY = BORDER_OFFSET_Y,
    scaleX = BORDER_SCALE_X,
    scaleY = BORDER_SCALE_Y,
  } = borderConfig || {};

  return (
    <TutorialWrapper elementId={qiPoolBar}>
      <Box
        id="qi-pool-bar"
        tabIndex={0}
        role="status"
        aria-live="polite"
        sx={{
          mt: 2,
          ml: 2,
          width: '560px',
          height: '30px',
          minHeight: '30px',
          maxHeight: '30px',
          position: 'relative',
          overflow: 'visible',
        }}
      >
        <Box
          data-tutorial-bounds
          sx={{ position: 'absolute', pointerEvents: 'none' }}
          style={{
            left: `${-100 + ((300 - 99.99 * scaleX) * offsetX) / 100}%`,
            width: `${99.99 * scaleX}%`,
            top: `${-150 + ((400 - 100 * scaleY) * offsetY) / 100}%`,
            height: `${100 * scaleY}%`,
          }}
        />
        {/* Border image overlay - positioned outside to extend beyond bar */}
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(barBorderImg)})`,
            backgroundSize: `${33.33 * scaleX}% ${25 * scaleY}%`,
            backgroundPosition: `${offsetX}% ${offsetY}%`,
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
        <Box
          ref={poolRef}
          sx={{
            position: 'relative',
            height: '100%',
            mx: 9,
          }}
        >
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              background: 'rgba(156, 156, 156, 1)',
            }}
          />
          {/* Preview bar that shows when hovering over a technique */}
          {hasPreview && previewPercentage > percentage && (
            <Box
              style={{
                width: previewPercentage + '%',
              }}
              sx={{
                height: '100%',
                position: 'absolute',
                background: '#b627e6',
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
              width: (pool / maxpool) * 100 + '%',
            }}
            sx={{
              height: '100%',
              position: 'absolute',
              background: 'grey',
              transition: 'width 1s linear',
              borderRight: '1px solid rgba(0,0,0,0.5)',
            }}
          />
          <Box
            style={{
              width: (pool / maxpool) * 100 + '%',
            }}
            sx={{
              height: '100%',
              position: 'absolute',
              background: 'linear-gradient(to right, #2e0969ff, #710a97ff)',
              transition: 'width 0.1s linear',
              borderRight: '1px solid rgba(0,0,0,0.5)',
              overflow: 'hidden',
            }}
          >
            {/* Sparkle animation */}
            {Array.from({ length: 16 }, (_, i) => (
              <Box
                key={i}
                style={{
                  left: `${5 + i * 6}%`,
                  top: `${20 + (i % 5) * 15}%`,
                  animation: `sparkle-${i} ${3 + i * 0.3}s infinite ease-in-out`,
                }}
                sx={{
                  position: 'absolute',
                  width: '3px',
                  height: '3px',
                  background: '#eaabffff',
                  borderRadius: '50%',
                  boxShadow: '0 0 6px rgba(239, 191, 255, 0.9)',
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

                  '@keyframes sparkle-8': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '45%': { opacity: 0.8, transform: 'scale(1.1)' },
                  },

                  '@keyframes sparkle-9': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '25%': { opacity: 0.5, transform: 'scale(0.9)' },
                  },

                  '@keyframes sparkle-10': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '65%': { opacity: 0.7, transform: 'scale(1.2)' },
                  },

                  '@keyframes sparkle-11': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '15%': { opacity: 0.6, transform: 'scale(1)' },
                  },

                  '@keyframes sparkle-12': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '75%': { opacity: 0.9, transform: 'scale(1.4)' },
                  },

                  '@keyframes sparkle-13': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '55%': { opacity: 0.4, transform: 'scale(0.8)' },
                  },

                  '@keyframes sparkle-14': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '85%': { opacity: 0.8, transform: 'scale(1.1)' },
                  },

                  '@keyframes sparkle-15': {
                    '0%, 100%': { opacity: 0, transform: 'scale(0.5)' },
                    '10%': { opacity: 0.7, transform: 'scale(1.3)' },
                  },
                }}
              />
            ))}
            {/* Energy overlay within filled bar only */}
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
                pointerEvents: 'none',
                mixBlendMode: 'overlay',
                zIndex: 5,
                opacity: 0.2,
              }}
            />
          </Box>
          {hasPreview && previewPercentage < percentage && (
            <Box
              style={{
                left: previewPercentage + '%',
                width: percentage - previewPercentage + '%',
              }}
              sx={{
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
            aria-label={t('Qi pool: {pool} out of {maxpool}', {
              pool,
              maxpool,
            })}
            sx={{
              display: 'flex',
              width: '100%',
              height: '100%',
              position: 'absolute',
              justifyContent: 'center',
              pt: '3px',
            }}
          >
            <Typography
              aria-hidden="true"
              sx={{
                color: 'white',
                fontWeight: 600,
                textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
              }}
            >
              {t('{pool} / {maxpool}', { pool, maxpool })}
            </Typography>
          </Box>
          <Box
            sx={{
              width: '100%',
              height: '100%',
              position: 'absolute',
              border: '1px solid black',
            }}
          />
          {/* Inset overlay to lighten the bar colors */}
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
              zIndex: 2,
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
              zIndex: 2,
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
              zIndex: 2,
              opacity: 1,
              filter: 'blur(3px)',
            }}
          />
        </Box>
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(barBorderImg)})`,
            backgroundSize: `${33.33 * scaleX}% ${25 * scaleY}%`,
            backgroundPosition: `${offsetX}% ${offsetY}%`,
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
      </Box>
    </TutorialWrapper>
  );
};

export default React.memo(QiPoolBar);
