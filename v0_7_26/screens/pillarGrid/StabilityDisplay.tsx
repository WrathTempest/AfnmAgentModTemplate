import { useTheme } from '@mui/material/styles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { t } from '../../util/translation';

interface StabilityDisplayProps {
  positiveStability: number;
  negativeStability: number;
}

export const StabilityDisplay: React.FC<StabilityDisplayProps> = ({
  positiveStability,
  negativeStability,
}) => {
  const inlineStyleTheme = useTheme();

  const maxStability = 100 + Math.abs(negativeStability);
  const stabilityRatio = positiveStability / maxStability;

  // Color based on stability level - more vibrant colors
  const getStabilityColor = () => {
    if (stabilityRatio >= 1) return '#00e676'; // Bright green - Excellent
    if (stabilityRatio >= 0.6) return '#ff9800'; // Orange - Good
    if (stabilityRatio >= 0.4) return '#ff5722'; // Red-Orange - Concerning
    return '#f44336'; // Red - Critical
  };

  const stabilityColor = getStabilityColor();

  return (
    <Box
      onMouseDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
      onMouseMove={(e) => e.stopPropagation()}
      sx={{
        position: "absolute",
        top: 20,
        left: "50%",
        transform: 'translateX(-50%)',
        zIndex: 200,
        pointerEvents: 'auto',
        textAlign: 'center'
      }}>
      <Typography
        sx={{
          color: 'white',
          fontSize: '200%',
          textShadow: '-1px 1px 0 black, 1px 1px 0 black, 1px -1px 0 black, -1px -1px 0 black',
          userSelect: 'none',
          opacity: 0.9,
          fontFamily: 'fancyFont',
        }}
        style={{
          marginBottom: inlineStyleTheme.spacing(-1.5),
        }}
      >
        {t('Stability')}
      </Typography>
      <Typography
        style={{
          color: stabilityColor,
          textShadow: `2px 2px 4px rgba(0,0,0,0.7), 0 0 10px ${stabilityColor}40`,
        }}
        sx={{
          fontSize: "200%",
          fontWeight: 900,
          textAlign: 'center',
          userSelect: 'none'
        }}>
        {t('{positiveStability} / {maxStability}', {
          positiveStability: positiveStability,
          maxStability: maxStability,
        })}
      </Typography>
    </Box>
  );
};
