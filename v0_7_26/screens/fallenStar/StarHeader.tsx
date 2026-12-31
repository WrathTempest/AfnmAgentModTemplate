import React from 'react';
import { Box, Typography } from '@mui/material';
import { rarityToColour, rarityToTier } from '../../types';
import { FallenStarData } from '../../types/fallenStar';
import { t } from '../../util/translation';

interface StarHeaderProps {
  fallenStar: FallenStarData;
  difficultyTier: string;
}

export const StarHeader: React.FC<StarHeaderProps> = ({ fallenStar, difficultyTier }) => {
  return (
    <Box
      sx={{
        position: 'absolute',
        width: '100%',
        top: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pt: 2,
      }}
    >
      <Typography
        sx={{
          color: 'white',
          fontSize: '350%',
          fontFamily: 'fancyFont',
          fontWeight: 600,
          textShadow: '2px 2px 0px #000, -2px 2px 0px #000, 2px -2px 0px #000, -2px -2px 0px #000',
        }}
      >
        {fallenStar.chosenStar}
      </Typography>
      <Typography
        sx={{
          fontSize: '150%',
          color: 'rgba(235, 235, 235, 1)',
          mt: '-20px',
          textShadow: '1px 1px 0px #000, -1px 1px 0px #000, 1px -1px 0px #000, -1px -1px 0px #000',
        }}
      >
        {t('Reward Tier')}:{' '}
        <span style={{ color: rarityToColour[difficultyTier] }}>
          {t(rarityToTier[difficultyTier])}
        </span>
      </Typography>
    </Box>
  );
};
