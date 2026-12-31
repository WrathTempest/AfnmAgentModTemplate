/**
 * Day-cap maths for the Meditation dialog. Pulled out of MeditationDialog so
 * the caps can be unit-tested without rendering the full dialog (which
 * requires the Redux store, audio context, mui theme, etc).
 *
 * The slider is intentionally capped at one year (360 days - the in-game month
 * is 30 days, see `getDaysToNextMonth`) so the player cannot queue more than
 * a year of meditation in a single click. The "Max Qi" and "Next Month"
 * buttons must produce values that stay within the slider's range for the
 * same reason - issue #9122 catches the Max Qi button allowing values above
 * this cap.
 */

export const DAYS_PER_YEAR = 360;
export const DEFAULT_MAX_DAYS = DAYS_PER_YEAR;

export interface MeditationDayCaps {
  /** Days at the current qiPerDay needed to fill the player's qi pool. */
  daysToMaxQi: number;
  /** Days of meditation the player can afford at the current cost. */
  maxAffordableDays: number;
  /** Slider's hard upper bound (capped at DEFAULT_MAX_DAYS). */
  maxSlider: number;
  /** Value the "Max Qi" button sets - must stay within the slider's range. */
  maxDays: number;
}

export const computeMeditationDayCaps = (params: {
  qiPerDay: number;
  costPerDay: number;
  playerQi: number;
  maxQi: number;
  money: number;
}): MeditationDayCaps => {
  const { qiPerDay, costPerDay, playerQi, maxQi, money } = params;

  const remainingQi = maxQi - playerQi;
  const daysToMaxQi = qiPerDay > 0 ? Math.ceil(remainingQi / qiPerDay) : 30;

  const maxAffordableDays = costPerDay > 0 ? Math.floor(money / costPerDay) : DEFAULT_MAX_DAYS;

  const maxSlider = Math.min(maxAffordableDays, DEFAULT_MAX_DAYS);

  // The Max Qi button must stay within the slider's range, so the same
  // yearly cap applies (issue #9122). Without this the button could set
  // meditateDays above the slider's `max`, producing a rendered value the
  // slider could not otherwise display.
  const maxDays = Math.min(daysToMaxQi, maxAffordableDays, DEFAULT_MAX_DAYS);

  return { daysToMaxQi, maxAffordableDays, maxSlider, maxDays };
};
