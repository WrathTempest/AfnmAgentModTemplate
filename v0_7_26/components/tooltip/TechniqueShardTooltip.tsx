import { Box, Typography } from '@mui/material';
import React from 'react';
import { realmToName, realmToTier } from '../../types/realm';
import { t } from '../../util/translation';
import { GameTooltipBox } from './GameTooltipBox';
import { ItemHeaderComponent } from './ItemHeaderComponent';
import type { TechniqueShardTooltipProps } from '../../types/components';

export const TechniqueShardTooltip: React.FC<TechniqueShardTooltipProps> = ({ item }) => {
  return (
    <GameTooltipBox>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <ItemHeaderComponent item={item} />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <Typography>{t(`${realmToName[item.realm]} (${realmToTier[item.realm]})`)}</Typography>
          <Box
            sx={{
              flexGrow: 1,
            }}
          />
          <Typography
            sx={{
              ml: 1,
            }}
          >
            {t('Technique Shard')}
          </Typography>
        </Box>
      </Box>
    </GameTooltipBox>
  );
};
