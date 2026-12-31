import { cssVariableStyle } from '../../util/inlineStyles';
import { ArrowRightAlt, SelfImprovement } from '@mui/icons-material';
import { Box, Typography, useTheme } from '@mui/material';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { formatNumber } from '../../util/formatNumber';
import { getMaxQi } from '../../util/getMaxQi';
import { getIconStroke } from '../../util/getIconStroke';
import { getMeditationAnimDuration } from './getMeditationAnimDuration';

interface MeditationAnimationProps {
  meditationAnimation: { startQi: number; endQi: number } | undefined;
  setMeditationAnimation: (animation: { startQi: number; endQi: number } | undefined) => void;
}

const MeditationAnimation: React.FC<MeditationAnimationProps> = ({
  meditationAnimation,
  setMeditationAnimation: _setMeditationAnimation,
}) => {
  const theme = useTheme();
  const player = useSelector((state: RootState) => state.player.player);

  if (!meditationAnimation) {
    return null;
  }

  const maxQi = getMaxQi(player.realm, player.realmProgress);
  const restoredDelta = meditationAnimation.endQi - meditationAnimation.startQi;
  const animDuration = getMeditationAnimDuration(restoredDelta, maxQi);

  return (
    <Box
      style={{
        animation: `resultFade ${animDuration}s forwards`,
      }}
      sx={{
        position: 'fixed',
        width: '100vw',
        height: '100vh',
        top: 0,
        left: 0,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.5)',
        zIndex: 99999999999,

        '@keyframes resultFade': {
          '0%, 100%': {
            opacity: 0,
          },
          '10%, 90%': {
            opacity: 1,
          },
        },
      }}
    >
      <SelfImprovement
        sx={{
          color: 'gold',
          alignSelf: 'center',
          strokeWidth: '0.1px',
          width: '150px',
          height: '150px',
        }}
        style={{
          stroke: getIconStroke(theme),
        }}
      />
      <Box
        sx={[
          {
            mt: 3,
            width: '50%',
            height: '25px',
            position: 'relative',
          },
          (theme) => ({
            background: theme.palette.mode === 'dark' ? '#3e2723' : 'darkgrey',
            overflow: 'hidden',
            borderRadius: '5px',
            alignSelf: 'center',
          }),
        ]}
      >
        <Box
          style={cssVariableStyle({
            width: (meditationAnimation.startQi / maxQi) * 100 + '%',
            '--afnm-meditationanimation-3-1': (meditationAnimation.startQi / maxQi) * 100 + '%',
            '--afnm-meditationanimation-3-2': (meditationAnimation.endQi / maxQi) * 100 + '%',
            animation: `fill ${animDuration}s forwards`,
          })}
          sx={{
            position: 'absolute',
            height: '100%',
            background: 'gold',
            borderRight: '1px solid black',

            '@keyframes fill': {
              '0%': {
                width: 'var(--afnm-meditationanimation-3-1)',
              },
              '100%': {
                width: 'var(--afnm-meditationanimation-3-2)',
              },
            },
          }}
        />
        <Box
          sx={[
            {
              position: 'absolute',
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
            },
            (theme) => ({
              border: theme.palette.mode === 'dark' ? '1px solid #8b5a2b' : '1px solid black',
              borderRadius: '5px',
            }),
          ]}
        >
          <Typography
            sx={{
              color: 'text.primary',
            }}
          >
            {formatNumber(meditationAnimation.startQi)}
          </Typography>
          <ArrowRightAlt sx={(theme) => ({ color: theme.palette.text.primary })} />
          <Typography
            sx={{
              color: 'text.primary',
            }}
          >
            {formatNumber(meditationAnimation.endQi)}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
};

export default MeditationAnimation;
