import { Box, Typography } from '@mui/material';
import { parseTooltipLine } from './tooltipUtils';
import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemTooltip } from './ItemTooltip';
import { TooltipLine } from './TooltipLine';
import { t } from '../../util/translation';
import type { ItemTooltipWithLocationProps } from '../../types/components';

export const ItemTooltipWithLocation: React.FC<ItemTooltipWithLocationProps> = ({
  item,
  location,
}) => {
  return (
    <>
      <ItemTooltip
        item={item}
        equipped={undefined}
        entity={undefined}
        craftingEntity={undefined}
        player={undefined}
      />
      <GameTooltipBox isAux={true}>
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Typography
            sx={{
              fontSize: '120%',
            }}
          >
            {t('How to acquire')}
          </Typography>
          <TooltipLine>{parseTooltipLine(t(location))}</TooltipLine>
        </Box>
      </GameTooltipBox>
    </>
  );
};
