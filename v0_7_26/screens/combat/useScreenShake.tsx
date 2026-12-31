import { useContext, useEffect, useRef, useState } from 'react';
import { CombatContext } from '../../components/contexts/combat/combatContext';
import { VfxContext } from '../../components/contexts/vfx/vfxContext';

interface ScreenShakeConfig {
  intensity: number;
  duration: number;
  frequency?: number;
}

// Identity transform. This is the ONLY state the screen is ever allowed to
// rest in. Every code path below converges back to it; a shake is a brief,
// strictly time-bounded excursion away from this value.
const IDENTITY = 'translate3d(0, 0, 0)';

// Hard safety ceilings. No matter what intensity/quality/decay maths produce,
// the transform applied to the live combat view can never exceed these. This
// is what makes a corrupt config, a NaN, or a freak value physically incapable
// of flipping or warping the screen. Translation is capped well below anything
// that could push content off-screen; rotation is capped to a tiny tilt so the
// screen can never end up "at an angle" or "upside down".
const MAX_OFFSET_PX = 24;
const MAX_ROTATION_DEG = 2;

// Absolute wall-clock ceiling for any single shake, regardless of speedMult or
// config. Even if requestAnimationFrame never fires its terminating frame (tab
// backgrounded, frame throttling, GC stall), a setTimeout fallback forces the
// screen back to identity within this window. The screen can never be stuck.
const MAX_SHAKE_MS = 1200;

const clamp = (value: number, limit: number) => {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.max(-limit, Math.min(limit, value));
};

export const useScreenShake = (trigger: boolean, config: ScreenShakeConfig) => {
  const { speedMult } = useContext(CombatContext);
  const { quality, accessibilityMode } = useContext(VfxContext);
  const [isShaking, setIsShaking] = useState(false);
  const [transform, setTransform] = useState(IDENTITY);
  const animationRef = useRef<number | null>(null);
  const deadlineRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const startTimeRef = useRef<number>(0);

  // Latest render values, read by the running RAF closure. Without these refs
  // the shake loop would capture a stale speedMult/quality/config from the
  // frame it started on, so a mid-flight speed change could leave it running
  // against the wrong duration. Reading through refs means the loop always
  // sees current values.
  const speedMultRef = useRef(speedMult);
  const qualityRef = useRef(quality);
  const configRef = useRef(config);
  speedMultRef.current = speedMult;
  qualityRef.current = quality;
  configRef.current = config;

  // Single, idempotent stop path. Cancels any pending RAF and deadline timer
  // and snaps the screen back to identity. Every termination route funnels
  // through here so there is exactly one definition of "stopped and reset".
  const stop = () => {
    if (animationRef.current !== null) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (deadlineRef.current !== null) {
      clearTimeout(deadlineRef.current);
      deadlineRef.current = null;
    }
    startTimeRef.current = 0;
    setTransform(IDENTITY);
    setIsShaking(false);
  };

  const shake = (timestamp: number) => {
    if (!startTimeRef.current) {
      startTimeRef.current = timestamp;
    }

    const elapsed = timestamp - startTimeRef.current;
    const cfg = configRef.current;
    const adjustedDuration = cfg.duration * speedMultRef.current;

    // Any invalid duration, an overrun elapsed, or completion ends the shake.
    // A non-positive/non-finite duration makes `progress` negative or NaN,
    // which previously let the amplitude grow without bound (the "resonance
    // cascade"). Treating all of these as "done" guarantees convergence.
    if (
      !Number.isFinite(adjustedDuration) ||
      adjustedDuration <= 0 ||
      !Number.isFinite(elapsed) ||
      elapsed < 0 ||
      elapsed >= adjustedDuration ||
      elapsed >= MAX_SHAKE_MS
    ) {
      stop();
      return;
    }

    const progress = elapsed / adjustedDuration;

    // Exponential decay for natural feel. Bounded to [0,1] so it can only ever
    // shrink the amplitude, never amplify it.
    const decay = Math.max(0, Math.min(1, Math.pow(1 - progress, 2)));
    const frequency = cfg.frequency && cfg.frequency > 0 ? cfg.frequency : 20;

    // Quality scaling.
    const qualityMultiplier =
      qualityRef.current === 'high' ? 1 : qualityRef.current === 'medium' ? 0.6 : 0.3;
    const intensity = Number.isFinite(cfg.intensity) ? Math.abs(cfg.intensity) : 0;
    const maxOffset = intensity * decay * qualityMultiplier;

    // Every component is hard-clamped before it reaches the transform string,
    // so no input can ever produce an off-screen or flipped result.
    const x = clamp(Math.sin((elapsed * frequency) / 100) * maxOffset * Math.random(), MAX_OFFSET_PX);
    const y = clamp(Math.cos((elapsed * frequency) / 100) * maxOffset * Math.random(), MAX_OFFSET_PX);
    const rotation = clamp(
      Math.sin((elapsed * frequency) / 150) * maxOffset * 0.1,
      MAX_ROTATION_DEG,
    );

    setTransform(
      `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotate(${rotation.toFixed(3)}deg)`,
    );

    animationRef.current = requestAnimationFrame(shake);
  };

  useEffect(() => {
    // Only start on the rising edge of `trigger`. The loop self-terminates via
    // `stop()`, so we must not tear it down when `trigger` flips back to false
    // a moment later (that would freeze the screen at its last random offset).
    //
    // Gate on a positive speedMult: Very Fast clamps speedMult to 0 and Instant
    // to -1, both of which would yield an invalid duration. In those modes there
    // is no animation to shake alongside, so skip entirely.
    if (
      trigger &&
      speedMult > 0 &&
      !accessibilityMode &&
      quality !== 'low' &&
      quality !== 'off'
    ) {
      // Restart cleanly, never stacking loops or timers.
      stop();
      setIsShaking(true);
      startTimeRef.current = 0;
      animationRef.current = requestAnimationFrame(shake);

      // Independent wall-clock failsafe. Even if RAF stops delivering frames
      // (backgrounded tab, throttling) the screen is forced back to identity.
      deadlineRef.current = setTimeout(stop, MAX_SHAKE_MS);
    }
  }, [trigger]);

  // If accessibility / quality settings turn shake off, or speed drops to a
  // non-positive multiplier, while a shake is in flight, abort and reset
  // immediately rather than leaving the screen displaced.
  useEffect(() => {
    if (accessibilityMode || quality === 'low' || quality === 'off' || speedMult <= 0) {
      stop();
    }
  }, [accessibilityMode, quality, speedMult]);

  // Cleanup on unmount.
  useEffect(() => {
    return () => {
      stop();
    };
  }, []);

  return { transform, isShaking };
};

// Predefined shake configurations for different combat events
export const SHAKE_PRESETS = {
  light: { intensity: 2, duration: 200, frequency: 15 },
  medium: { intensity: 4, duration: 300, frequency: 20 },
  heavy: { intensity: 8, duration: 500, frequency: 25 },
  critical: { intensity: 12, duration: 600, frequency: 30 },
  spell: { intensity: 6, duration: 400, frequency: 18 },
  death: { intensity: 15, duration: 800, frequency: 12 },
};
