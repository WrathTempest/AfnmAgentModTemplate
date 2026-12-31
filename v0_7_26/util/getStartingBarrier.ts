/** Apply the opening-barrier percentage, capped at Max Barrier and rounded down. */
export const getStartingBarrier = (percent: number, maxBarrier: number): number =>
  Math.min(Math.floor((maxBarrier * percent) / 100), Math.floor(maxBarrier));
