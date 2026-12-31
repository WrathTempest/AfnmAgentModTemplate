import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Avatar, Box, Typography } from '@mui/material';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { t } from '../../util/translation';
import type { AuctionResourceTooltipProps } from '../../types/components';

export const AuctionResourceTooltip: React.FC<AuctionResourceTooltipProps> = (props) => {
  return (
    <>
      <GameTooltipBox isAux={props.aux}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              mb: 1,
            }}
          >
            <Avatar
              sx={{
                width: '48px',
                height: '48px',
                mr: 1,
                border: '1px outset gold',
                background: 'rgb(50,50,50)',
              }}
              src={props.resource.icon}
            />
            <Typography
              sx={{
                fontSize: '200%',
                fontWeight: 600,
              }}
            >
              {t(props.resource.name)}
            </Typography>
          </Box>

          <TooltipLine>{parseTooltipLine(t(props.resource.tooltip))}</TooltipLine>

          <Box
            sx={{
              display: 'flex',
              mt: 1,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />
            <Typography>{t('Auction Resource')}</Typography>
          </Box>
        </Box>
      </GameTooltipBox>
    </>
  );
};
