import { Box, CircularProgress, Typography } from '@mui/material';
import React from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { GameButton } from '../../components/mui/GameButton';
import { GameDialog } from '../../components/game/GameDialog';
import { patreonRequiredTier } from '../../util/patreonMode';
import { t } from '../../util/translation';
import { PatreonAuth } from './usePatreonAuth';

export const PatreonLoginDialogs: React.FC<{ auth: PatreonAuth }> = ({ auth }) => {
  const playSfx = usePlaySfx();

  if (auth.patreonState === 'needs-login') {
    return (
      <GameDialog
        id="main-menu-login-required"
        showBackdrop
        width="sm"
        height="50vh"
        title={t('Login Required')}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 2,
            py: 2,
            height: '100%',
          }}
        >
          {auth.patreonError && (
            <Typography
              sx={{
                color: '#c94d1f',
                textAlign: 'center',
              }}
            >
              {auth.patreonError}
            </Typography>
          )}
          <Typography
            sx={{
              textAlign: 'center',
              color: '#b0a070',
            }}
          >
            {t(
              'This build requires the {tier} Patreon tier or above, or the equivalent Discord role. Connect an account to continue.',
              { tier: patreonRequiredTier },
            )}
          </Typography>
          <GameButton
            onClick={() => {
              void auth.handleConnectPatreon();
              playSfx('Confirm');
            }}
          >
            {t('Connect Patreon Account')}
          </GameButton>
          <GameButton
            onClick={() => {
              void auth.handleConnectDiscord();
              playSfx('Confirm');
            }}
          >
            {t('Connect Discord Account')}
          </GameButton>
          <GameButton
            onClick={() => {
              window.close();
            }}
          >
            {t('Quit')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  }

  if (auth.patreonState === 'logging-in') {
    return (
      <GameDialog
        id="main-menu-patreon-login"
        showBackdrop
        width="sm"
        height="50vh"
        title={t('Patreon Login')}
      >
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            gap: 2,
            py: 2,
          }}
        >
          <CircularProgress sx={{ color: 'goldenrod', alignSelf: 'center' }} />
          <Typography
            sx={{
              textAlign: 'center',
            }}
          >
            {t('Complete the login in your browser, then return here.')}
          </Typography>
          <GameButton
            onClick={() => {
              auth.cancelLogin();
              playSfx('Cancel');
            }}
            sx={{
              alignSelf: 'center',
            }}
          >
            {t('Cancel')}
          </GameButton>
        </Box>
      </GameDialog>
    );
  }

  return null;
};
