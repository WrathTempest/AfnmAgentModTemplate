import { useTheme } from '@mui/material/styles';
import React from 'react';
import { Box, Typography } from '@mui/material';
import { Star } from '@mui/icons-material';
import { t } from '../../util/translation';

/** Stars shown before the row collapses to a figure, so a high realm never bursts its card. */
const MAX_STARS_SHOWN = 8;

/**
 * A row of quality stars, the one unit a crafting round is read in.
 *
 * A crafting round used to show a points total beside a multiplier beside a star count, which
 * asked the player to convert between three numbers to answer one question. Everything is
 * stated in stars instead: what the opponent made, what each harmony demands, and what the
 * player needs. This is how all of it is drawn.
 */
export const StarRow: React.FC<{
  count: number;
  size: number;
  dim?: boolean;
}> = ({ count, size, dim }) => {
  const inlineStyleTheme = useTheme();

  const colour = dim ? '#6b6b6b' : '#ffd700';
  const stroke = dim ? '#3a3a3a' : '#b8860b';
  if (count > MAX_STARS_SHOWN) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.4 }}>
        <Star
          sx={{ strokeWidth: '1.5px' }}
          style={{
            stroke: stroke,
            fontSize: size,
            color: colour,
          }}
        />
        <Typography
          sx={{ fontFamily: 'fancyFont' }}
          style={{
            fontSize: size * 0.8,
            color: colour,
          }}
        >
          {t('x{count}', { count: String(count) })}
        </Typography>
      </Box>
    );
  }
  return (
    <Box sx={{ display: 'flex', alignItems: 'center' }}>
      {Array.from({ length: count }, (_, i) => (
        <Star
          key={i}
          sx={{
            strokeWidth: '1.5px',
          }}
          style={{
            stroke: stroke,
            marginLeft: inlineStyleTheme.spacing(i === 0 ? 0 : `${-size * 0.28}px`),
            fontSize: size,
            color: colour,
            filter: dim ? undefined : 'drop-shadow(0 0 4px rgba(255,215,0,.5))',
          }}
        />
      ))}
    </Box>
  );
};
