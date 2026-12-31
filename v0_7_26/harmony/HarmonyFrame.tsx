/* eslint-disable react-refresh/only-export-components */
import React from 'react';
import { Box } from '@mui/material';
import {
  CAULDRON_BORDER_WIDTH,
  CAULDRON_BORDER_HEIGHT,
  CAULDRON_BORDER_OFFSET_X,
  CAULDRON_BORDER_OFFSET_Y,
} from '../screens/crafting/CauldronVessel';
import { safeUrlEncode } from '../util/safeUrlEncode';
import { CraftingTechniqueType } from '../types';

// Every harmony frame image is authored on the same canvas as the cauldron so
// the gold frame art registers on the exact same footprint. Keep new art at this
// aspect ratio (currently 973x899).
const HARMONY_IMG_W = 973;
const HARMONY_IMG_H = 899;

// The art is `contain`-fit inside the cauldron border box, exactly like the
// cauldron image, so it sits over the cauldron correctly. We derive the resulting
// content rectangle ONCE from the cauldron constants, render the art to fill it
// exactly, and expose it as the single coordinate frame for the coloured
// overlays. Because the art and the overlays are positioned in the SAME frame
// (both in % of this rectangle), they scale and translate together and can never
// drift apart on resize, layout shifts, or an art re-export. All overlay
// coordinates below are therefore plain % of the art (0..100 maps to the art's
// own pixels), with no magic per-viewport tuning.
const imgRatio = HARMONY_IMG_W / HARMONY_IMG_H;
const boxRatio = CAULDRON_BORDER_WIDTH / CAULDRON_BORDER_HEIGHT;
const widthConstrained = imgRatio > boxRatio;

export const HARMONY_FRAME_WIDTH = widthConstrained
  ? CAULDRON_BORDER_WIDTH
  : CAULDRON_BORDER_HEIGHT * imgRatio;
export const HARMONY_FRAME_HEIGHT = widthConstrained
  ? CAULDRON_BORDER_WIDTH / imgRatio
  : CAULDRON_BORDER_HEIGHT;
export const HARMONY_FRAME_LEFT =
  CAULDRON_BORDER_OFFSET_X + (CAULDRON_BORDER_WIDTH - HARMONY_FRAME_WIDTH) / 2;
export const HARMONY_FRAME_TOP =
  CAULDRON_BORDER_OFFSET_Y + (CAULDRON_BORDER_HEIGHT - HARMONY_FRAME_HEIGHT) / 2;

// Stacking layers inside the frame, relative to the art image. Coloured fills sit
// behind the art so they show through its transparent slots; numbers/hints sit in
// front so they are readable on top of the art.
export const HARMONY_BEHIND_Z = 20;
export const HARMONY_IMAGE_Z = 21;
export const HARMONY_FRONT_Z = 22;

export const harmonyChargeColors: { [key in CraftingTechniqueType]: string } = {
  fusion: 'lime',
  refine: 'cyan',
  stabilize: 'yellow',
  support: '#c71ec1',
};

export const HarmonyFrame: React.FC<{
  image: string;
  id?: string;
  children: React.ReactNode;
}> = ({ image, id, children }) => {
  return (
    <Box
      id={id}
      sx={{
        display: 'flex',
        position: 'relative',
        justifyContent: 'center',
        width: 'var(--harmony-size, calc(min(35vw, 35vh)))',
        height: 'var(--harmony-size, calc(min(35vw, 35vh)))',
        flexShrink: 0,
      }}
    >
      <Box
        sx={{
          width: '100%',
          height: '100%',
          position: 'relative',
          overflow: 'visible',
        }}
      >
        {/* Single coordinate frame: the art fills this rectangle exactly and every
            overlay child is positioned in % of it, so they stay locked together. */}
        <Box
          sx={{
            position: 'absolute',
            left: `${HARMONY_FRAME_LEFT}%`,
            top: `${HARMONY_FRAME_TOP}%`,
            width: `${HARMONY_FRAME_WIDTH}%`,
            height: `${HARMONY_FRAME_HEIGHT}%`,
          }}
        >
          {children}
          <Box
            style={{
              zIndex: HARMONY_IMAGE_Z,
              backgroundImage: `url(${safeUrlEncode(image)})`,
            }}
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: '100%',
              backgroundSize: '100% 100%',
              backgroundRepeat: 'no-repeat',
              pointerEvents: 'none',
            }}
          />
        </Box>
      </Box>
    </Box>
  );
};
