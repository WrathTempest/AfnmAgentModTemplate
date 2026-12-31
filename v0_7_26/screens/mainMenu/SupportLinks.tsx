import { Box, Link } from '@mui/material';
import React from 'react';
import discordLogo from '../../assets/discord_logo.svg';
import patreonLogo from '../../assets/patreon_logo.svg';
import kofiLogo from '../../assets/kofi_logo.svg';
import { isDemoMode } from '../../util/demoMode';
import { useT } from '../../components/contexts/translation/useTranslation';

export const SupportLinks: React.FC = () => {
  const t = useT();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: '20px',
        '& a': {
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '40px',
          height: '40px',
          flexShrink: 0,
          border: '1px solid #e0be7a',
          borderRadius: '50%',
          background: 'var(--social-background)',
          boxShadow: '0 2px 4px #0006',
          textDecoration: 'none',
          transition: 'border-color 160ms, filter 160ms, box-shadow 160ms',
          '&:hover': {
            borderColor: '#ffe4a6',
            filter: 'brightness(1.12)',
            boxShadow: '0 2px 6px #0008',
          },
        },
      }}
    >
      <Link
        aria-label={t('Join the Discord')}
        href="https://discord.gg/gnyjqwxzC7"
        sx={{ '--social-background': '#5865F2' }}
        target="_blank"
        rel="noreferrer"
      >
        <Box
          component="img"
          src={discordLogo}
          alt=""
          sx={{ width: '26px', height: '26px', objectFit: 'contain' }}
        />
      </Link>
      {!isDemoMode && (
        <>
          <Link
            aria-label={t('Support on Patreon')}
            href="https://www.patreon.com/cw/Lyeeedar"
            sx={{ '--social-background': '#F76754' }}
            target="_blank"
            rel="noreferrer"
          >
            <Box
              component="img"
              src={patreonLogo}
              alt=""
              sx={{ width: '26px', height: '26px', objectFit: 'contain' }}
            />
          </Link>
          <Link
            aria-label={t('Support on Ko-fi')}
            href="https://ko-fi.com/lyeeedar"
            sx={{ '--social-background': '#29ABE0' }}
            target="_blank"
            rel="noreferrer"
          >
            <Box
              component="img"
              src={kofiLogo}
              alt=""
              sx={{ width: '26px', height: '26px', objectFit: 'contain' }}
            />
          </Link>
        </>
      )}
    </Box>
  );
};
