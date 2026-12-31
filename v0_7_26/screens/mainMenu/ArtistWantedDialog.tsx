import { Box, Link, Typography } from '@mui/material';
import React from 'react';
import discordLogo from '../../assets/discord_logo.svg';
import { GameDialog } from '../../components/game/GameDialog';
import { t } from '../../util/translation';
import { GoldDivider } from './goldGlow';
import { GOLD, GOLD_DEEP } from './menuPalette';

/** Section heading: small gold calligraphy over a hairline rule. */
const SectionHeading: React.FC<{ label: string }> = ({ label }) => (
  <Box
    sx={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      width: '100%'
    }}>
    <Typography
      style={{
        color: GOLD,
      }}
      sx={{
        fontFamily: "fancyFont",
        fontSize: "140%",
        letterSpacing: '0.12em',
        mb: '8px'
      }}>
      {label}
    </Typography>
    <GoldDivider width="45%" />
  </Box>
);

/** A single listed point, marked with a small gold lozenge. */
const Point: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <Box
    sx={{
      display: "flex",
      alignItems: "flex-start",
      gap: 1.5,
      width: '100%'
    }}>
    <Box
      sx={{
        flexShrink: 0,
        width: '6px',
        height: '6px',
        mt: '9px',
        transform: 'rotate(45deg)',
      }}
      style={{
        background: GOLD_DEEP,
        boxShadow: `0 0 6px ${GOLD_DEEP}`,
      }}
    />
    <Typography sx={{ lineHeight: 1.55 }}>{children}</Typography>
  </Box>
);

export const ArtistWantedDialog: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  return (
    <GameDialog
      id="main-menu-artist-wanted"
      onClose={onClose}
      showBackdrop
      width="md"
      height="80vh"
      removePad
      title={t('Artist Wanted')}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          flexGrow: 1,
          alignItems: "center",
          gap: 2,
          overflowY: 'auto',
          px: 5,
          pt: 6,
          pb: 4
        }}>
        <Typography
          sx={{
            textAlign: "center",
            lineHeight: 1.55
          }}>
          {t(
            'Ascend from Nine Mountains is looking to commission an artist. The focus will be first redrawing characters, then monsters, then backgrounds. Additionally marketing images, concept art, and more.',
          )}
        </Typography>

        <Box sx={{ height: '16px' }} />

        <SectionHeading label={t('Requirements')} />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: '100%'
          }}>
          <Point>{t('Able to speak and write in English.')}</Point>
          <Point>
            {t(
              'A portfolio of finished art. Ideally characters, fullbody and portrait, but showing range will also be helpful.',
            )}
          </Point>
          <Point>
            {t(
              'The ability to hold a consistent style, so characters / monsters / backgrounds all feel consistent.',
            )}
          </Point>
          <Point>
            {t(
              'An ability to time manage work remotely. We want someone who will consistently deliver, and work out loud to raise issues.',
            )}
          </Point>
          <Point>
            {t(
              'Comfort for working with / alongside AI. AI will still be a large part of the production, but used for less important aspects.',
            )}
          </Point>
        </Box>

        <Box sx={{ height: '16px' }} />

        <SectionHeading label={t('Expectations')} />
        <Box
          sx={{
            display: "flex",
            flexDirection: "column",
            gap: 1,
            width: '100%'
          }}>
          <Point>
            {t('This is paid commission work. Rates and scope are agreed before anything starts.')}
          </Point>
          <Point>
            {t(
              'The game is big. If we find someone reliable, we expect to maintain an ongoing long term relationship.',
            )}
          </Point>
          <Point>
            {t(
              'Audition will start with a paid test piece, so both sides can see whether the style fits before committing further.',
            )}
          </Point>
          <Point>
            {t(
              'Work will range from drawing fully new pieces, retouching / fixing AI generated ones, and anything in between.',
            )}
          </Point>
          <Point>
            {t(
              'You will be part of the dev team. Your name goes on the credits screen, and you have input in game direction.',
            )}
          </Point>
        </Box>

        <Box sx={{ height: '8px' }} />
        <GoldDivider width="60%" />
        <Box sx={{ height: '4px' }} />

        <Typography
          sx={{
            textAlign: "center",
            opacity: 0.85
          }}>
          {t(
            'If you are interested, or you know someone who might be, come and say hello on the Discord.',
          )}
        </Typography>

        <Link
          aria-label={t('Get in touch on Discord')}
          href={'https://discord.gg/gnyjqwxzC7'}
          target="_blank"
          rel="noreferrer"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            py: 1,
            px: 2.5,
            borderRadius: '4px',
            textDecoration: 'none',
            backgroundColor: '#5865F2',
            boxShadow: '0 2px 6px rgba(0, 0, 0, 0.5)',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease',
            '&:hover': {
              transform: 'translateY(-1px)',
              boxShadow: '0 4px 10px rgba(0, 0, 0, 0.6)',
              textDecoration: 'none',
            },
          }}
        >
          <Box component="img" src={discordLogo} sx={{ width: 26, height: 26 }} alt="" />
          <Typography sx={{ color: 'white', fontWeight: 700 }}>
            {t('Get in touch on Discord')}
          </Typography>
        </Link>
      </Box>
    </GameDialog>
  );
};
