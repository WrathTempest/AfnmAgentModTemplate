import { inlineDimension } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import React, { ReactNode } from 'react';

import cauldronImg from '../../assets/ui/cauldron.png';
import cauldronInsetImg from '../../assets/ui/cauldronInset.png';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';
import { safeUrlEncode } from '../../util/safeUrlEncode';

// Border positioning constants - adjust these to fit the border around the cauldron
export const CAULDRON_BORDER_WIDTH = 128; // Percentage of cauldron size
export const CAULDRON_BORDER_HEIGHT = 122; // Percentage of cauldron size
export const CAULDRON_BORDER_OFFSET_X = -14; // Percentage offset from left
export const CAULDRON_BORDER_OFFSET_Y = -6.5; // Percentage offset from top

// Inset positioning constants - adjust these to align the inset overlay
const INSET_SIZE_X = 127; // Percentage width
const INSET_SIZE_Y = 117; // Percentage height
const INSET_OFFSET_X = 50; // Background position X (50 = center)
const INSET_OFFSET_Y = 24.2; // Background position Y (50 = center)
const INSET_OPACITY_1 = 0.8; // First layer opacity
const INSET_OPACITY_2 = 0.6; // Second layer opacity (with blur)

/**
 * The pot itself: the dark vessel, the carved frame around it, and the two inset layers and
 * energy wash that give it depth.
 *
 * Held apart from the crafting screen's Cauldron so the tournament board can stand the same
 * pot on the sand between two competitors. The frame art is an open border with nothing inside
 * it, so anything drawing it has to draw this whole stack or it reads as gold trim around bare
 * ground.
 *
 * `children` are clipped to the vessel and paint under the frame: the crafting screen puts its
 * condition wash, particles and glows there, and the board puts the heat of a worked pot.
 */
export const CauldronVessel: React.FC<{
  /** Any CSS length. The frame and every overlay are sized off it. */
  size: string | number;
  children?: ReactNode;
}> = ({ size, children }) => (
  <Box
    data-cauldron-vessel="true"
    style={{
      width: inlineDimension(size),
      height: inlineDimension(size),
    }}
    sx={{
      position: 'relative',
      overflow: 'visible',
    }}
  >
    {/* Custom border image overlay */}
    <Box
      style={{
        backgroundImage: `url(${safeUrlEncode(cauldronImg)})`,
      }}
      sx={{
        position: 'absolute',
        width: `${CAULDRON_BORDER_WIDTH}%`,
        height: `${CAULDRON_BORDER_HEIGHT}%`,
        top: `${CAULDRON_BORDER_OFFSET_Y}%`,
        left: `${CAULDRON_BORDER_OFFSET_X}%`,
        backgroundSize: 'contain',
        backgroundRepeat: 'no-repeat',
        backgroundPosition: 'center',
        pointerEvents: 'none',
        zIndex: 20,
      }}
    />

    {/* Cauldron content */}
    <Box
      sx={{
        width: '100%',
        height: '100%',
        position: 'relative',
        overflow: 'hidden',
        zIndex: 10,

        background:
          'radial-gradient(circle at center, black 0%, black 30%, #241d2bff 70%, #0a070cff 100%)',

        borderRadius: '10px',
        borderBottomLeftRadius: '35%',
        borderBottomRightRadius: '35%',
      }}
    >
      {children}

      {/* Energy overlay with gradient mask for outer edges */}
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundSize: '200% auto',
          backgroundRepeat: 'no-repeat',
          backgroundPosition: '50% 50%',
          pointerEvents: 'none',
          mixBlendMode: 'overlay',
          mask: 'radial-gradient(circle at center, transparent 30%, rgba(255,255,255,0.3) 60%, rgba(255,255,255,0.8) 85%, rgba(255,255,255,1) 100%)',

          WebkitMask:
            'radial-gradient(circle at center, transparent 30%, rgba(255,255,255,0.3) 60%, rgba(255,255,255,0.8) 85%, rgba(255,255,255,1) 100%)',

          zIndex: 5,
          opacity: 0.2,
          transition: 'opacity 0.5s ease-in-out',
        }}
      />

      {/* Inset overlay for depth effect */}
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(cauldronInsetImg)})`,
          backgroundSize: `${INSET_SIZE_X}% ${INSET_SIZE_Y}%`,
          backgroundPosition: `${INSET_OFFSET_X}% ${INSET_OFFSET_Y}%`,
          opacity: INSET_OPACITY_1,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundRepeat: 'no-repeat',
          pointerEvents: 'none',
          mixBlendMode: 'overlay',
          zIndex: 15,
        }}
      />

      {/* Second inset layer for more depth */}
      <Box
        style={{
          backgroundImage: `url(${safeUrlEncode(cauldronInsetImg)})`,
          backgroundSize: `${INSET_SIZE_X}% ${INSET_SIZE_Y}%`,
          backgroundPosition: `${INSET_OFFSET_X}% ${INSET_OFFSET_Y}%`,
          opacity: INSET_OPACITY_2,
        }}
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          backgroundRepeat: 'no-repeat',
          pointerEvents: 'none',
          mixBlendMode: 'overlay',
          zIndex: 15,
          filter: 'blur(2px)',
        }}
      />
    </Box>
  </Box>
);
