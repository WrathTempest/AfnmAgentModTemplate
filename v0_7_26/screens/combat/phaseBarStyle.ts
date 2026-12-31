import { SxProps, Theme } from '@mui/material';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import energyOverlayImg from '../../assets/ui/energyOverlay.png';

// Shared styling for the enemy HP bar and the multi-phase staircase. Kept out of
// phaseBar.tsx so that file can export only components (react-refresh rule).

// The scrolling energy sheen laid over every filled bar.
export const energyOverlaySx: SxProps<Theme> = {
  position: 'absolute',
  width: '100%',
  height: '100%',
  backgroundImage: `url(${safeUrlEncode(energyOverlayImg)})`,
  backgroundSize: '600px auto',
  backgroundRepeat: 'repeat-x',
  backgroundPosition: '50% 50%',
  pointerEvents: 'none',
  mixBlendMode: 'overlay',
  opacity: 0.3,
};

// Each phase reads a different colour so a multi-phase enemy's bars are
// distinguishable at a glance. Hue rotates a fixed amount per phase index.
export const phaseHue = (phase: number): number => phase * 35;

export interface PhaseColors {
  dark: string;
  mid: string;
  bright: string;
  border: string;
}

export const phaseColors = (hue: number): PhaseColors => ({
  dark: `hsl(${hue}, 100%, 25%)`,
  mid: `hsl(${hue}, 100%, 35%)`,
  bright: `hsl(${hue}, 100%, 50%)`,
  border: `hsl(${hue}, 100%, 55%)`,
});

/**
 * Bars fill from the outer screen edge, so every gradient drawn inside a fill
 * has to run the other way on the enemy side: 90deg starts at the box's left
 * edge, which is where the player's fill starts but where the enemy's fill
 * ends. Without mirroring, the enemy's bars are an un-mirrored copy sitting
 * inside a mirrored frame, and the shading that should fade inward from the
 * outer edge fades outward instead.
 */
export const barGradientAngle = (left: boolean): string => (left ? '90deg' : '270deg');

export const phaseHpGradient = (c: PhaseColors, left: boolean): string =>
  `linear-gradient(${barGradientAngle(left)}, ${c.dark} 0%, ${c.mid} 30%, ${c.bright} 45%, ${c.mid} 100%)`;

/** The barrier bar's own fill. */
export const BARRIER_TINT = '#40E0D0';
export const barrierTier = (ratio: number): number => Math.max(0, Math.ceil(ratio) - 1);
export const barrierTierFilter = (tier: number): string =>
  `hue-rotate(${tier * 10}deg) brightness(${Math.min(1.8, 1 + tier * 0.1)})`;

export const barrierGradient = (left: boolean): string =>
  `linear-gradient(${barGradientAngle(left)}, #004B4B 0%, #008B8B 30%, #40E0D0 50%, #008B8B 100%)`;

/** Teal shading laid over the leading slice of the HP bar while barrier holds. */
export const barrierShadeGradient = (left: boolean): string =>
  `linear-gradient(${barGradientAngle(left)}, rgba(0, 75, 75, 0.9) 0%, rgba(0, 139, 139, 0.8) 20%, rgba(64, 224, 208, 0.9) 50%, rgba(64, 224, 208, 0.5) 80%, rgba(64, 224, 208, 0.1) 100%)`;

/** Gold shading laid over the leading slice of the HP bar for temporary health. */
export const tempHealthGradient = (left: boolean): string =>
  `linear-gradient(${barGradientAngle(left)}, rgba(180, 130, 0, 0.85) 0%, rgba(218, 165, 32, 0.75) 40%, rgba(255, 215, 0, 0.85) 70%, rgba(218, 165, 32, 0.6) 100%)`;

// --- Preview-bar frame (hpBar.png) geometry. Each upcoming/broken phase is a
// standalone framed HP bar; the fill drops into the frame's transparent slot,
// measured from the 1711x205 art as percentages. ---
export const PHASE_FRAME_ASPECT = 1711 / 205;
export const HP_FRAME_SLOT = { left: 4.73, top: 34.15, width: 90.41, height: 30.73 };

// --- Staircase geometry (in vw so the diagonal stays consistent). The final
// phase sits at the readout's canonical top/outer corner (zero offset); each
// earlier phase steps one increment down and toward screen centre. The vertical
// step is smaller than the frame height so the framed bars overlap. ---
export const PHASE_BAR_W_VW = 26;
export const PHASE_BAR_H_VW = PHASE_BAR_W_VW / PHASE_FRAME_ASPECT;
export const PHASE_STEP_X_VW = 1;
export const PHASE_STEP_Y_VW = 1;
