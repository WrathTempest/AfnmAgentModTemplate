import React from 'react';
import { Box, GlobalStyles } from '@mui/material';

export const FORMATION_SLAB = '#161210';
export const FORMATION_SLAB_LIGHT = '#241d18';
export const FORMATION_CARVE = '#050402';
export const FORMATION_CARVE_LIGHT = '#3a2e20';
export const FORMATION_GOLD = '#e8b746';
export const FORMATION_GOLD_BRIGHT = '#ffe89a';
export const FORMATION_GLYPH_POWER = '#fff3cb';
export const FORMATION_GOLD_DEEP = '#7a5310';
export const FORMATION_BRONZE = '#9a6824';
export const FORMATION_VERMILLION = '#c0392a';
export const FORMATION_VERMILLION_DEEP = '#7c1c14';

export const FORMATION_PARCHMENT = FORMATION_SLAB;
export const FORMATION_INK = FORMATION_CARVE;
export const FORMATION_INK_SOFT = FORMATION_CARVE_LIGHT;

export const FormationGlobalStyles: React.FC = () => (
  <GlobalStyles
    styles={{
      '@keyframes formationQiFlow': {
        from: { strokeDashoffset: 0 },
        to: { strokeDashoffset: -36 },
      },
      '@keyframes formationQiPulse': {
        '0%,100%': { opacity: 0.85, filter: 'brightness(1)' },
        '50%': { opacity: 1, filter: 'brightness(1.25)' },
      },
      '@keyframes formationGlowPulse': {
        '0%,100%': {
          filter: 'drop-shadow(0 0 6px rgba(232,183,70,0.55))',
        },
        '50%': {
          filter: 'drop-shadow(0 0 14px rgba(232,183,70,0.95))',
        },
      },
      '@keyframes formationMandalaSpin': {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(360deg)' },
      },
      '@keyframes formationCounterSpin': {
        from: { transform: 'rotate(0deg)' },
        to: { transform: 'rotate(-360deg)' },
      },
      '@keyframes formationMysticalDrift': {
        from: { transform: 'rotate(0deg) scale(1.05)' },
        '50%': { transform: 'rotate(180deg) scale(1.1)' },
        to: { transform: 'rotate(360deg) scale(1.05)' },
      },
      '@keyframes formationMysticalPulse': {
        '0%,100%': { opacity: 0.08 },
        '50%': { opacity: 0.16 },
      },
    }}
  />
);

