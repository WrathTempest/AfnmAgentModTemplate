const TOTAL_ICONS = 5;

/** Splits approval/requirement into the five journal progress icons: `[filled, half, empty]`. */
export const calculateFilledIcons = (reputation: number, maxReputation: number): number[] => {
  const max = Number(maxReputation);
  if (!Number.isFinite(max) || max <= 0) {
    return [TOTAL_ICONS, 0, 0];
  }

  const current = Number(reputation);
  const clamped = Math.min(Math.max(Number.isFinite(current) ? current : 0, 0), max);
  const filledValue = (clamped / max) * TOTAL_ICONS;

  const fraction = filledValue % 1;
  const filled = Math.min(TOTAL_ICONS, Math.floor(filledValue) + (fraction > 0.75 ? 1 : 0));
  const half = fraction > 0.25 && fraction <= 0.75 && filled < TOTAL_ICONS ? 0.5 : 0;
  const empty = Math.max(0, TOTAL_ICONS - filled - (half > 0 ? 1 : 0));

  return [filled, half, empty];
};
