import { Box, Typography } from '@mui/material';
import React from 'react';

import toxicityImage from '../../assets/ui/toxicity.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import { t } from '../../util/translation';
import { AnimatedBarFill } from '../../components/game/AnimatedBarFill';

interface ToxicityBarProps {
  toxicity: number;
  maxtoxicity: number;
}

export const ToxicityBar: React.FC<ToxicityBarProps> = ({ toxicity, maxtoxicity }) => {
  const percentage = maxtoxicity > 0 ? (toxicity / maxtoxicity) * 100 : 0;

  return (
    <Box
      sx={{
        width: '100%',
        height: '22px',
        position: 'relative',
        overflow: 'hidden',
        // Inner gold trim at top
        borderTop: '2px solid rgba(212, 175, 55, 0.5)',
        borderBottom: '2px solid rgba(212, 175, 55, 0.5)',
        // Dark inset background
        boxShadow: `
          inset 0 2px 4px rgba(0, 0, 0, 0.5),
          inset 0 -1px 2px rgba(255, 255, 255, 0.03)
        `,
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          position: 'absolute',
          background: 'rgba(31, 31, 31, 1)',
        }}
      />
      {/* Progress fill */}
      <AnimatedBarFill
        percentage={percentage}
        easing="ease"
        style={{
          backgroundImage: `url(${safeUrlEncode(toxicityImage)})`,
          position: 'absolute',
          height: '100%',
          backgroundSize: '300px auto',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '50% 00%',
          pointerEvents: 'none',
        }}
      />
      {/* Text overlay */}
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <Typography
          sx={{
            color: '#f4e4bc',
            fontWeight: 600,
            textShadow: '0 1px 2px rgba(0, 0, 0, 0.8)',
            letterSpacing: '0.5px',
            mb: '-3px',
          }}
        >
          {t('{toxicity} / {maxtoxicity}', {
            toxicity: Math.floor(toxicity),
            maxtoxicity: Math.floor(maxtoxicity),
          })}
        </Typography>
      </Box>
    </Box>
  );
};
