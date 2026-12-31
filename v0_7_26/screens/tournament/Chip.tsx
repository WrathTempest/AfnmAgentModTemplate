import React from 'react';
import { CHIP_HEIGHT } from './bracketLayout';
import type { ChipView } from './bracketTypes';

/** A single standing fighter standee, tweened to its world position with an optional
 * clash lunge, hit pose, and fade. Grounded on its tile by a soft contact shadow. */
export const Chip: React.FC<{ chip: ChipView }> = ({ chip: c }) => (
  <div
    style={{
      position: 'absolute',
      left: 0,
      top: 0,
      transform: `translate(${c.x}px, ${c.y}px)`,
      transition: `transform ${c.slideMs}ms cubic-bezier(.5,.02,.25,1), opacity 320ms ease`,
      opacity: c.opacity,
      zIndex: c.z,
      pointerEvents: 'none',
      willChange: 'transform, opacity',
    }}
  >
    <div
      className={
        c.clash === 'top' ? 'bkt-clash-top' : c.clash === 'bottom' ? 'bkt-clash-bottom' : undefined
      }
      style={{ transformOrigin: '50% 100%' }}
    >
      <div className="bkt-piece-base" />
      <img
        aria-hidden="true"
        alt=""
        src={c.pose === 'hit' ? c.hit : c.idle}
        style={{
          height: CHIP_HEIGHT * (c.scale ?? 1),
          width: 'auto',
          transform: `translate(-50%, -100%) scaleX(${c.facing})`,
          // Grown on the same curve and clock as the slide, so a fighter flying up to a podium
          // reaches its full size exactly as it lands rather than snapping at the end.
          transition: `height ${c.slideMs}ms cubic-bezier(.5,.02,.25,1)`,
          filter: 'drop-shadow(0 5px 7px rgba(0,0,0,.5))',
        }}
      />
    </div>
  </div>
);
