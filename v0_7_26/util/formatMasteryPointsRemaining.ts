/**
 * Format the displayed value for "Remaining mastery points".
 *
 * The underlying point calculation is fractional (e.g. dantian * 10 plus buff
 * contributions), but JavaScript's IEEE-754 subtraction produces artifacts
 * like 81.63999999999999 when subtracting integer upgrade costs from a
 * fractional total. Flooring the difference strips those artifacts and also
 * matches the design intent: the displayed value is a clean integer count of
 * points the player can still spend.
 *
 * @param totalPoints The player's available mastery points
 * @param usedPoints The integer sum of upgrade costs already applied
 * @returns A clean integer string suitable for UI display
 */
export const formatMasteryPointsRemaining = (
  totalPoints: number,
  usedPoints: number,
): string => {
  return Math.floor(totalPoints - usedPoints).toString();
};
