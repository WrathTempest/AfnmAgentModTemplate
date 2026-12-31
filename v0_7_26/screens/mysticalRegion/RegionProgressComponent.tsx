import { KeyboardArrowRight, Done, Close, KeyboardArrowUp } from '@mui/icons-material';
import { Box, Avatar, useTheme } from '@mui/material';
import { ReactNode } from 'react';
import { GameTooltip } from '../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../components/tooltip/GameTooltipBox';
import { TooltipLine } from '../../components/tooltip/TooltipLine';
import { getIconStroke } from '../../util/getIconStroke';
import { t } from '../../util/translation';
import { getProgressDesc } from './getProgressDesc';
import { getStepImg } from './getStepImg';
import { RegionProgress, RootState } from '../../types';
import { useSelector } from 'react-redux';

interface RegionProgressComponentProps {
  regionProgress: RegionProgress[];
}

export const RegionProgressComponent: React.FC<RegionProgressComponentProps> = ({
  regionProgress,
}) => {
  const theme = useTheme();
  const region = useSelector((state: RootState) => state.mysticalRegion);

  const output: ReactNode[] = [];

  for (let i = 0; i < regionProgress.length; i++) {
    const progress = regionProgress[i];
    if (output.length > 0) {
      output.push(
        <KeyboardArrowRight
          aria-hidden="true"
          sx={{ alignSelf: 'center', strokeWidth: '1px' }}
          style={{
            stroke: getIconStroke(theme),
          }}
        />,
      );
    }

    output.push(
      <Box
        role="listitem"
        sx={{
          position: 'relative',
        }}
      >
        <GameTooltip
          provider={() => (
            <GameTooltipBox>
              <TooltipLine>{getProgressDesc(progress)}</TooltipLine>
            </GameTooltipBox>
          )}
        >
          <Avatar
            src={getStepImg(progress)}
            aria-label={t('{desc}{status}', {
              desc: getProgressDesc(progress),
              status:
                i < region.progressIndex
                  ? t(' - Completed')
                  : i === region.progressIndex
                    ? t(' - Current')
                    : t(' - Upcoming'),
            })}
            style={{
              filter:
                i < region.progressIndex || (region.failedRegion && i !== regionProgress.length - 1)
                  ? 'brightness(0.5)'
                  : undefined,
            }}
          />
        </GameTooltip>
        {i < region.progressIndex && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Done sx={{ color: 'lime', alignSelf: 'center' }} />
          </Box>
        )}
        {i >= region.progressIndex && region.failedRegion && i < regionProgress.length - 1 && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <Close sx={{ color: 'red', alignSelf: 'center' }} />
          </Box>
        )}
        {((i === region.progressIndex && !region.failedRegion) ||
          (region.failedRegion && i === regionProgress.length - 1)) && (
          <>
            <Box
              sx={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <KeyboardArrowUp
                sx={{
                  color: 'green',
                  width: '30px',
                  height: '30px',
                  transform: 'translate3d(0,50%,0)',
                  transformOrigin: 'top center',
                  animation: 'pulse 1s linear infinite',
                  '@keyframes pulse': {
                    '0%': {
                      transform: 'translate3d(0,50%,0) scale3d(1,1,1)',
                      opacity: 1,
                    },
                    '100%': {
                      transform: 'translate3d(0,50%,0) scale3d(1.5,1.5,1)',
                      opacity: 0,
                    },
                  },
                }}
              />
            </Box>
            <Box
              sx={{
                position: 'absolute',
                left: 0,
                bottom: 0,
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <KeyboardArrowUp
                sx={{
                  color: 'green',
                  transform: 'translate3d(0,50%,0)',
                  width: '30px',
                  height: '30px',
                }}
              />
            </Box>
          </>
        )}
      </Box>,
    );
  }

  return output;
};
