import { Box } from '@mui/material';
import React from 'react';
import { GOLD, GOLD_DEEP, shadeColour } from './menuPalette';

interface GlowGemProps {
  /** The character to render as the gem, e.g. a star or a diamond. */
  glyph: string;
  colour: string;
  glow: number;
  /** Staggers the animation so a row of gems sparkles out of sync. */
  delay: number;
  /** Font size of the gem, relative to its container. */
  size?: string;
  /** Left margin, for gems that trail a word. */
  ml?: string;
}

/** A polished gem. Three stacked layers sell the shine: a soft breathing colour
 *  bloom behind, a body whose off-centre white hotspot reads as a specular
 *  highlight, and a tiny glint that twinkles. */
export const GlowGem: React.FC<GlowGemProps> = ({ glyph, colour, glow, delay, size, ml }) => {
  const hot = shadeColour(colour, 0.9);
  const deep = shadeColour(colour, -0.45);
  return (
    <Box
      component="span"
      sx={{
        position: 'relative',
        display: 'inline-block',
        lineHeight: 1,
      }}
      style={{
        marginLeft: ml ?? '5px',
        fontSize: size ?? '116%',
        // Keep decorative symbols out of the custom game font, which may not contain them.
        fontFamily: '"Segoe UI Symbol", "Arial Unicode MS", sans-serif',
      }}
    >
      {/* Soft colour bloom behind the gem, gently breathing. */}
      <Box
        component="span"
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          animation: 'gemBloom 3.4s ease-in-out infinite',
          '@keyframes gemBloom': {
            '0%, 100%': { opacity: 0.4, transform: 'scale(1)' },
            '50%': { opacity: 0.85, transform: 'scale(1.18)' },
          },
        }}
        style={{
          color: colour,
          filter: `blur(${Math.max(2, glow * 0.5)}px)`,
          animationDelay: `${delay}s`,
        }}
      >
        {glyph}
      </Box>
      {/* Gem body: the off-centre white hotspot is what makes it read as glossy.
       *  Set the gradient with the `background-image` longhand, never the
       *  `background` shorthand: the shorthand resets `background-clip` to
       *  `border-box`, and being inline it beats the `text` value from `sx`,
       *  which painted the gradient over the whole box as a solid rectangle. */}
      <Box
        component="span"
        sx={{
          position: 'relative',
          zIndex: 1,
          WebkitBackgroundClip: 'text',
          backgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          color: 'transparent',
        }}
        style={{
          backgroundImage: `radial-gradient(circle at 35% 27%, #ffffff 0%, ${hot} 19%, ${colour} 55%, ${deep} 100%)`,
          filter: `drop-shadow(0 0 ${glow}px ${colour}) drop-shadow(0 0 ${glow * 2}px ${shadeColour(colour, -0.1)})`,
        }}
      >
        {glyph}
      </Box>
      {/* Tiny specular glint that catches and twinkles. */}
      <Box
        component="span"
        aria-hidden
        sx={{
          position: 'absolute',
          top: '0%',
          left: '18%',
          zIndex: 2,
          fontSize: '54%',
          color: '#ffffff',
          animation: 'gemGlint 3.4s ease-in-out infinite',
          '@keyframes gemGlint': {
            '0%, 100%': { opacity: 0, transform: 'scale(0.4) rotate(0deg)' },
            '45%': { opacity: 1, transform: 'scale(1) rotate(18deg)' },
            '72%': { opacity: 0.15, transform: 'scale(0.7) rotate(8deg)' },
          },
        }}
        style={{
          textShadow: `0 0 5px #ffffff, 0 0 10px ${hot}`,
          animationDelay: `${delay}s`,
        }}
      >
        ✦
      </Box>
    </Box>
  );
};

/** Thin gold hairline with a centred diamond, used to part sections. */
export const GoldDivider: React.FC<{ width?: string }> = ({ width = '60%' }) => (
  <Box
    style={{
      width,
    }}
    sx={{
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1.5,
    }}
  >
    <Box
      sx={{
        flexGrow: 1,
        height: '1px',
      }}
      style={{
        background: `linear-gradient(to right, transparent, ${GOLD_DEEP})`,
      }}
    />
    <Box
      sx={{
        width: '7px',
        height: '7px',
        transform: 'rotate(45deg)',
      }}
      style={{
        background: GOLD,
        boxShadow: `0 0 8px ${GOLD}`,
      }}
    />
    <Box
      sx={{
        flexGrow: 1,
        height: '1px',
      }}
      style={{
        background: `linear-gradient(to left, transparent, ${GOLD_DEEP})`,
      }}
    />
  </Box>
);
