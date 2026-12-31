import { Box, Typography } from '@mui/material';
import { ShoppingCart } from '@mui/icons-material';
import React from 'react';
import { t } from '../../util/translation';
import { GameButton } from '../mui/GameButton';

export const DemoLockedOverlay: React.FC = () => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        pb: 2,
        px: 3,
        background: 'rgba(0, 0, 0, 0.85)',
        border: '2px solid rgba(212, 175, 55, 0.6)',
        borderRadius: '8px',
        boxShadow: '0 0 20px rgba(212, 175, 55, 0.15)',
      }}
    >
      <Typography
        sx={{
          color: 'gold',
          textAlign: 'center',
          fontSize: '300%',
          fontFamily: 'fancyFont',
          fontWeight: 600,
          textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
        }}
      >
        {t('Demo Locked')}
      </Typography>
      <Typography
        sx={{
          color: 'white',
          textAlign: 'center',
          fontSize: '100%',
          maxWidth: '300px',
          mt: '-10px',
        }}
      >
        {t(
          'Available in the full version of the game. Your demo save will automatically transfer over.',
        )}
      </Typography>
      <GameButton
        fancyBorder
        onClick={() => {
          window.open('https://store.steampowered.com/app/3992260', '_blank');
        }}
        sx={{
          mt: 2,
          background: `
                                linear-gradient(135deg,
                                  rgba(120, 80, 0, 0.95) 0%,
                                  rgba(180, 130, 20, 0.95) 50%,
                                  rgba(120, 80, 0, 0.95) 100%
                                )
                              `,
          border: '2px solid #ffd700',
          boxShadow: '0 0 12px rgba(255, 215, 0, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.2)',
          color: '#fff',
          fontWeight: 700,
          '&:hover': {
            background: `
                                  linear-gradient(135deg,
                                    rgba(150, 100, 10, 0.95) 0%,
                                    rgba(210, 160, 40, 0.95) 50%,
                                    rgba(150, 100, 10, 0.95) 100%
                                  )
                                `,
            boxShadow: '0 0 20px rgba(255, 215, 0, 0.6), inset 0 1px 2px rgba(255, 255, 255, 0.3)',
          },
        }}
      >
        <ShoppingCart sx={{ mr: 1, fontSize: '120%' }} />
        {t('Buy the Full Game')}
      </GameButton>
    </Box>
  );
};
