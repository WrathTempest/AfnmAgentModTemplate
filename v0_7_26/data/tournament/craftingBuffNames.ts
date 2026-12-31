import { focus } from '../crafting/focusActions';
import { insight } from '../crafting/insightActions';
import {
  compoundingPressure,
  highPressureForging,
} from '../crafting/pressureActions';
import {
  controlledChaos,
  efficientFusion,
  refiningRestoration,
} from '../crafting/mountainActions';
import {
  gentleReengergisation,
  resourcefulManipulation,
  skillfulManipulation,
} from '../crafting/buffActions';
import { forcedForging } from '../crafting/forgelordActions';
import { corruptedBlessing } from '../crafting/starObserverActions';

/**
 * The crafting buffs and stat lines the stands can read a player's build off, the crafting
 * counterpart to combatBuffNames.
 *
 * A crafting loadout has archetypes the same way a stance does: a crafter who banks Focus and
 * spends it in bursts looks nothing like one grinding Insight for control, or one running the
 * pot deliberately close to cracking on Pressure.
 *
 * Every name here is read off the definition that owns it rather than typed out again, so a
 * renamed buff breaks in one place instead of silently going quiet. It also keeps the strings
 * out of the translation extractor: these are lookup keys matched against a live buff's `name`,
 * and a copy of one reads to the extractor as a second, contextless translation of a word that
 * is translated properly elsewhere.
 */

/** Buffs the archetype commentary keys off by exact name. */
export const CRAFT_BUFF: Record<'focus' | 'insight' | 'pressure', string> = {
  /** Banked and spent to unlock certain actions. */
  focus: focus.name,
  /** Control per stack, bought with a much steeper qi cost. */
  insight: insight.name,
  /** Control per stack, bought with a much steeper stability cost. */
  pressure: compoundingPressure.name,
};

/** Buffs whose names carry a marker rather than being a fixed set. */
export const SUSPENDED_MARKER = 'Suspended';
export const DELAYED_MARKER = 'Delayed';
export const CASCADING_MARKER = 'Cascading';
export const CYCLING_MARKER = 'Cycling';
export const GOLDEN_PATH_MARKER = 'Golden Path';
export const HARMONIOUS_MARKER = 'Harmonious';
export const BRILLIANT_MARKER = 'Brilliant';
export const CORRUPTED_MARKER = 'Corrupted';

/** Buffs that make a working cheaper or steadier to run. */
export const EFFICIENCY_NAMES: string[] = [
  efficientFusion.name,
  resourcefulManipulation.name,
  skillfulManipulation.name,
  refiningRestoration.name,
  gentleReengergisation.name,
];

/** Buffs that trade safety for output. */
export const RECKLESS_NAMES: string[] = [
  controlledChaos.name,
  forcedForging.name,
  highPressureForging.name,
  corruptedBlessing.name,
];

/** Stack counts at which an archetype is worth remarking on, and again once it is a real run. */
export const FOCUS_BANKED = 2;
export const INSIGHT_BUILDING = 3;
export const INSIGHT_DEEP = 8;
export const PRESSURE_BUILDING = 3;
export const PRESSURE_DEEP = 8;
export const GOLDEN_PATH_DEEP = 3;

/** Live cost multipliers (100 is untouched) past which the bench is visibly cheap or dear. */
export const COST_CHEAP = 85;
export const COST_DEAR = 120;
/** Action success chance, as a fraction, at which the crafter has bought their way out of risk. */
export const SURE_HANDS = 0.2;
/** Crit chance at which the pot is landing outsized results often enough for the stands to notice. */
export const CRIT_HIGH = 60;
/** A chance-gated action at or below this probability reads as a genuine gamble. */
export const GAMBLE_ODDS = 0.75;
/** And at or below this, as a reckless one. */
export const LONG_ODDS = 0.45;
