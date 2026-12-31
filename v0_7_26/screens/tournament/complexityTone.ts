import {
  COMPLEXITY_MAX,
  COMPLEXITY_MIN,
} from '../../data/tournament/tournamentCraftRound';
import { t } from '../../util/translation';

/**
 * How demanding a harmony is on the day, read at a glance.
 *
 * A crafting round asks the same quality of everyone whichever harmony is taken, so complexity
 * is pure cost: the low one is the working the judges laid the bench out for, and the high one
 * needs more Completion and Perfection for the same result. Low is always the good news, so it
 * carries the green the rest of the game uses for good news, and the punishing end carries the
 * red it uses for penalties.
 */

/** Complexity at or below which the judges have plainly laid the bench out for a harmony. */
export const SIMPLE_COMPLEXITY = 0.85;
/** Complexity at or above which a harmony is a punishing working today. */
export const PUNISHING_COMPLEXITY = 1.4;

export type ComplexityTone = 'simple' | 'ordinary' | 'punishing';

export const complexityTone = (complexity: number): ComplexityTone => {
  if (complexity <= SIMPLE_COMPLEXITY) return 'simple';
  if (complexity >= PUNISHING_COMPLEXITY) return 'punishing';
  return 'ordinary';
};

/**
 * How a harmony the player has never been taught is drawn, wherever the round's board appears.
 * Fading means one thing only: you cannot work in it. A board that also faded the expensive
 * harmonies would leave the player unable to tell which of the two it was saying.
 */
export const UNTAUGHT_COLOUR = '#6b6b6b';
export const UNTAUGHT_OPACITY = 0.3;

type Rgb = [number, number, number];

/** The uncoloured cream everything else on the board is written in. */
const NEUTRAL: Rgb = [230, 218, 178];
/** The cheapest working the board can draw. */
const EASIEST: Rgb = [125, 255, 138];
/** The dearest working the board can draw. */
const HARDEST: Rgb = [255, 122, 107];
/**
 * How far toward the end colour even the slightest deviation is taken. Without it a harmony
 * one percent off the usual difficulty would be written in a cream nobody could tell from
 * neutral, and the player would have to read the figure to know which way it fell.
 */
const MIN_TINT = 0.45;

const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

const mix = (from: Rgb, to: Rgb, amount: number): string => {
  const channel = (index: number): string =>
    Math.round(from[index] + (to[index] - from[index]) * amount)
      .toString(16)
      .padStart(2, '0');
  return `#${channel(0)}${channel(1)}${channel(2)}`;
};

/**
 * Green below the usual difficulty and red above it, deepening the further out it sits: a
 * harmony scraping under the usual difficulty is barely tinted, and the cheapest working the
 * board can draw is full green. Only a harmony sitting exactly on the usual difficulty is left
 * uncoloured, so the board never leaves the player to work out which side of the line a figure
 * falls on.
 */
export const complexityColour = (complexity: number): string => {
  if (complexity === 1) return mix(NEUTRAL, NEUTRAL, 0);
  const span = complexity < 1 ? 1 - COMPLEXITY_MIN : COMPLEXITY_MAX - 1;
  const distance = clamp01(Math.abs(complexity - 1) / span);
  return mix(NEUTRAL, complexity < 1 ? EASIEST : HARDEST, MIN_TINT + (1 - MIN_TINT) * distance);
};

/**
 * The neutral cream `complexityColour` falls back to is invisible on the parchment dialog in
 * light mode. In dark mode the cream is correct, so only the neutral case needs to swap. The
 * green and red ends of the ramp are vibrant enough to read on either background.
 */
export const complexityColourThemed = (complexity: number, isDark: boolean): string => {
  if (!isDark && complexity === 1) return '#3E2723';
  return complexityColour(complexity);
};

/** How far off the usual difficulty a harmony sits, in whole percent. */
const complexityPercent = (complexity: number): number => Math.round(Math.abs(complexity - 1) * 100);

/** The difficulty as the player reads it: "20% harder", "30% easier". */
export const complexityLabel = (complexity: number): string => {
  const percent = complexityPercent(complexity);
  // A noun phrase, so it drops into a sentence the way "20% harder" does.
  if (percent === 0) return t('usual difficulty');
  return complexity > 1
    ? t('{percent}% harder', { percent: String(percent) })
    : t('{percent}% easier', { percent: String(percent) });
};

/** The same figure squeezed onto the bracket board, where there is room for four characters. */
export const complexitySigned = (complexity: number): string => {
  const percent = complexityPercent(complexity);
  if (percent === 0) return t('usual');
  return complexity > 1
    ? t('+{percent}%', { percent: String(percent) })
    : t('-{percent}%', { percent: String(percent) });
};

/** What the harmony costs to work today, stated in the two figures a craft is judged on. */
export const complexityCostLine = (complexity: number): string => {
  const percent = complexityPercent(complexity);
  if (percent === 0) return t('Crafting in this harmony needs the usual Completion and Perfection.');
  return complexity > 1
    ? t('Crafting in this harmony needs {percent}% more Completion and Perfection today.', {
        percent: String(percent),
      })
    : t('Crafting in this harmony needs {percent}% less Completion and Perfection today.', {
        percent: String(percent),
      });
};
