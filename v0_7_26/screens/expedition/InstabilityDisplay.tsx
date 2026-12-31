import { Box, Typography } from '@mui/material';
import React from 'react';
import TutorialWrapper from '../../components/tutorial/TutorialWrapper';
import instabilityOverlayImg from '../../assets/ui/instabilityOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { getBarColor } from './mixRgbValues';
import { instabilityBarPercent } from '../../data/tutorial/tutorialIds';

export interface InstabilityDisplayProps {
  instability: number;
}

export const InstabilityDisplay: React.FC<InstabilityDisplayProps> = (props) => {
  const instabilityPercentage = props.instability / 100;
  const barColor = getBarColor(instabilityPercentage);
  return (
    <Box
      id="instability-bar"
      tabIndex={0}
      role="status"
      aria-live="polite"
      sx={{
        mr: '15px',
        width: '40px',
        height: '100%',
        minWidth: '40px',
        maxWidth: '40px',
        position: 'relative',
        overflow: 'visible',
        borderRadius: '16px',
      }}
    >
      <Box
        id="instability-relative"
        sx={{
          position: 'relative',
          height: '100%',
          background: 'rgb(24, 24, 24)',
          borderRadius: '16px',
        }}
      >
        <Box
          style={{
            background: barColor,
            height: Math.min(instabilityPercentage * 100, 98) + '%',
          }}
          sx={{
            width: '100%',
            position: 'absolute',
            bottom: 0,
            transition: 'height 0.5s linear',
            borderRight: '1px solid rgba(0,0,0,0.5)',
            overflow: 'hidden',
            filter: 'brightness(0.9)',
            borderBottomLeftRadius: '16px',
            borderBottomRightRadius: '16px',
          }}
        >
          {/* Sparkle animation */}
          {Array.from({ length: 16 }, (_, i) => (
            <Box
              key={i}
              style={{
                background: barColor,
                left: `${20 + (i % 5) * 15}%`,
                top: `${5 + i * 6}%`,
                animation: `sparkle-${i} ${3 + i * 0.3}s infinite ease-in-out`,
              }}
              sx={{
                position: 'absolute',
                width: '3px',
                height: '3px',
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
            id="image"
            style={{
              backgroundImage: `url(${safeUrlEncode(instabilityOverlayImg)})`,
            }}
            sx={{
              position: 'absolute',
              width: '100%',
              height: '100%',
              backgroundSize: 'auto 1080px',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '50% 50%',
              pointerEvents: 'none',
              mixBlendMode: 'overlay',
              zIndex: 5,
              borderBottomLeftRadius: '16px',
              borderBottomRightRadius: '16px',
            }}
          />
        </Box>
        {/* Percentage display circle at top of bar */}
        <TutorialWrapper elementId={instabilityBarPercent}>
          <Box
            sx={{
              position: 'absolute',
              width: '65px',
              height: '65px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              left: '50%',
              transform: 'translateX(-50%)',
              top: 0,
              transition: 'bottom 0.5s linear',
              background: 'rgb(32, 32, 32)',
              borderRadius: '50%',
              border: '5px outset rgb(97, 97, 97)',
              zIndex: 10,
            }}
          >
            <Typography
              sx={{
                color: 'white',
                fontWeight: 700,
                fontSize: '22px',
                mb: '-2px',

                textShadow:
                  '-0.5px 0.5px 0 #000, 0.5px 0.5px 0 #000, 0.5px -0.5px 0 #000, -0.5px -0.5px 0 #000',
              }}
            >
              {props.instability}%
            </Typography>
          </Box>
        </TutorialWrapper>
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            zIndex: 1,
            border: '5px outset rgb(97, 97, 97)',
            borderRadius: '16px',
          }}
        />
      </Box>
    </Box>
  );
};
export default React.memo(InstabilityDisplay);
