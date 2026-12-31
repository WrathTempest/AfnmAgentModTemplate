import { useMemo, useRef } from 'react';
import type { Transition, TargetAndTransition } from 'motion/react';

// Total time the entire crafting entry sequence is allowed to take. This is
// intentionally larger than combat's budget (1.5s) because the parabola
// entry of the cauldron ingredients plus the action wave push the timing
// out a little. Mirrors the structure in useCombatEntry.ts so a future
// reader can compare the two screens side-by-side.
export const CRAFTING_ENTRY_DURATION = 2.0;

// Completion / perfection / stability bars live at the top of the screen and
// share a single slide-in. They use the same spring config as combat's top
// bar so the feel is consistent across screens.
const TOP_BAR_DELAY = 0.2;

// Qi pool + buff row live on the left side of the screen and slide in from
// the left. They start a touch later than the top bars so the eye lands on
// the character's portrait first, then the UI settles in around it.
const LEFT_SIDE_DELAY = 0.3;

// Cauldron ingredients drop in from just above the cauldron. A small
// delay keeps the ingredients from starting their fall before the
// player has had a chance to register where the cauldron is.
const CAULDRON_DELAY = 0.1;

// How far above the cauldron centre each ingredient starts its drop,
// in pixels. Sized so the ingredient clearly enters from well above
// the cauldron's top edge, with a fall long enough to read as a drop
// rather than a small pop.
const INGREDIENT_DROP_DISTANCE = 300;

// Action list wave: each ability pops in from the bottom, one after another.
// The wave itself starts soon after the cauldron drop begins so the screen
// reads as a single composed motion rather than four disconnected things.
const ACTION_WAVE_DELAY = 0.3;

// Total length of the action wave in seconds. Per the spec, every
// technique must be on screen by this many seconds after the wave starts,
// regardless of how many techniques are slotted. The per-action duration
// and the gap between adjacent starts both scale with `total` so a short
// list gets long, roomy pops and a long list gets a tight cascade.
const ACTION_WAVE_DURATION = 0.5;

// Lower bound on the per-action duration. Even for a fully slotted bar
// we never want a single button to flash in faster than this, otherwise
// the motion looks like a glitch rather than a wave.
const MIN_ACTION_DURATION = 0.15;

// Per-ingredient budget in seconds. The cauldron always showcases
// exactly 3 ingredients. Combined with INGREDIENT_DROP_GAP below,
// the three ingredients overlap and the whole wave finishes in
// 2 * INGREDIENT_DROP_GAP + INGREDIENT_PARABOLA_DURATION = 0.31s.
const INGREDIENT_PARABOLA_DURATION = 0.15;

// Gap between consecutive ingredient starts in seconds. Smaller than
// the per-ingredient budget so adjacent ingredients overlap and the
// cauldron fills up faster than a strict queue would.
const INGREDIENT_DROP_GAP = 0.08;

// UI groups (top bars, left side) share the same spring as combat so the
// two screens feel like the same game.
const UI_GROUP_TRANSITION: Transition = {
  type: 'spring',
  stiffness: 350,
  damping: 26,
  mass: 0.9,
};

export interface UIEntryMotion {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
}

/**
 * Slide in from above the top of the screen, overshoot, then settle back
 * into place. Used by the completion / perfection / stability bars.
 */
export const topBarEntryMotion = (): UIEntryMotion => ({
  initial: { y: '-110vh', opacity: 0 },
  animate: { y: 0, opacity: 1 },
  transition: { ...UI_GROUP_TRANSITION, delay: TOP_BAR_DELAY },
});

/**
 * Slide in from the left edge of the screen and ease out into place. Used
 * by the qi pool and the buff row, which both sit on the left side of the
 * crafting screen.
 */
export const leftSideEntryMotion = (): UIEntryMotion => ({
  initial: { x: '-110vw', opacity: 0 },
  animate: { x: 0, opacity: 1 },
  transition: { ...UI_GROUP_TRANSITION, delay: LEFT_SIDE_DELAY },
});

