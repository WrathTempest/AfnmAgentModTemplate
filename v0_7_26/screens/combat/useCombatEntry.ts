import { useEffect, useMemo, useRef, useState } from 'react';
import type { Transition, TargetAndTransition } from 'motion/react';

// Total time the entire combat entry sequence is allowed to take. Both the
// characters sliding in and the UI swiping in must finish by this many seconds
// after the combat screen mounts.
export const COMBAT_ENTRY_DURATION = 1.5;

/**
 * Range for a single character's slide-in animation.
 *
 * Per the spec, each character must spend between 0.1s and 1s moving from the
 * edge of the screen to its resting position, and the whole sequence must
 * finish within 1.5s.
 */
const CHARACTER_DURATION_MIN = 0.1;
const CHARACTER_DURATION_MAX = 1.0;

// Fixed delay before the UI groups start swiping in. Every UI group shares
// the same delay (and the same spring config below) so the top bar, action
// bar and quick-use items all appear at the same time. Short so the UI
// begins swiping in just after the characters start populating, giving the
// scene a moment of "characters arriving first, UI settling in right after".
const UI_ENTRY_DELAY = 0.3;

// Small RNG + hashing helpers, defined up front so the builders below can
// use them without TS warning about use-before-define.

const lerp = (min: number, max: number, t: number) => min + (max - min) * t;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

const hashKey = (key: string): number => {
  let h = 2166136261;
  for (let i = 0; i < key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

// Mulberry32: small, fast, deterministic PRNG seeded by the slot key.
const mulberry32 = (a: number) => {
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

/**
 * Returns the props a framer-motion `motion.div` should receive to slide in
 * horizontally from a screen edge. The sign of the offset depends on which
 * side the element is anchored to: left-side characters come from the left
 * (negative x), right-side characters from the right (positive x).
 */
export interface CharacterEntryOptions {
  /** True if the character is anchored to the left side of the screen. */
  fromLeft: boolean;
  /** Stable key used to seed a randomised delay/duration for this slot. */
  slotKey: string;
  /** Total number of character slots being scheduled together. */
  totalSlots: number;
}

export interface CharacterEntryMotion {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
}

export const characterEntryMotion = ({
  fromLeft,
  slotKey,
  totalSlots,
}: CharacterEntryOptions): CharacterEntryMotion => {
  // Derive a stable random delay/duration from the slot key so React's
  // strict-mode double mount (and any unrelated re-renders) keep the same
  // animation, but a new combat (which remounts with a fresh key) gets a
  // fresh randomisation.
  const seed = hashKey(slotKey);
  const rng = mulberry32(seed);
  const duration = lerp(CHARACTER_DURATION_MIN, CHARACTER_DURATION_MAX, rng());
  // Spread the start times across the available window so multiple characters
  // stagger rather than all arriving in lockstep. We cap the latest start so
  // the final character always lands before COMBAT_ENTRY_DURATION.
  const maxStartForThis = COMBAT_ENTRY_DURATION - duration;
  const spread = Math.max(0, maxStartForThis);
  // Hash the slot index into the spread so each character lands at a unique
  // time, but jitter it within its own slice so it doesn't look mechanical.
  const slice = totalSlots > 0 ? spread / totalSlots : 0;
  const slotIndex = Math.abs(seed % 1000) % Math.max(1, totalSlots);
  const baseDelay = slice * slotIndex;
  const jitter = (rng() - 0.5) * slice * 0.6;
  const delay = clamp(baseDelay + jitter, 0, spread);

  const offScreenX = fromLeft ? '-110vw' : '110vw';

  return {
    initial: { x: offScreenX, opacity: 0 },
    animate: { x: 0, opacity: 1 },
    transition: {
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1], // ease-out expo
    },
  };
};

/**
 * Swipe in from the top of the screen (negative y) or the bottom (positive y)
 * with a small overshoot, then settle. Every UI group uses the same delay and
 * spring so the top bar, action bar and quick-use items all swipe in as one
 * cohesive unit rather than staggering.
 */
export interface UIEntryOptions {
  /** True if the element should swipe in from above the top of the screen. */
  fromTop: boolean;
}

export interface UIEntryMotion {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
}

export const uiEntryMotion = ({ fromTop }: UIEntryOptions): UIEntryMotion => {
  const offScreenY = fromTop ? '-110vh' : '110vh';

  // Spring tuned for a short, subtle settle. With stiffness 350 and mass 0.9,
  // this damping gives a damping ratio around 0.73 and about 3% overshoot:
  // the motion still swipes past its target before settling, but the bounce
  // is small and the spring lands in roughly 0.3s. With the 0.3s delay above
  // the UI reaches rest at about 0.58s after combat mounts, which is still
  // well before the last character finishes its own slide but gives the
  // player a beat to see the characters first. Type annotation avoids a
  // `as const` cast which the project's lint forbids.
  const transition: Transition = {
    type: 'spring',
    stiffness: 350,
    damping: 26,
    mass: 0.9,
    delay: UI_ENTRY_DELAY,
  };

  return {
    initial: { y: offScreenY, opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition,
  };
};

/**
 * Hook that returns the per-combat random sequence used to schedule the
 * character and UI entry animations. Memoised on mount so the values stay
 * stable across React's strict-mode double invocation and unrelated
 * re-renders. The component re-mounts on a new combat, which is exactly when
 * we want a fresh shuffle.
 */
export const useCombatEntry = () => {
  // Track that the entry sequence has begun. The mount time is captured here
  // and is the only thing downstream code should use to measure "how long
  // since combat started".
  const mountTimeRef = useRef<number>(Date.now());
  const [, force] = useState(0);

  useEffect(() => {
    // A no-op effect so the component isn't flagged as effectless when we
    // later extend this hook to also drive a completion callback.
    force((n) => n);
  }, []);

  return useMemo(
    () => ({
      mountTime: mountTimeRef.current,
      duration: COMBAT_ENTRY_DURATION,
    }),
    [],
  );
};
