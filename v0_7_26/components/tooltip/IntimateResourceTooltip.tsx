import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { Avatar, Box, Typography } from '@mui/material';
import { t } from '../../util/translation';
import { TooltipLine } from './TooltipLine';
import { parseTooltipLine } from './tooltipUtils';
import { dualCultivationResourceInfo } from '../../data/dualCultivation/resources';
import type { IntimateResourceTooltipProps } from '../../types/components';

export const IntimateResourceTooltip: React.FC<IntimateResourceTooltipProps> = (props) => {
  const info = dualCultivationResourceInfo[props.resource];

  return (
    <GameTooltipBox isAux={props.aux}>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column"
        }}>
        <Box
          sx={{
            display: "flex",
            mb: 1
          }}>
          <Avatar
            sx={{
              width: '48px',
              height: '48px',
              mr: 1,
              border: '1px outset gold',
              background: 'rgb(50,50,50)',
            }}
            src={info.icon}
          />
          <Typography
            sx={{
              fontSize: "200%",
              fontWeight: 600
            }}>
            {t(info.name)}
          </Typography>
        </Box>

        <TooltipLine>{parseTooltipLine(t(info.tooltip))}</TooltipLine>

        <Box
          sx={{
            display: "flex",
            mt: 1
          }}>
          {props.value !== undefined && (
            <Typography>
              {t('{count} [[{count} | 1 : stack | stacks]]', { count: props.value })}
            </Typography>
          )}
          <Box sx={{
            flexGrow: 1
          }} />
          <Typography>{t('Intimate Resource')}</Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
