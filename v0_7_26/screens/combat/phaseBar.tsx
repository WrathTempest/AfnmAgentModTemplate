import { cssVariableStyle } from '../../util/inlineStyles';
import { Box } from '@mui/material';
import React from 'react';
import { safeUrlEncode } from '../../util/safeUrlEncode';
import hpBarFrameImg from '../../assets/ui/hpBar.png';
import { energyOverlaySx, phaseColors, phaseHpGradient, HP_FRAME_SLOT } from './phaseBarStyle';
import { computeHealthBarPercent } from '../../components/game/healthBarPercent';
import { AnimatedBarFill } from '../../components/game/AnimatedBarFill';

// Shared visual components for the enemy HP bar and the multi-phase staircase.
// The current phase's full HP bar (in CombatStatusFrame) and the basic
// preview/broken bars (in CombatEntityReadout) all render through the same fill
// so their look stays identical. Style helpers live in phaseBarStyle.ts.

interface PhaseBarFillProps {
  /** 0..100 fill width. */
  fillPct: number;
  hue: number;
  /** Fill grows from the outer (screen-edge) side: left for the player, right for the enemy. */
  left: boolean;
  /** The current bar shows a lagging afterimage behind the live fill; preview bars don't. */
  showAfterimage?: boolean;
  /** Overlays drawn inside the fill (barrier / temp-hp shading on the live bar). */
  children?: React.ReactNode;
}

/**
 * The shared bar body: dark track, an optional lagging afterimage, and the live
 * fill with border, inner glow, any overlay children, and the energy sheen.
 */
export const PhaseBarFill: React.FC<PhaseBarFillProps> = ({
  fillPct,
  hue,
  left,
  showAfterimage = false,
  children,
}) => {
  const c = phaseColors(hue);
  const gradient = phaseHpGradient(c, left);
  const startAnchor = left ? { left: 0 } : { right: 0 };
  const clampedFillPct = computeHealthBarPercent(fillPct, 100);

  return (
    <>
      <Box sx={{ position: 'absolute', width: '100%', height: '100%', background: '#1a1a1a' }} />
      {showAfterimage && (
        <AnimatedBarFill
          percentage={clampedFillPct}
          duration={1500}
          easing="ease-in-out"
          left={left}
          style={{
            position: 'absolute',
            height: '100%',
            filter: 'brightness(0.6) saturate(0.3)',
            ...startAnchor,
            background: gradient,
          }}
        />
      )}
      <AnimatedBarFill
        percentage={clampedFillPct}
        left={left}
        style={{
          position: 'absolute',
          height: '100%',
          overflow: 'hidden',
          ...startAnchor,
          background: gradient,
          border: `1px solid ${c.border}`,
          boxShadow: `inset 0 0 8px ${c.border}33`,
        }}
      >
        {children}
        <Box sx={energyOverlaySx} />
      </AnimatedBarFill>
    </>
  );
};

interface BasicPhaseBarProps {
  hue: number;
  left: boolean;
}

/**
 * A phase's health bar with no readout attached: a full HP bar in the phase's
 * colour dropped into the ornate HP-bar frame art. Used to preview phases the
 * enemy has yet to reach, and as the ghost that shatters when a phase breaks.
 * The frame (and its slot) mirror for the enemy so it matches the main readout.
 */
export const BasicPhaseBar: React.FC<BasicPhaseBarProps> = ({ hue, left }) => {
  const s = HP_FRAME_SLOT;
  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Fill sits in the frame's transparent slot, behind the frame art. */}
      <Box
        sx={{
          position: 'absolute',
          overflow: 'hidden',
        }}
        style={{
          left: `${left ? s.left : 100 - s.left - s.width}%`,
          top: `${s.top}%`,
          width: `${s.width}%`,
          height: `${s.height}%`,
        }}
      >
        <PhaseBarFill fillPct={100} hue={hue} left={left} />
      </Box>
      <Box
        sx={{
          position: 'absolute',
          inset: 0,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          pointerEvents: 'none',
        }}
        style={{
          backgroundImage: `url(${safeUrlEncode(hpBarFrameImg)})`,
          transform: left ? undefined : 'scaleX(-1)',
        }}
      />
    </Box>
  );
};

// How many vertical pieces the breaking bar splits into.
const SHARD_COUNT = 9;
const SPARK_COUNT = 10;

interface ShatterBurstProps {
  /** Colours the spark spray (the shards carry their own colour via `children`). */
  hue: number;
  /** Animation speeds track the combat speed slider. */
  speedMult: number;
  /** The framed bar to break: each shard is a clipped copy, so at rest they
   *  reconstruct it exactly and it is the bar itself that shatters. */
  children: React.ReactNode;
}

