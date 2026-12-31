/**
 * Fill percentage for the HP bar, clamped to [0, 100] so the bar cannot
 * overflow its parent. The bar renders its fill width as a percent value, so
 * an unclamped `(currentHp / maxHp) * 100` becomes > 100 when the player's
 * current HP is briefly greater than the new max HP, e.g. right after swapping
 * from armor with high max HP to armor with lower max HP. The unclamped value
 * made the fill box render wider than the bar's background, breaking the
 * outline. See issue #7352.
 */
export const computeHealthBarPercent = (currentHp: number, maxHp: number): number => {
  if (!Number.isFinite(maxHp) || maxHp <= 0) return 0;
  const raw = (currentHp / maxHp) * 100;
  return Math.max(0, Math.min(100, raw));
};