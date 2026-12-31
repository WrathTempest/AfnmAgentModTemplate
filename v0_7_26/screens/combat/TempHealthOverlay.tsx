import React from 'react';
import { Box } from '@mui/material';
import { energyOverlaySx, tempHealthGradient } from './phaseBarStyle';
import { AnimatedBarFill } from '../../components/game/AnimatedBarFill';

interface TempHealthOverlayProps {
  /** Current HP on the bar the overlay is sitting on top of. */
  hp: number;
  /** Bonus temporary HP (yellow shield) the player has gained. */
  temphp: number;
  /** The bar's max-HP baseline. The overlay represents `temphp` as a fraction
   *  of this so it visually reads as "extra shield on top of base health". */
  maxhp: number;
  /** Fill direction mirrors the parent bar: player fills from the left,
   *  mirrored enemy fills from the right. */
  left: boolean;
}

/**
 * The gold temporary-HP overlay laid over the HP bar. Positioned to start
 * at the same edge as the live HP fill and extend for `temphp / maxhp` of the
 * slot's width. It can extend beyond the live HP fill without being clipped
 * to the remaining health. Renders nothing if
 * there is no temporary HP to show, or no live HP to anchor to.
 *
 * The gold tint is slightly semi-transparent so the live HP colour still reads
 * faintly through the shield instead of being fully replaced. Review feedback
 * on PR #8738: "make it semi-transparent so the player can 'see' the actual
 * hp behind VERY slightly".
 */
export const TempHealthOverlay: React.FC<TempHealthOverlayProps> = ({
  hp,
  temphp,
  maxhp,
  left,
}) => {
  if (temphp <= 0 || maxhp <= 0 || hp <= 0) return null;
  // Intentionally NOT clamped to 100: when temphp > maxhp the overlay must
  // extend past the slot's right edge so the player can see the bar holds more
  // shield than the base maxhp. The slot's overflow:hidden will clip it at
  // the slot edge, which still indicates "more than max" visually.
  const tempPct = (temphp / maxhp) * 100;
  // Inline style so the position/width numbers are read directly off the
  // rendered element in tests; sx would route them through emotion's class
  // names instead.
  const anchorStyle: React.CSSProperties = left ? { left: 0 } : { right: 0 };
  return (
    <AnimatedBarFill
      percentage={tempPct}
      left={left}
      data-testid="temp-health-overlay"
      style={{
        background: tempHealthGradient(left),
        ...anchorStyle,
        position: 'absolute',
        height: '100%',
        // Slightly semi-transparent so the underlying HP fill bleeds through
        // the gold tint instead of fully replacing it.
        opacity: 0.9,
        boxShadow: 'inset 0 0 6px rgba(255, 215, 0, 0.5)',
      }}
    >
      <Box sx={energyOverlaySx} />
    </AnimatedBarFill>
  );
};
