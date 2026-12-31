import { Star } from '@mui/icons-material';
import { Box, Typography } from '@mui/material';
import React from 'react';
import { t } from '../../util/translation';

interface DifficultyStarsProps {
  difficulty: number;
  showNumber?: boolean;
  compact?: boolean;
  maxWidth?: string;
}

export const DifficultyStars: React.FC<DifficultyStarsProps> = ({
  difficulty,
  showNumber = true,
  compact = false,
  maxWidth,
}) => {
  const maxVisibleStars = compact ? 5 : 10;
  const visibleStars = Math.min(difficulty, maxVisibleStars);

  // Color progression based on difficulty - highly saturated
  const getStarColor = (totalDifficulty: number) => {
    if (totalDifficulty <= 3) return '#00ff15ff'; // Bright green
    if (totalDifficulty <= 6) return '#ffd500ff'; // Bright yellow
    if (totalDifficulty <= 8) return '#ff6f00ff'; // Bright orange
    if (totalDifficulty <= 10) return '#ff0000ff'; // Bright red
    return '#ff0000ff'; // Deep red
  };

  const getStrokeColor = (totalDifficulty: number) => {
    if (totalDifficulty <= 3) return '#003303ff';
    if (totalDifficulty <= 6) return '#422e00ff';
    if (totalDifficulty <= 8) return '#3d0e00ff';
    if (totalDifficulty <= 10) return '#3f0000ff';
    return '#500000ff';
  };

  const starColor = getStarColor(difficulty);
  const strokeColor = getStrokeColor(difficulty);

  const overlapAmount = compact ? 10 : 12;
  const totalWidth = visibleStars > 0 ? (visibleStars - 1) * overlapAmount + 24 : 0;

  const shouldShowNumber = showNumber && (compact || difficulty > maxVisibleStars);

  return (
    <Box
      style={{
        maxWidth: maxWidth || 'none',
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        minHeight: '24px',
        overflow: 'hidden',
      }}
    >
      <Box
        style={{
          width: `${totalWidth}px`,
          height: compact ? '1rem' : '1.2rem',
        }}
        sx={{
          position: 'relative',
          display: 'flex',
          alignItems: 'center',
          mr: shouldShowNumber ? 0.5 : 0,
        }}
      >
        {Array.from({ length: visibleStars }, (_, index) => (
          <Star
            key={index}
            sx={{
              position: 'absolute',
              strokeWidth: '1px',
              filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))',
            }}
            style={{
              fontSize: compact ? '1rem' : '1.2rem',
              left: `${index * overlapAmount}px`,
              zIndex: 100 - index,
              color: starColor,
              stroke: strokeColor,
            }}
          />
        ))}
      </Box>
      {shouldShowNumber && (
        <Typography
          component="span"
          sx={{
            fontWeight: 600,
          }}
          style={{
            fontSize: compact ? '0.8em' : '0.9em',
            color: starColor,
            textShadow: `-1px 1px 0 ${strokeColor}, 1px 1px 0 ${strokeColor}, 1px -1px 0 ${strokeColor}, -1px -1px 0 ${strokeColor}`,
          }}
        >
          {t('({difficulty})', { difficulty })}
        </Typography>
      )}
      {/* Show number without parentheses for very high difficulties when showNumber is false */}
      {!shouldShowNumber && difficulty > maxVisibleStars && (
        <Typography
          component="span"
          sx={{
            ml: 0.5,
            fontWeight: 600,
          }}
          style={{
            fontSize: compact ? '0.8em' : '0.9em',
            color: starColor,
            textShadow: `-1px 1px 0 ${strokeColor}, 1px 1px 0 ${strokeColor}, 1px -1px 0 ${strokeColor}, -1px -1px 0 ${strokeColor}`,
          }}
        >
          {difficulty}
        </Typography>
      )}
    </Box>
  );
};
