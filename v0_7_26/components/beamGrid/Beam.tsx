import React from 'react';
import { getBeamColor } from '../../util/beamGrid/beamColor';

export interface BeamProps {
  /** Centre of the source tile, in container-relative screen pixels. */
  startScreen: { x: number; y: number };
  /** Centre of the end tile (or wall) in container-relative screen pixels. */
  endScreen: { x: number; y: number };
  power: number;
  isConnected: boolean;
  /** Pixel distance between adjacent cell centres. Used for label placement
   *  and for the "only show label on beams longer than one cell" heuristic. */
  cellStride: number;
  /** Overall dimming multiplier (used in tile-placement mode). */
  dimOpacity?: number;
}

// Beam geometry (position, angle, length, width, colour) varies continuously as
// the grid is edited. Rendering it through MUI's `sx` prop mints a fresh hashed
// emotion class for nearly every beam and never releases the old ones, so the
// injected stylesheet grows without bound and style recalculation slows down
// over a session. Everything here is therefore plain DOM with inline styles:
// inline styles touch no emotion cache and skip the styled-component machinery,
// keeping per-beam cost flat no matter how many beams are on screen.
export const Beam: React.FC<BeamProps> = ({
  startScreen,
  endScreen,
  power,
  isConnected,
  cellStride,
  dimOpacity = 1,
}) => {
  const dx = endScreen.x - startScreen.x;
  const dy = endScreen.y - startScreen.y;
  const angle = Math.atan2(dy, dx) - Math.PI / 2;
  const beamLength = Math.sqrt(dx * dx + dy * dy);
  const beamColor = getBeamColor(power);
  const beamWidth = power;
  const showLabel = beamLength / cellStride > 1;

  const trail = isConnected
    ? beamColor
    : `linear-gradient(to bottom, ${beamColor}, transparent 80%)`;

  const layer = (blur: string | undefined, key: string) => (
    <div
      key={key}
      style={{
        position: 'absolute',
        left: startScreen.x,
        top: startScreen.y,
        transform: `rotate(${angle}rad)`,
        transformOrigin: '0 50%',
        filter: blur,
        opacity: dimOpacity,
        pointerEvents: 'none',
      }}
    >
      <div
        style={{
          position: 'absolute',
          width: beamWidth,
          transform: 'translateX(-50%)',
          height: beamLength,
          background: trail,
          opacity: dimOpacity,
        }}
      />
    </div>
  );

  return (
    <>
      {layer('blur(2px)', 'blur')}
      {layer(undefined, 'sharp')}
      {showLabel && (
        <div
          style={{
            position: 'absolute',
            left: startScreen.x + Math.sign(dx) * cellStride * 0.7,
            top: startScreen.y + Math.sign(dy) * cellStride * 0.7,
            transform: 'translate(-50%,-50%)',
            opacity: dimOpacity,
            pointerEvents: 'none',
            zIndex: 50,
          }}
        >
          <span
            style={{
              fontSize: '150%',
              color: 'white',
              fontFamily: 'fancyFont',
              textShadow:
                '-1px 1px 0 #005e5b, 1px 1px 0 #005e5b, 1px -1px 0 #005e5b, -1px -1px 0 #005e5b',
              opacity: dimOpacity,
            }}
          >
            {power}
          </span>
        </div>
      )}
    </>
  );
};
