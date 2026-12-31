import { Box } from '@mui/material';
import React from 'react';
import VoidFieldBackground, {
  RgbTriplet,
} from '../../components/effects/VoidFieldBackground';
import TwinkleStars from '../../components/effects/TwinkleStars';

// Gold / amber soul-shard delve palette (0..255), reproducing the original
// hardcoded DelveBackground colours.
const FIELD_COLOR: RgbTriplet = [220, 160, 20];
const RING_COLOR: RgbTriplet = [200, 120, 10];
const VEIN_COLOR: RgbTriplet = [230, 160, 20];
const CORE_GLOW_COLOR: RgbTriplet = [120, 80, 10];

const DelveBackground: React.FC = () => {
  return (
    <>
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          opacity: 0.7,
        }}
      >
        <VoidFieldBackground
          fieldColor={FIELD_COLOR}
          ringColor={RING_COLOR}
          veinColor={VEIN_COLOR}
          coreGlowColor={CORE_GLOW_COLOR}
        />
      </Box>
      {/* Sparkles */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
        }}
      >
        <TwinkleStars />
      </Box>
      {/* Overlay vignette for extra depth */}
      <Box
        sx={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100vw',
          height: '100vh',
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse at center, transparent 30%, rgba(0,0,0,0.7) 100%)',
        }}
      />
    </>
  );
};

export default React.memo(DelveBackground);