export const FormationSvgDefs: React.FC = () => (
  <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden>
    <defs>
      <filter id="formation-ink-displace" x="-15%" y="-15%" width="130%" height="130%">
        <feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="2" seed="3" />
        <feDisplacementMap in="SourceGraphic" scale="1.4" />
      </filter>
      <filter id="formation-ink-bleed" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="0.6" />
      </filter>
      <filter id="formation-gold-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="1.5" result="b1" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b2" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="13" result="b3" />
        <feMerge>
          <feMergeNode in="b3" />
          <feMergeNode in="b2" />
          <feMergeNode in="b1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="formation-gold-glow-strong" x="-100%" y="-100%" width="300%" height="300%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="2.5" result="b1" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="8" result="b2" />
        <feGaussianBlur in="SourceGraphic" stdDeviation="22" result="b3" />
        <feMerge>
          <feMergeNode in="b3" />
          <feMergeNode in="b3" />
          <feMergeNode in="b2" />
          <feMergeNode in="b1" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <filter id="formation-stone-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="2" seed="11" />
        <feColorMatrix
          values="0 0 0 0 0.08
                  0 0 0 0 0.06
                  0 0 0 0 0.03
                  0 0 0 0.7 0"
        />
      </filter>
      <filter id="formation-stone-mottle" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.006" numOctaves="3" seed="5" />
        <feColorMatrix
          values="0 0 0 0 0.22
                  0 0 0 0 0.16
                  0 0 0 0 0.10
                  0 0 0 0.55 0"
        />
      </filter>
      {/* Carved-inscription filter: applies real diffuse + specular lighting
          to an inverted alpha so stroked geometry reads as a recessed groove. */}
      <filter id="formation-symbol-engrave" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceAlpha" stdDeviation="2" result="alphaBlur" />
        <feGaussianBlur in="SourceAlpha" stdDeviation="0.6" result="alphaSoft" />
        <feSpecularLighting
          in="alphaBlur"
          surfaceScale="-4"
          specularConstant="1.6"
          specularExponent="22"
          lightingColor="#fff2c4"
          result="spec"
        >
          <feDistantLight azimuth="225" elevation="55" />
        </feSpecularLighting>
        <feComposite in="spec" in2="alphaSoft" operator="in" result="specMasked" />
        <feDiffuseLighting
          in="alphaBlur"
          surfaceScale="-4"
          diffuseConstant="1.4"
          lightingColor="#000000"
          result="diff"
        >
          <feDistantLight azimuth="225" elevation="55" />
        </feDiffuseLighting>
        <feComposite in="diff" in2="alphaSoft" operator="in" result="diffMasked" />
        <feMerge>
          <feMergeNode in="SourceGraphic" />
          <feMergeNode in="diffMasked" />
          <feMergeNode in="specMasked" />
        </feMerge>
      </filter>
      <radialGradient id="formation-slab-vignette" cx="50%" cy="50%" r="80%">
        <stop offset="0%" stopColor={FORMATION_SLAB_LIGHT} />
        <stop offset="50%" stopColor={FORMATION_SLAB} />
        <stop offset="100%" stopColor="#070504" />
      </radialGradient>
      <radialGradient id="formation-qi-bloom" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stopColor="rgba(232,183,70,0.18)" />
        <stop offset="40%" stopColor="rgba(232,183,70,0.06)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0)" />
      </radialGradient>
      <linearGradient id="formation-gold-stroke" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor={FORMATION_GOLD_DEEP} />
        <stop offset="30%" stopColor={FORMATION_GOLD} />
        <stop offset="55%" stopColor={FORMATION_GOLD_BRIGHT} />
        <stop offset="75%" stopColor={FORMATION_GOLD} />
        <stop offset="100%" stopColor={FORMATION_GOLD_DEEP} />
      </linearGradient>
      <radialGradient id="formation-gold-inlay" cx="50%" cy="40%" r="60%">
        <stop offset="0%" stopColor={FORMATION_GOLD_BRIGHT} />
        <stop offset="55%" stopColor={FORMATION_GOLD} />
        <stop offset="100%" stopColor={FORMATION_GOLD_DEEP} />
      </radialGradient>
      <radialGradient id="formation-bronze-trim" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stopColor="#c09040" />
        <stop offset="55%" stopColor="#785020" />
        <stop offset="100%" stopColor="#2a1808" />
      </radialGradient>
      <radialGradient id="formation-stone-disc" cx="35%" cy="30%" r="80%">
        <stop offset="0%" stopColor={FORMATION_CARVE_LIGHT} />
        <stop offset="55%" stopColor={FORMATION_SLAB} />
        <stop offset="100%" stopColor="#040302" />
      </radialGradient>
      <radialGradient id="formation-seal-red" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor="#e85a40" />
        <stop offset="60%" stopColor={FORMATION_VERMILLION} />
        <stop offset="100%" stopColor={FORMATION_VERMILLION_DEEP} />
      </radialGradient>
      <radialGradient id="formation-seal-gold" cx="40%" cy="35%" r="65%">
        <stop offset="0%" stopColor={FORMATION_GOLD_BRIGHT} />
        <stop offset="60%" stopColor={FORMATION_GOLD} />
        <stop offset="100%" stopColor={FORMATION_GOLD_DEEP} />
      </radialGradient>

      <radialGradient id="formation-mystical-vignette" cx="50%" cy="50%" r="85%">
        <stop offset="0%" stopColor="#142217" />
        <stop offset="55%" stopColor="#0a120c" />
        <stop offset="100%" stopColor="#020403" />
      </radialGradient>
    </defs>
  </svg>
);

// Full-screen static backdrop sitting OUTSIDE the panning container.
// Renders a WebGL radiating qi field: soft pale beams of jade and gold
// extending outward from the formation centre into the deep void.
export const FormationParchment: React.FC = () => (
  <Box
    sx={{
      position: "absolute",
      top: 0,
      left: 0,
      width: "100%",
      height: "100%",
      pointerEvents: 'none',
      zIndex: 0,
      overflow: 'hidden'
    }} />
);
