import { EventStep, EVENT_STEP_KINDS } from '../types/event';

const eventStepKinds = new Set<string>(EVENT_STEP_KINDS);

/**
 * An array is a nested step list when its first entry carries a known step
 * `kind`. Shape-checking rather than listing the container kinds keeps the walk
 * working for step kinds added later.
 */
const isEventStepArray = (val: unknown): val is EventStep[] =>
  Array.isArray(val) &&
  val.length > 0 &&
  typeof (val[0] as { kind?: unknown }).kind === 'string' &&
  eventStepKinds.has((val[0] as EventStep).kind);

/**
 * Visits every step in an event tree, descending into nested step lists (choice
 * children, conditional branches, combat/tournament outcomes, and so on).
 *
 * A step's own fields are scanned for step lists, and arrays of wrapper objects
 * (a choice's `choices`, a conditional's `branches`) are looked through one
 * level to reach the lists they hold.
 */
export function forEachEventStep(steps: EventStep[], visit: (step: EventStep) => void): void {
  for (const step of steps) {
    visit(step);
    for (const val of Object.values(step as unknown as Record<string, unknown>)) {
      if (isEventStepArray(val)) {
        forEachEventStep(val, visit);
      } else if (Array.isArray(val)) {
        for (const item of val) {
          if (!item || typeof item !== 'object') continue;
          for (const nested of Object.values(item as Record<string, unknown>)) {
            if (isEventStepArray(nested)) {
              forEachEventStep(nested, visit);
            }
          }
        }
      }
    }
  }
}
