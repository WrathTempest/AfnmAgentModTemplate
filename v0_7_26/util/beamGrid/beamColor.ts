// Beam color: cyan for power 1, shifting toward magenta as power approaches 9.
// The simulator clamps power at 9, so anything beyond that is just rendered as
// the maximum-power colour.
export const getBeamColor = (power: number): string => {
  const normalizedPower = Math.min(Math.max(power, 1), 9);
  const t2 = (normalizedPower - 1) / 8;
  const r = Math.round(0 + t2 * 147);
  const g = Math.round(255 - t2 * 204);
  const b = Math.round(255 - t2 * 21);
  return `rgb(${r}, ${g}, ${b})`;
};
