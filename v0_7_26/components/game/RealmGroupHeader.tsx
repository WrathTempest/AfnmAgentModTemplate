import React from 'react';
import { Box, Typography } from '@mui/material';
import { Realm } from '../../types/realm';
import { realmToName, realmToTier } from '../../types/realm';
import { getSeparatorBackground } from '../../util/getSeparatorBackground';
import { t } from '../../util/translation';

interface RealmGroupHeaderProps {
  realm?: Realm;
  title?: string;
  compact?: boolean;
}

export const RealmGroupHeader: React.FC<RealmGroupHeaderProps> = ({ realm, title, compact }) => {
  const realmLabel = realm ? t(`${realmToName[realm]} (${realmToTier[realm]})`) : undefined;
  const label = title ?? realmLabel;

  if (!label) {
    return null;
  }

  return (
    <Box
      sx={(theme) => ({
        display: 'flex',
        alignItems: 'center',
        position: 'sticky',
        top: 0,
        zIndex: compact ? 10 : 1,
        py: compact ? 0.75 : 0.5,
        borderRadius: 0,
        background: compact
          ? 'linear-gradient(90deg, #12130f, #151610)'
          : getSeparatorBackground(theme),
        mx: compact ? 0 : 2,
      })}
    >
      <Box
        sx={{
          flexGrow: 1,
          height: compact ? '1px' : '2px',
          mx: compact ? 0 : 5,
          background: compact
            ? 'linear-gradient(to right, transparent, #ad975b70)'
            : `linear-gradient(
            to right,
            transparent 0%,
            rgba(212, 175, 55, 0.2) 10%,
            rgba(212, 175, 55, 0.4) 25%,
            rgba(212, 175, 55, 0.6) 40%,
            #d4af37 50%,
            rgba(212, 175, 55, 0.6) 60%,
            rgba(212, 175, 55, 0.4) 75%,
            rgba(212, 175, 55, 0.2) 90%,
            transparent 100%
          )`,
        }}
      />
      <Typography
        sx={{
          fontSize: '90%',
          fontWeight: 600,
          opacity: compact ? 1 : 0.8,
          ...(compact && { color: '#c9bc96', letterSpacing: '0.02em' }),
          flexShrink: 0,
          px: 1,
        }}
      >
        {label}
      </Typography>
      <Box
        sx={{
          flexGrow: 1,
          height: compact ? '1px' : '2px',
          mx: compact ? 0 : 5,
          background: compact
            ? 'linear-gradient(to left, transparent, #ad975b70)'
            : `linear-gradient(
            to left,
            transparent 0%,
            rgba(212, 175, 55, 0.2) 10%,
            rgba(212, 175, 55, 0.4) 25%,
            rgba(212, 175, 55, 0.6) 40%,
            #d4af37 50%,
            rgba(212, 175, 55, 0.6) 60%,
            rgba(212, 175, 55, 0.4) 75%,
            rgba(212, 175, 55, 0.2) 90%,
            transparent 100%
          )`,
        }}
      />
    </Box>
  );
};
