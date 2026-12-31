import React from 'react';
import { Box } from '@mui/material';
import { OldPaper } from '../../components/mui/ThemeProvider';
import { DialogTitleBanner } from '../../components/game/DialogTitleBanner';
import { DialogEdgeStrip } from '../../components/game/DialogEdgeStrip';
import { borders, DEFAULT_BORDER_SIZE } from '../../components/game/dialogBorders';

// ===========================================================================
// TWEAK THESE BY EYE. All values are in px.
// ===========================================================================
/** Height of the solid panel at the foot of the dialog. */
const PANEL_HEIGHT = 72;

/** Vertical position of the ornate divider band. More negative = band sits higher. */
const DIVIDER_Y = -9;

/** Vertical position of the button + plaque. More negative = it sits higher. */
const PLAQUE_Y = -32;

/** Cap height of the title plaque framing the button. Bigger = taller plaque. */
const PLAQUE_HEIGHT = 60;

/**
 * How far the two title caps slide inward toward the button (px). Positions the caps;
 * with cropping on, keep this small and use CAP_CROP to hide the gold instead.
 */
const CAP_OVERLAP = 0;

/**
 * Visible width of each title cap (px), cropped from its outer end so only the brown
 * scrollwork shows and the golden panel is cut off. At PLAQUE_HEIGHT the brown runs
 * ~PLAQUE_HEIGHT * 190/69 px in from the outer end. Set to a large value to disable
 * cropping (show the whole cap).
 */
const CAP_CROP = 150;

/** Darkness of the panel surface in dark mode (1 = full brightness, lower = darker). */
const PANEL_BRIGHTNESS = 0.5;

/** Position of the player buff section (the "Buffs" nameplate + icons). LEFT is px from
 *  the panel's left edge; TOP is px from the panel's top edge (negative pokes it up above
 *  the divider). */
const BUFF_SECTION_LEFT = 24;
const BUFF_SECTION_TOP = -20;
// ===========================================================================

/** Edge-tile size for the divider rail (matches the dialog's own border thickness). */
const RAIL_SIZE = DEFAULT_BORDER_SIZE;

interface TournamentFightBarProps {
  /** The fight/leave button. When absent (e.g. during playback) only the panel shows. */
  children?: React.ReactNode;
  /** Content pinned to the left of the panel (the player's accumulated boosts). */
  left?: React.ReactNode;
  /** Content pinned to the right of the panel (the player's live standing). */
  right?: React.ReactNode;
}

/**
 * The action bar at the foot of the tournament dialog: a solid panel whose top edge is
 * the dialog's own ornate border (as a horizontal divider), with the button seated over
 * that edge and flanked by the dialog title plaque's wood scrollwork.
 */
export const TournamentFightBar: React.FC<TournamentFightBarProps> = ({
  children,
  left,
  right,
}) => {
  const edge = borders.wood.edgeImage;

  return (
    <Box
      sx={{
        position: 'relative',
        flexShrink: 0,
        zIndex: 2,
      }}
      style={{
        height: `${PANEL_HEIGHT}px`,
      }}
    >
      {/* Solid panel fill (the game's standard darkened paper surface) */}
      <Box sx={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
        <OldPaper
          sx={(theme) => ({
            position: 'absolute',
            inset: 0,
            filter: theme.palette.mode === 'dark' ? `brightness(${PANEL_BRIGHTNESS})` : 'none',
          })}
        />
      </Box>

      {/* Player buff section, positioned via the BUFF_SECTION_* tweakables above. */}
      {left && (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            justifyContent: 'flex-start',
            zIndex: 3,
            pointerEvents: 'auto',
          }}
          style={{
            left: `${BUFF_SECTION_LEFT}px`,
            top: `${BUFF_SECTION_TOP}px`,
          }}
        >
          {left}
        </Box>
      )}

      {/* Player standing section, mirroring the buff section on the right edge. */}
      {right && (
        <Box
          sx={{
            position: 'absolute',
            display: 'flex',
            justifyContent: 'flex-end',
            zIndex: 3,
            pointerEvents: 'auto',
          }}
          style={{
            right: `${BUFF_SECTION_LEFT}px`,
            top: `${BUFF_SECTION_TOP}px`,
          }}
        >
          {right}
        </Box>
      )}

      {/* Dialog border, tiled horizontally, sitting on the panel's top edge as a divider */}
      <Box
        sx={{
          position: 'absolute',
          left: 0,
          width: '100%',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'center',
          overflow: 'hidden',
          pointerEvents: 'none',
          zIndex: 1,
        }}
        style={{
          top: `${DIVIDER_Y}px`,
          height: `${RAIL_SIZE}px`,
        }}
      >
        <DialogEdgeStrip edgeImage={edge} borderSize={RAIL_SIZE} rotation={90} />
      </Box>

      {/* Button, seated on the divider, flanked by the plaque's wood scrollwork */}
      {children && (
        <DialogTitleBanner
          borderType="wood"
          height={PLAQUE_HEIGHT}
          overlap={CAP_OVERLAP}
          crop={CAP_CROP}
          sx={{
            position: 'absolute',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 2,
          }}
          style={{
            top: `${PLAQUE_Y}px`,
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 3, pointerEvents: 'auto' }}>{children}</Box>
        </DialogTitleBanner>
      )}
    </Box>
  );
};