/**
 * A one-shot break played over a framed bar: the bar (`children`) is split into
 * jagged vertical pieces that flare white, then fly outward and fall while
 * spraying sparks. Each piece is a clipped copy of the same bar, so at rest they
 * reconstruct it exactly. All motion is derived from the piece index, so the
 * effect is stable across re-renders and needs no randomness. Used both for a
 * breaking phase (a preview bar) and for an entity's HP bar shattering on death.
 */
export const ShatterBurst: React.FC<ShatterBurstProps> = ({ hue, speedMult, children }) => {
  const c = phaseColors(hue);
  const dur = 720 * speedMult;

  return (
    <Box sx={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'visible' }}>
      {Array.from({ length: SHARD_COUNT }).map((_, i) => {
        const x0 = (i / SHARD_COUNT) * 100;
        const x1 = ((i + 1) / SHARD_COUNT) * 100;
        const sgn = i % 2 ? 1 : -1;
        const j = 6; // jag of the vertical break lines
        const clip = `polygon(${x0}% 0%, ${x1}% 0%, ${x1 - sgn * j}% 50%, ${x1}% 100%, ${x0}% 100%, ${x0 - sgn * j}% 50%)`;
        const dir = (i - (SHARD_COUNT - 1) / 2) / ((SHARD_COUNT - 1) / 2); // -1..1
        const dx = dir * 140;
        const rot = dir * 70 + sgn * 16;
        const fall = 110 + (i % 3) * 45;
        const pop = 20 + (i % 3) * 10;
        return (
          <Box
            key={i}
            sx={{
              position: 'absolute',
              inset: 0,
              transformOrigin: 'center',
              '@keyframes afnm-phasebar-9-animation-0': {
                '0%': {
                  opacity: 1,
                  filter: 'brightness(2.2)',
                  transform: 'translate(0, 0) rotate(0deg) scale(1)',
                },
                '14%': { filter: 'brightness(1.05)' },
                '20%': {
                  opacity: 1,
                  transform: 'var(--afnm-phasebar-9-0)',
                },
                '100%': {
                  opacity: 0,
                  filter: 'brightness(1)',
                  transform: 'var(--afnm-phasebar-9-1)',
                },
              },
            }}
            style={cssVariableStyle({
              '--afnm-phasebar-9-0': `translate(${dx * 0.3}px, -${pop}px) rotate(${rot * 0.3}deg) scale(1)`,
              '--afnm-phasebar-9-1': `translate(${dx}px, ${fall}px) rotate(${rot}deg) scale(0.85)`,
              clipPath: clip,
              animation: `afnm-phasebar-9-animation-0 ${dur}ms cubic-bezier(0.25, 0.55, 0.35, 1) forwards`,
            })}
          >
            {children}
          </Box>
        );
      })}

      {/* Sparks flung from the centre. */}
      {Array.from({ length: SPARK_COUNT }).map((_, i) => {
        const ang = (i / SPARK_COUNT) * Math.PI * 2;
        const d = 55 + (i % 4) * 24;
        const dx = Math.cos(ang) * d;
        const dy = Math.sin(ang) * d * 0.55 + 70;
        return (
          <Box
            key={`spark-${i}`}
            sx={{
              position: 'absolute',
              left: '50%',
              top: '50%',
              width: '4px',
              height: '4px',
              borderRadius: '50%',
              '@keyframes afnm-phasebar-10-animation-0': {
                '0%': {
                  opacity: 1,
                  transform: 'translate(-50%, -50%) scale(1)',
                },
                '100%': {
                  opacity: 0,
                  transform: 'var(--afnm-phasebar-10-0)',
                },
              },
            }}
            style={cssVariableStyle({
              '--afnm-phasebar-10-0': `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(0.3)`,
              background: c.bright,
              boxShadow: `0 0 6px ${c.bright}`,
              animation: `afnm-phasebar-10-animation-0 ${dur}ms ease-out forwards`,
            })}
          />
        );
      })}
    </Box>
  );
};

interface PhaseShatterBurstProps {
  hue: number;
  /** Mirrors the frame art to match the enemy readout. */
  left: boolean;
  /** Animation speeds track the combat speed slider. */
  speedMult: number;
}

/**
 * The break played when a multi-phase enemy's phase falls: the phase's framed
 * preview bar shatters in place. A thin wrapper over ShatterBurst that supplies
 * the full framed bar as the piece to break.
 */
export const PhaseShatterBurst: React.FC<PhaseShatterBurstProps> = ({ hue, left, speedMult }) => (
  <ShatterBurst hue={hue} speedMult={speedMult}>
    <BasicPhaseBar hue={hue} left={left} />
  </ShatterBurst>
);