export interface CauldronIngredientMotionOptions {
  /** Index of this ingredient (0, 1, 2). Used to stagger the start time. */
  index: number;
  /** Total number of ingredients being scheduled together. */
  total: number;
}

export interface CauldronIngredientMotion {
  initial: TargetAndTransition;
  animate: TargetAndTransition;
  transition: Transition;
}

/**
 * Fade in the cauldron itself. The visible ingredients inside the cauldron
 * are animated separately by `ingredientParabolaMotion`, which actually
 * arcs them in from the bottom-left corner. This entry just makes sure
 * the cauldron container is invisible until the parabola has had a moment
 * to start.
 */
export const cauldronEntryMotion = (): UIEntryMotion => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: {
    duration: 0.4,
    delay: CAULDRON_DELAY,
  },
});

export interface ActionEntryMotionOptions {
  /** Position of this action within the action list. */
  index: number;
  /** Total number of actions being scheduled together. */
  total: number;
}

export const actionEntryMotion = ({ index, total }: ActionEntryMotionOptions): UIEntryMotion => {
  // Pick a per-action duration that gets shorter as the action list
  // grows, but never faster than MIN_ACTION_DURATION. For a single
  // technique the action gets the full ACTION_WAVE_DURATION so it does
  // not feel artificially snappy. The gap is whatever is left of the
  // wave window after the last action starts.
  const safeTotal = Math.max(1, total);
  const rawDuration = ACTION_WAVE_DURATION / safeTotal;
  const duration = Math.max(MIN_ACTION_DURATION, Math.min(ACTION_WAVE_DURATION, rawDuration));
  const gap = safeTotal <= 1 ? 0 : (ACTION_WAVE_DURATION - duration) / (safeTotal - 1);
  const delay = ACTION_WAVE_DELAY + index * gap;

  return {
    initial: { y: '110vh', opacity: 0 },
    animate: { y: 0, opacity: 1 },
    transition: {
      // Tween rather than spring so the per-action duration matches
      // the budget exactly. Ease-out gives the "fast wave" feel; a
      // spring overshoot at this speed reads as a glitch.
      type: 'tween',
      duration,
      delay,
      ease: [0.16, 1, 0.3, 1],
    },
  };
};

export interface IngredientDropTimingOptions {
  /** Zero-based index of this ingredient within the wave. */
  index: number;
}

export interface IngredientDropTiming {
  /** Per-ingredient flight duration in seconds. */
  duration: number;
  /** Delay before this ingredient's flight starts, relative to mount. */
  delay: number;
  /** How far above the cauldron centre the ingredient starts, in px. */
  startY: number;
}

/**
 * Per-ingredient timing + start position for the drop-in. The cauldron
 * always shows exactly 3 ingredients. The gap is smaller than the
 * per-ingredient budget so adjacent drops overlap and the cauldron
 * fills up faster than a strict queue would. The wave finishes in
 * 2 * INGREDIENT_DROP_GAP + INGREDIENT_PARABOLA_DURATION = 0.31s.
 */
export const ingredientDropTiming = ({
  index,
}: IngredientDropTimingOptions): IngredientDropTiming => {
  const duration = INGREDIENT_PARABOLA_DURATION;
  const delay = CAULDRON_DELAY + index * INGREDIENT_DROP_GAP;
  return { duration, delay, startY: -INGREDIENT_DROP_DISTANCE };
};

/**
 * Hook that returns a stable per-crafting-session reference to the entry
 * sequence start. Mirrors `useCombatEntry` even though we don't currently
 * use the timestamp downstream, so a future addition (e.g. a callback when
 * the sequence ends) can drop in without restructuring the call site.
 */
export const useCraftingEntry = () => {
  const mountTimeRef = useRef<number>(Date.now());

  return useMemo(
    () => ({
      mountTime: mountTimeRef.current,
      duration: CRAFTING_ENTRY_DURATION,
    }),
    [],
  );
};
