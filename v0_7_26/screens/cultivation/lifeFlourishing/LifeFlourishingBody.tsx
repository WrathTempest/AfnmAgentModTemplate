import { Box } from '@mui/material';

import starsImg from '../../../assets/ui/stars.png';
import glowImg from '../../../assets/ui/swirlingCore.png';

import { safeUrlEncode } from '../../../util/safeUrlEncode';
import TwinkleStars from '../../../components/effects/TwinkleStars';

export const LifeFlourishingBody: React.FC = () => {
  return (
    <Box
      sx={{
        flexGrow: 1,
        position: 'relative',
        overflow: 'hidden',
        background: 'black',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          top: 0,
          left: 0,
          borderRadius: '50%',
          border: '150px solid rgba(140, 0, 255, 1)',
          filter: 'blur(75px)',
          animation: 'bgpulse 10s infinite',
          '@keyframes bgpulse': {
            '0%': {
              transform: 'scale3d(0,0,1)',
              opacity: 0,
            },
            '70%': {
              opacity: 0.3,
            },
            '100%': {
              transform: 'scale3d(1.5,1.5,1)',
              opacity: 0,
            },
          },
        }}
      />
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(starsImg)})`,
        }}
        sx={{
          position: 'absolute',
          width: '150%',
          height: '150%',
          top: '-25%',
          left: '-25%',
          opacity: 0.6,
          backgroundSize: 'contain',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'center',

          '@keyframes starSpin': {
            '0%': { transform: 'rotate(0deg)' },
            '100%': { transform: 'rotate(360deg)' },
          },

          animation: 'starSpin 620s linear infinite',
          transformOrigin: '50% 50%',
        }}
      >
        <TwinkleStars count={200} size={4} />
      </Box>
      <Box
        sx={{
          alignSelf: 'center',
          position: 'relative',
        }}
      >
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(glowImg)})`,
          }}
          sx={{
            position: 'absolute',
            top: '-75px',
            left: '-75px',
            width: '150px',
            height: '150px',
            backgroundSize: 'contain',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: 'center',

            '@keyframes coreSpin': {
              '0%': { transform: 'rotate(0deg) scale(5)' },
              '100%': { transform: 'rotate(360deg) scale(5)' },
            },

            animation: 'coreSpin 20s linear infinite',
            transformOrigin: '50% 50%',
          }}
        />
      </Box>
    </Box>
  );
};
