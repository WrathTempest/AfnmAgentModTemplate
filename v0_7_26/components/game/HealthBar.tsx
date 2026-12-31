import { Box, Typography } from '@mui/material';
import React from 'react';
import { formatNumber } from '../../util/formatNumber';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { t } from '../../util/translation';
import { computeHealthBarPercent } from './healthBarPercent';
import { AnimatedBarFill } from './AnimatedBarFill';

interface HealthBarProps {
  currentHp: number;
  maxHp: number;
  width?: string;
  height?: string;
}

export const HealthBar: React.FC<HealthBarProps> = ({
  currentHp,
  maxHp,
  width = '300px',
  height = '22px',
}) => {
  const hpPercentage = computeHealthBarPercent(currentHp, maxHp);

  return (
    <Box
      style={{
        maxHeight: height,
        height: height,
        width: width,
      }}
      sx={{
        position: 'relative',
        // AnimatedBarFill can briefly scale its borders beyond a subpixel fill
        // during a large health loss. Keep that transition inside the bar.
        overflow: 'hidden',
        background: 'rgba(95, 62, 25, 1)',
        border: '1px solid black',
      }}
    >
      <AnimatedBarFill
        percentage={hpPercentage}
        style={{
          borderRight: hpPercentage < 100 ? '1px solid rgba(0,0,0,0.5)' : 'none',
          height: '100%',
          position: 'absolute',
          background: 'linear-gradient(90deg, #4A0000 0%, #8B0000 30%, #DC143C 70%, #8B0000 100%)',
          borderTop: '1px solid #DC143C',
          borderBottom: '1px solid #DC143C',
          borderLeft: '1px solid #DC143C',
          boxShadow: 'inset 0 0 8px rgba(220, 20, 60, 0.3)',
          overflow: 'hidden',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: '1px solid white',
            filter: 'blur(1px)',
            mixBlendMode: 'overlay',
          }}
        />
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: '1px solid white',
            mixBlendMode: 'overlay',
          }}
        />
        {/* Energy overlay */}
        <Box
          style={{
            backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
          }}
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            backgroundSize: '500px auto',
            backgroundRepeat: 'no-repeat',
            backgroundPosition: '50% 50%',
            pointerEvents: 'none',
            mixBlendMode: 'overlay',
            zIndex: 5,
            opacity: 0.2,
          }}
        />
      </AnimatedBarFill>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          height: '100%',
          position: 'absolute',
          justifyContent: 'center',
        }}
      >
        <Typography
          role="status"
          aria-label={t('Health', {}, 'stat')}
          sx={{
            color: 'white',
            fontWeight: 600,
            lineHeight: '20px',
            fontSize: '90%',
            mt: '1px',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {t('{current} / {max}', {
            current: formatNumber(currentHp),
            max: formatNumber(maxHp),
          })}
        </Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          border: '1px solid rgba(199, 164, 66, 1)',
        }}
      />
    </Box>
  );
};
