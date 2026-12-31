import { Box, Typography } from '@mui/material';
import React, { ReactNode } from 'react';
import { Rarity, rarityToColour, rarityToTier } from '../../../types/rarity';
import { GameTooltip } from '../../tooltip/GameTooltip';
import { ResponsiveTypography } from '../../mui/ResponsiveTypography';
import { expandTooltipTemplate, parseTooltipLine } from '../../tooltip/tooltipUtils';

export interface MasteryDisplayProps {
  rarity: Rarity;
  description: string;
  tooltipProvider: () => ReactNode;
  variables?: Map<string, string>;
  horizontalPadding?: string;
}

export const MasteryDisplay: React.FC<MasteryDisplayProps> = ({
  rarity,
  description,
  tooltipProvider,
  variables = new Map(),
  horizontalPadding = '50px',
}) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexGrow: 1,
        background: 'rgba(0,0,0,0.1)',
      }}
    >
      <Box
        style={{
          width: horizontalPadding,
          background: rarityToColour[rarity] + '80',
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          {rarityToTier[rarity]}
        </Typography>
      </Box>
      <GameTooltip provider={tooltipProvider}>
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            justifyContent: 'center',
            my: 1,
            overflow: 'hidden',
          }}
        >
          {/* ResponsiveTypography fills this box with inset: 0, which spans the padding box and
              ignores padding, so the vertical space has to be padding here and the horizontal
              inset has to be a margin. */}
          <Box
            sx={{
              flexGrow: 1,
              mx: '3px',
              py: 2,
              position: 'relative',
            }}
          >
            <ResponsiveTypography
              fontSize="120%"
              sx={{
                fontWeight: 600,
                textAlign: 'center',
                whiteSpace: 'nowrap',
              }}
            >
              {parseTooltipLine(expandTooltipTemplate(description, variables))}
            </ResponsiveTypography>
          </Box>
        </Box>
      </GameTooltip>
      <Box
        style={{
          width: horizontalPadding,
          background: rarityToColour[rarity] + '80',
        }}
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          height: '100%',
        }}
      >
        <Typography
          sx={{
            textAlign: 'center',
            fontWeight: 600,
          }}
        >
          {rarityToTier[rarity]}
        </Typography>
      </Box>
    </Box>
  );
};
