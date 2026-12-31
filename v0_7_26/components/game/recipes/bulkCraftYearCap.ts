/**
 * Hard cap on how many in-game years a single bulk instant craft may advance
 * the calendar. Pinned to 3 years per maintainer request in issue #8172: even
 * on long-lived characters, the age cap (lifespan - 20 years) could still
 * authorise hundreds of in-game years of synchronous crafting, which froze
 * the renderer for multiple minutes. 3 years keeps the worst case bounded
 * while still letting the player batch a meaningful number of crafts.
 */
export const MAX_BULK_CRAFT_YEARS = 3;

/** In-game days per year. Matches the calendar used by `advanceDays`. */
export const DAYS_PER_YEAR = 360;

/**
 * Maximum number of bulk crafts permitted by the year cap alone.
 *
 * Returns 0 for non-positive `days` so the caller can short-circuit the
 * dialog when a recipe provides no usable day-cost (defensive guard against
 * bad recipe data, mirrors the existing `safeAgeMax` branch).
 */
export const computeBulkCraftYearCap = (
  days: number,
  maxYears: number = MAX_BULK_CRAFT_YEARS,
  daysPerYear: number = DAYS_PER_YEAR,
): number => {
  if (days <= 0 || maxYears <= 0 || daysPerYear <= 0) return 0;
  return Math.floor((maxYears * daysPerYear) / days);
};
