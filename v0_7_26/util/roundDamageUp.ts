/** Ignore multiplication noise such as 100 * 1.1 landing just above 110. */
export const roundDamageUp = (damage: number): number => {
  const whole = Math.floor(damage);
  if (whole > 0 && damage - whole <= Math.min(1e-9, damage * Number.EPSILON)) return whole;
  return Math.ceil(damage);
};
