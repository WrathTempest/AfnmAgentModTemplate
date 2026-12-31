import { cssVariableStyle, inlineCssLength } from '../../util/inlineStyles';
import { Star } from '@mui/icons-material';
import { Box } from '@mui/material';
import React from 'react';
import { computeAnimatedStarsLayout, resolveFontSizePx } from './animatedStarsLayout';

// Animation keyframes for gold stars only
const starShineKeyframes = `
@keyframes starShine {
  0% {
    color: #FFD700;
    filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5));
  }
  50% {
    color: #FFFF99;
    filter: drop-shadow(0 0 15px rgba(255, 255, 153, 0.8));
  }
  100% {
    color: #FFD700;
    filter: drop-shadow(0 0 5px rgba(255, 215, 0, 0.5));
  }
}
`;

// Inject keyframes into the document head once
if (typeof document !== 'undefined' && !document.getElementById('star-shine-keyframes')) {
  const style = document.createElement('style');
  style.id = 'star-shine-keyframes';
  style.innerHTML = starShineKeyframes;
  document.head.appendChild(style);
}

// MUI icons size against the parent's font-size. The tooltip's MUI Paper
// inherits the Material-UI default 16px body font, so any percentage passed
// as `size` resolves against that. Keeping it as a constant lets us derive
// the layout footprint from the same value used for rendering.
const TOOLTIP_PARENT_FONT_SIZE_PX = 16;

interface AnimatedStarsProps {
  starCount: number;
  potentialCount: number;
  /**
   * MUI `fontSize` value applied to each `<Star>` icon (e.g. `"200%"`,
   * `"140%"`, `"24px"`). The same value feeds the layout math so the
   * container matches the rendered star size; see issue #8095.
   */
  size?: string | number;
}

export const AnimatedStars: React.FC<AnimatedStarsProps> = ({
  starCount,
  potentialCount,
  size = '200%',
}) => {
  const count = starCount + potentialCount;
  if (count === 0) return null;

  const starSizePx = resolveFontSizePx(size, TOOLTIP_PARENT_FONT_SIZE_PX);
  const { overlapPx, rowStepPx, usedWidthPx, totalHeightPx, maxPerRow } =
    computeAnimatedStarsLayout({
      count,
      starSizePx,
    });

  // Create a single array for all stars, marking type, row and column.
  const stars: Array<{ type: 'star' | 'potential'; row: number; col: number }> = [
    ...Array.from({ length: starCount }, (): { type: 'star' } => ({
      type: 'star',
    })),
    ...Array.from({ length: potentialCount }, (): { type: 'potential' } => ({
      type: 'potential',
    })),
  ].map((star, index) => ({
    ...star,
    row: Math.floor(index / maxPerRow),
    col: index % maxPerRow,
  }));

  return (
    <Box
      style={{
        width: `${usedWidthPx}px`,
        height: `${totalHeightPx}px`,
      }}
      sx={{
        position: "relative",
        alignSelf: "center",
        mr: 1,
        flexShrink: 0
      }}>
      {stars.map((star, index) => {
        // Lower rows overlap over higher rows; within a row, earlier stars sit on top.
        const zIndex = star.row * (maxPerRow + 1) + (maxPerRow - star.col);
        return (
          <Star
            key={index}
            sx={{
              position: 'absolute',
              color: 'var(--afnm-conditional-animatedstars-1-4)',
              strokeWidth: '1.5px',
              filter: 'var(--afnm-conditional-animatedstars-1-6)',
            }}
            style={cssVariableStyle({
              fontSize: inlineCssLength(size),
              left: `${star.col * overlapPx}px`,
              top: `${star.row * rowStepPx}px`,
              zIndex: zIndex,
              stroke: star.type === 'star' ? '#B8860B' : '#69583D',
              animation: star.type === 'star' ? `starShine 3s infinite ${index * 0.2}s` : 'none',
              '--afnm-conditional-animatedstars-1-4': star.type === 'star' ? '#FFD700' : '#A6916D',
              '--afnm-conditional-animatedstars-1-6':
                star.type === 'star' ? 'drop-shadow(0 0 5px rgba(255, 215, 0, 0.5))' : 'none',
            })}
          />
        );
      })}
    </Box>
  );
};
