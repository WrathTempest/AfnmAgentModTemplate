import React, { useState } from 'react';
import { Box, Typography } from '@mui/material';
import { GameDialog } from '../../../components/game/GameDialog';
import { GameButton } from '../../../components/mui/GameButton';
import { t } from '../../../util/translation';
import { parseTooltipLine } from '../../../components/tooltip/tooltipUtils';

import goldenCoreImg from '../../../assets/screens/cultivation/corePearl.png';

interface ShatterCoreConfirmDialogProps {
  /** Number of compressions currently forced into the core. Also the lifespan
   *  cost in years. */
  numCompressions: number;
  /** Player's current effective lifespan (including destiny bonuses). */
  lifespan: number;
  onConfirm: () => void;
  onClose: () => void;
}

export const ShatterCoreConfirmDialog: React.FC<ShatterCoreConfirmDialogProps> = ({
  numCompressions,
  lifespan,
  onConfirm,
  onClose,
}) => {
  const lifespanAfter = lifespan - numCompressions;
  const [finalConfirm, setFinalConfirm] = useState(false);

  return (
    <GameDialog
      id="shatter-core-confirm"
      showBackdrop
      onClose={onClose}
      width="sm"
      height="60vh"
      title={t('Shatter the Core')}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          flexGrow: 1,
          p: 3,
          gap: 3,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 3,
          }}
        >
          <Box
            component="img"
            src={goldenCoreImg}
            sx={{
              width: 112,
              height: 112,
              objectFit: 'contain',
            }}
          />
        </Box>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Typography
          sx={{
            fontSize: '120%',
            textAlign: 'center',
            px: 1,
          }}
        >
          {t(
            'Shattering your core undos all {num} of its compressions and clears every fragment of power you have extracted from the altars you have compressed at.',
            { num: numCompressions },
          )}
        </Typography>

        <Typography
          sx={{
            fontSize: '130%',
            textAlign: 'center',
            color: 'rgb(255, 94, 0)',
          }}
        >
          {parseTooltipLine(
            t('Costs <num>{years}</num> years of lifespan.', {
              years: numCompressions,
            }),
          )}
        </Typography>

        <Typography
          sx={{
            fontSize: '110%',
            textAlign: 'center',
            opacity: 0.85,
          }}
        >
          {parseTooltipLine(
            t('Lifespan <num>{before}</num> → <num>{after}</num>', {
              before: lifespan,
              after: lifespanAfter,
            }),
          )}
        </Typography>

        <Box
          sx={{
            flexGrow: 1,
          }}
        />

        <Box
          sx={{
            display: 'flex',
            gap: 4,
            mt: 1,
          }}
        >
          <GameButton fancyBorder onClick={() => setFinalConfirm(true)} sx={{ minWidth: 140 }}>
            {t('Shatter')}
          </GameButton>
        </Box>
      </Box>
      {finalConfirm && (
        <GameDialog
          id="shatter-core-final-confirm"
          showBackdrop
          onClose={() => setFinalConfirm(false)}
          width="sm"
          height="40vh"
          title={t('Are You Sure?')}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              flexGrow: 1,
              p: 3,
              gap: 2,
            }}
          >
            <Box
              sx={{
                flexGrow: 1,
              }}
            />

            <Typography
              sx={{
                fontSize: '140%',
                textAlign: 'center',
                color: 'rgb(255, 94, 0)',
              }}
            >
              {t('Are you sure you wish to shatter your core?')}
            </Typography>

            <Typography
              sx={{
                fontSize: '100%',
                textAlign: 'center',
                opacity: 0.85,
              }}
            >
              {t('This cannot be undone.')}
            </Typography>

            <Box
              sx={{
                flexGrow: 1,
              }}
            />

            <Box
              sx={{
                display: 'flex',
                gap: 4,
                mt: 1,
              }}
            >
              <GameButton onClick={() => setFinalConfirm(false)} sx={{ minWidth: 140 }}>
                {t('Cancel')}
              </GameButton>
              <GameButton
                fancyBorder
                onClick={() => {
                  setFinalConfirm(false);
                  onConfirm();
                  onClose();
                }}
                sx={{ minWidth: 140 }}
              >
                {t('Shatter')}
              </GameButton>
            </Box>
          </Box>
        </GameDialog>
      )}
    </GameDialog>
  );
};
