// Distance across the irregular working edge of the meadow. The same field
// determines where pigment ends in the soil, rock faces and vegetation.
export function finishAt(x: number, y: number) {
  const front =
    35.9 - 0.32 * (y - 9.5) + 2.15 * Math.sin(0.44 * y + 0.25) + 1.2 * Math.sin(0.72 * y - 0.6);
  const inlet = 2.4 * Math.exp(-((y - 14.5) ** 2) / 2.2);
  const run = front - x - inlet + 0.22 * Math.sin(1.25 * x + 0.77 * y);
  return Math.max(0, Math.min(1, 0.5 + run * 0.15));
}
