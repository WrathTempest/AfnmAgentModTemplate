// Render-facing types shared across the tournament bracket modules.
import type { Translatable } from '../../types/translatable';

/** A fighter reduced to the two poses the bracket needs plus a display caption. */
export interface FighterRef {
  key: string;
  idle: string;
  hit: string;
  name: Translatable;
}

/** Which competitor of a match: `first` (top / the player when present) or `second`. */
export type Side = 'first' | 'second';

/** Per-match animation phase during a resolution cascade. */
export type MatchAnimState = 'unresolved' | 'clash' | 'resolved';

/** A standing chip (standee) with everything the render needs, positioned in world space. */
export interface ChipView {
  key: string;
  idle: string;
  hit: string;
  x: number;
  y: number;
  pose: 'idle' | 'hit';
  facing: 1 | -1;
  opacity: number;
  clash: '' | 'top' | 'bottom';
  slideMs: number;
  z: number;
  /** Multiplier on CHIP_HEIGHT for this piece. Defaults to 1; the standings podium scales its
   *  fighters up so they fill the podium art without resizing every fighter in the bracket. */
  scale?: number;
}

/** Transform-camera state: the world point centred on screen, the zoom, and the tween time. */
export interface CameraState {
  cx: number;
  cy: number;
  scale: number;
  ms: number;
}
