import { Box, Typography } from '@mui/material';
import React, { useState } from 'react';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { useT } from '../../components/contexts/translation/useTranslation';
import { GameButton } from '../../components/mui/GameButton';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { ArtistWantedDialog } from './ArtistWantedDialog';

export const ArtistWantedNotice: React.FC = () => {
  const t = useT();
  const playSfx = usePlaySfx();
  const [showDetails, setShowDetails] = useState(false);

  return (
    <>
      <GameButton
        sx={{
          fontSize: '100%',
          width: '250px',
          padding: 0,
          border: 0,
          borderRadius: 0,
          background: 'none',
          boxShadow: '0 6px 18px #0008',
          overflow: 'visible',
          textTransform: 'none',
          textShadow: 'none',
          transform: 'rotate(-2deg)',
          transformOrigin: '50% 11px',
          transition: 'transform 180ms',
          '&:hover': {
            transform: 'rotate(1deg)',
            background: 'none',
            boxShadow: '0 6px 18px #0008',
            textShadow: 'none',
          },
          '&:active': { boxShadow: '0 6px 18px #0008' },
          '&::before, &::after': { display: 'none' },
        }}
        aria-label={t('Artist Wanted')}
        onClick={() => {
          setShowDetails(true);
          playSfx('Select');
        }}
      >
        <OldPaper
          as="span"
          elevation={0}
          sx={{
            display: 'block',
            width: '100%',
            padding: '26px 18px 16px',
            border: '1px solid #aa8749',
            borderRadius: '1px',
            backgroundColor: '#dbc18d',
            color: '#392717',
            boxShadow: 'inset 0 0 24px #82542155',
          }}
        >
          <Box
            component="span"
            aria-hidden="true"
            sx={{
              position: 'absolute',
              top: '6px',
              left: 'calc(50% - 5px)',
              width: '10px',
              height: '10px',
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 30%, #b9a987, #53452e 65%, #241b10)',
              boxShadow: '0 2px 3px #0008',
            }}
          />
          <Typography
            component="span"
            sx={{
              display: 'block',
              fontFamily: 'fancyFont, normalFont, langGlyphs, sans-serif',
              fontSize: '165%',
              lineHeight: 1.2,
            }}
          >
            {t('Artist Wanted')}
          </Typography>
          <Typography
            component="span"
            sx={{ display: 'block', padding: '12px 0', fontSize: '90%', lineHeight: 1.5 }}
          >
            {t(
              'We are looking to commission an artist! If you are interested, or know someone who might be, click here.',
            )}
          </Typography>
          <Typography
            component="span"
            sx={{
              display: 'block',
              borderTop: '1px solid #87602e88',
              paddingTop: '8px',
              fontFamily: 'fancyFont, normalFont, langGlyphs, sans-serif',
              fontSize: '100%',
            }}
          >
            {t('Learn More')}
          </Typography>
        </OldPaper>
      </GameButton>
      {showDetails && <ArtistWantedDialog onClose={() => setShowDetails(false)} />}
    </>
  );
};
