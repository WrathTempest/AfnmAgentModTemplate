import { calcSublimeQuality } from '../../util/craftingUtils';

/**
 * Where a craft stands against a custom threshold.
 *
 * Quality comes off Perfection, but not one for one: every threshold crossed past the
 * ones the perfect and sublime results already spend is one tier. The player can read
 * Perfection on its own bar and still have no idea how many tiers it is worth, which is
 * the only thing a custom threshold cares about, so the same figures are read a second
 * way here in the tiers the mark is counted in.
 *
 * The bar runs from nothing to the mark, so a full bar has cleared it and anything past
 * it spills over the way Completion does: tiers past the mark are still worth having.
 */
export interface CraftThresholdProgress {
  /** Tiers already banked, whatever happens from here. */
  sure: number;
  /** Tiers if the threshold currently in reach is crossed. */
  possible: number;
  /** Tiers needed to clear the mark. */
  needed: number;
  /** Tiers banked as a percentage of the mark. 100 is a cleared mark. */
  percent: number;
  /** The same figure once the pending threshold lands, or undefined when nothing is in reach. */
  previewPercent: number | undefined;
  /** True once the craft has banked enough tiers to clear the mark as it stands. */
  cleared: boolean;
}

export const craftThresholdProgress = (
  perfection: { guaranteed: number; bonusChance: number },
  hasSublimeItem: boolean,
  needed: number,
): CraftThresholdProgress => {
  const sure = Math.max(0, calcSublimeQuality(perfection.guaranteed, hasSublimeItem));
  const possible =
    perfection.bonusChance > 0
      ? Math.max(sure, calcSublimeQuality(perfection.guaranteed + 1, hasSublimeItem))
      : sure;

  // A mark that asks for nothing is already cleared, so the bar is full rather than
  // dividing by a mark of zero.
  const asPercent = (tiers: number): number => (needed > 0 ? (tiers / needed) * 100 : 100);
  return {
    sure,
    possible,
    needed,
    percent: asPercent(sure),
    previewPercent: possible > sure ? asPercent(possible) : undefined,
    cleared: sure >= needed,
  };
};
