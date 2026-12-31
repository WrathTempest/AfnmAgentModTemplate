import { ShoppingCart } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React, { useContext, useEffect } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import { realms } from '../../types/realm';
import { demoMaxRealm, isDemoMode } from '../../util/demoMode';
import { t } from '../../util/translation';
import { usePlaySfx } from '../audio/usePlaySfx';
import { GameButton } from '../mui/GameButton';
import { GameDialog } from './GameDialog';
import { ClearSaveContext } from '../contexts/saves/SaveRouterData';

interface DemoCompleteDialogProps {
  /** When false, the dialog stays hidden even if the demo cap has been passed.
   *  Used on the cultivation screen so the breakthrough summary can be read first. */
  enabled?: boolean;
}

export const DemoCompleteDialog: React.FC<DemoCompleteDialogProps> = ({ enabled = true }) => {
  const player = useSelector((state: RootState) => state.player.player);
  const playSfx = usePlaySfx();
  const clearSave = useContext(ClearSaveContext);

  const passedCap =
    isDemoMode &&
    demoMaxRealm !== undefined &&
    realms.indexOf(player.realm) > realms.indexOf(demoMaxRealm);

  const show = passedCap && enabled;

  useEffect(() => {
    if (show) {
      playSfx('ChangeTab');
    }
  }, [show]);

  if (!show) {
    return null;
  }

  return (
    <GameDialog
      id="demo-complete"
      showBackdrop
      width="sm"
      height="50vh"
      title={t('Demo Complete')}
      onClose={() => {
        clearSave.clearSave();
        playSfx('Confirm');
      }}
    >
      <Box
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          px: 3,
          pb: 3,
          mt: 4,
          gap: 2,
        }}
      >
        <Typography
          sx={{
            color: 'gold',
            fontSize: '220%',
            fontWeight: 600,
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {t('Thank You for Playing!')}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Typography
          sx={{
            fontSize: '120%',
          }}
        >
          {t(
            'You have reached the end of the demo, but there is so much more to cultivate beyond this point. New realms, techniques, locations, recipes, characters, and stories await in the full game.',
          )}
        </Typography>
        <Typography
          sx={{
            fontSize: '110%',
          }}
        >
          {t(
            'Your demo save will automatically transfer over, so you can pick up right where you left off.',
          )}
        </Typography>
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <GameButton
          fancyBorder
          onClick={() => {
            window.open('https://store.steampowered.com/app/3992260', '_blank');
          }}
          sx={{
            mt: 1,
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
              boxShadow:
                '0 0 20px rgba(255, 215, 0, 0.6), inset 0 1px 2px rgba(255, 255, 255, 0.3)',
            },
          }}
        >
          <ShoppingCart sx={{ mr: 1, fontSize: '120%' }} />
          {t('Buy the Full Game')}
        </GameButton>
      </Box>
    </GameDialog>
  );
};
