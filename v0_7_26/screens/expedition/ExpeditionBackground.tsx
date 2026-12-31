import { Box } from '@mui/material';
import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import VoidFieldBackground, {
  RgbTriplet,
} from '../../components/effects/VoidFieldBackground';
import TwinkleStars from '../../components/effects/TwinkleStars';
import { getBarColorRGB } from './mixRgbValues';

// Crimson / purple expedition palette (0..255). The vein colour tracks the
// instability bar colour, so the veins shift as instability rises.
const FIELD_COLOR: RgbTriplet = [0, 60, 30];
const RING_COLOR: RgbTriplet = [180, 20, 0];
const CORE_GLOW_COLOR: RgbTriplet = [100, 40, 60];

const ExpeditionBackground: React.FC = () => {
  const instability = useSelector((state: RootState) => state.expedition.instability);
  const veinColor: RgbTriplet = getBarColorRGB(instability / 100);

  return (
    <Box
      sx={{
        position: 'relative',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: 0.8,
        pointerEvents: 'none',
      }}
    >
      <VoidFieldBackground
        fieldColor={FIELD_COLOR}
        ringColor={RING_COLOR}
        veinColor={veinColor}
        coreGlowColor={CORE_GLOW_COLOR}
      />
      {/* Sparkles */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
        }}
      >
        <TwinkleStars />
      </Box>
      {/* Overlay vignette for extra depth */}
      <Box
        sx={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)',
          pointerEvents: 'none',
        }}
      />
    </Box>
  );
};

export default React.memo(ExpeditionBackground);
