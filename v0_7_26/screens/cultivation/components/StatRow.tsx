import { Box, Typography, useTheme } from '@mui/material';
import React, { ReactNode } from 'react';
import { GameTooltip } from '../../../components/tooltip/GameTooltip';
import { GameTooltipBox } from '../../../components/tooltip/GameTooltipBox';
import { getAmountColor } from '../../../components/tooltip/colours';
import { formatNumber } from '../../../util/formatNumber';
import { ResponsiveTypography } from '../../../components/mui/ResponsiveTypography';
import { t } from '../../../util/translation';

interface Props {
  tooltip: ReactNode;
  name: ReactNode;
  before: number;
  after: number;
  percent: boolean;
  animationIndex?: number;
}

export const StatRow: React.FC<Props> = ({
  tooltip,
  name,
  before,
  after,
  percent,
  animationIndex,
}) => {
  const theme = useTheme();
  const diff = after - before;
  const delay = animationIndex !== undefined ? animationIndex * 0.05 : 0;

  return (
    <GameTooltip
      provider={() => (
        <GameTooltipBox>
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {tooltip}
          </Typography>
        </GameTooltipBox>
      )}
    >
      <Box
        style={{
          animationDelay: `${delay}s`,
        }}
        sx={{
          display: 'flex',
          width: '100%',
          opacity: 0,
          animation: `washIn 0.8s ease-out forwards`,

          '@keyframes washIn': {
            '0%': {
              opacity: 0,
              transform: 'translateY(-10px)',
              filter: 'blur(2px)',
            },
            '30%': {
              opacity: 1,
              color: 'gold',
              textShadow: '0 0 10px gold',
              filter: 'blur(0px)',
            },
            '100%': {
              opacity: 1,
              transform: 'translateY(0)',
              color: 'inherit',
              textShadow: 'none',
              filter: 'blur(0px)',
            },
          },
        }}
      >
        <Box
          sx={{
            width: '50%',
            position: 'relative',
            pr: 1,
          }}
        >
          <ResponsiveTypography
            fontSize="120%"
            noWrap
            sizeToContent
            sx={{
              textAlign: 'right',
            }}
          >
            {name}
          </ResponsiveTypography>
        </Box>
        <Box
          sx={{
            width: '50%',
            display: 'flex',
          }}
        >
          <Typography
            style={{
              color: getAmountColor(theme),
            }}
            sx={{
              fontSize: '120%',
              fontWeight: 600,
            }}
          >
            {formatNumber(after)}
            {percent ? t('%') : null}
          </Typography>
          {diff !== 0 && (
            <Typography
              style={{
                color: diff > 0 ? 'green' : 'red',
                animationDelay: `${delay + 0.4}s`,
              }}
              sx={{
                fontSize: '120%',
                fontWeight: 600,
                ml: 1,
                animation: `diffPulse 0.6s ease-out`,
                animationFillMode: 'backwards',

                '@keyframes diffPulse': {
                  '0%': {
                    opacity: 0,
                    transform: 'scale(1.5)',
                  },
                  '50%': {
                    opacity: 1,
                    transform: 'scale(1.1)',
                  },
                  '100%': {
                    opacity: 1,
                    transform: 'scale(1)',
                  },
                },
              }}
            >
              {diff > 0 ? t('+') + formatNumber(diff) : formatNumber(diff)}
              {percent ? t('%') : null}
            </Typography>
          )}
        </Box>
      </Box>
    </GameTooltip>
  );
};
