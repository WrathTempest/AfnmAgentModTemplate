import { Box, Typography } from '@mui/material';
import React from 'react';
import { formatNumber } from '../../util/formatNumber';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { t } from '../../util/translation';

interface QiBarProps {
  currentQi: number;
  maxQi: number;
  width?: string;
  height?: string;
  previewQi?: number;
  transitionDuration?: string;
  rounded?: boolean;
}

export const QiBar: React.FC<QiBarProps> = ({
  currentQi,
  maxQi,
  width = '300px',
  height = '20px',
  previewQi,
  transitionDuration = '5s',
  rounded = true,
}) => {
  const percentage = (qi: number) =>
    maxQi > 0 ? Math.max(0, Math.min(100, (qi / maxQi) * 100)) : 0;
  const previewGain = Math.max(0, Math.min(maxQi, previewQi ?? currentQi) - currentQi);
  const afterSpend =
    previewQi !== undefined && previewQi < currentQi ? Math.max(0, previewQi) : undefined;
  return (
    <Box
      role="progressbar"
      aria-label={t('Qi', undefined, 'qi')}
      aria-valuemin={0}
      aria-valuemax={maxQi}
      aria-valuenow={currentQi}
      style={{
        maxHeight: height,
        height: height,
        width: width,
      }}
      sx={{
        position: 'relative',
        background: 'rgba(95, 62, 25, 1)',
        borderLeft: '1px solid black',
        borderTop: '1px solid black',
        borderRight: '1px solid black',
        borderTopRightRadius: rounded ? '50px' : 0,
        borderTopLeftRadius: rounded ? '50px' : 0,
        overflow: 'hidden',
      }}
    >
      {previewGain > 0 && (
        <Box
          data-testid="qi-fill-preview"
          style={{
            left: `${percentage(currentQi)}%`,
            width: `${percentage(currentQi + previewGain) - percentage(currentQi)}%`,
          }}
          sx={{
            position: 'absolute',
            height: '100%',
            background: 'repeating-linear-gradient(135deg, #ffe69a80 0 4px, #ffe69a30 4px 8px)',
            borderRight: '1px solid #ffe69a',
            transition: `left ${transitionDuration}, width ${transitionDuration}`,
            '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          }}
        />
      )}
      <Box
        style={{
          width: percentage(afterSpend ?? currentQi) + '%',
        }}
        sx={{
          height: '100%',
          position: 'absolute',

          background:
            'linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.4) 50%, transparent 100%), linear-gradient(45deg, #FFD700, #FFA500, #FFD700, #FFFF99)',

          backgroundSize: '200% 100%, 100% 100%',
          backgroundPosition: '-200% 0, 0 0',
          transition: `width ${transitionDuration} ease-out`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' },
          borderRight: '1px solid rgba(0,0,0,0.5)',
        }}
      >
        <Box
          sx={{
            position: 'absolute',
            width: '100%',
            height: '100%',
            border: '1px solid white',
            filter: 'blur(2px)',
            mixBlendMode: 'overlay',
          }}
        />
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
            opacity: 0.3,
          }}
        />
      </Box>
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
          aria-label={t('Qi', undefined, 'qi')}
          role="status"

          style={{
            lineHeight: height,
          }}
          sx={{
            color: 'white',
            fontWeight: 600,
            fontSize: '90%',
            textShadow: '-1px 1px 0 #000, 1px 1px 0 #000, 1px -1px 0 #000, -1px -1px 0 #000',
          }}
        >
          {afterSpend !== undefined
            ? `${formatNumber(currentQi)} → ${formatNumber(afterSpend)}`
            : t('{current} / {max}', {
                current: formatNumber(currentQi),
                max: formatNumber(maxQi),
              })}
          {previewGain > 0 && ` (+${formatNumber(previewGain)})`}
        </Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          border: '1px solid rgba(199, 164, 66, 1)',
          borderTopRightRadius: rounded ? '50px' : 0,
        }}
      />
    </Box>
  );
};
