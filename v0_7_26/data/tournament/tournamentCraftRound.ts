import Prando from 'prando';

import { getRegisteredHarmonyOrder } from '../../harmony/order';
import { recipeHarmonyTypeToName, type RecipeHarmonyType } from '../../types/crafting';
import type { Realm } from '../../types/realm';
import { realms } from '../../types/realm';
import type { TournamentCraftSide } from '../../types/tournament';

/**
 * The rules of a crafting round: how demanding each harmony is on the day, and how good a
 * piece the field is expected to bring.
 *
 * NPC matches compare the pieces directly. The player's judges set a winning mark from
 * the opponent's piece. Harmony affects the work needed to reach that mark.
 *
 * Everything here is derived from the tournament's seed and the round index, so a round drawn
 * once is the same round on the next render, after a reload, and inside the cascade that
 * resolves it. Nothing about a crafting round is stored.
 */

/**
 * The lowest and highest complexity a harmony can be drawn at for a round. Complexity scales
 * the Completion and Perfection the craft asks for, so low is a simple working and high is a
 * punishing one. Exported because the board is coloured across exactly this range.
 */
export const COMPLEXITY_MIN = 0.6;
export const COMPLEXITY_MAX = 1.8;

/**
 * Expected NPC quality as a fraction of the realm benchmark.
 *
 * The climb between them is what matters. Set too high and the roll on top pushed the whole
 * field into the cap from the quarter finals onwards, so three rounds running asked for the
 * same thing; set too low and a final was won with three stars. Both have been shipped.
 */
const THRESHOLD_FIRST_FRACTION = 0.42;
const THRESHOLD_LAST_FRACTION = 0.85;

/** The lowest quality any round asks for, so the opening round of a low-realm card still asks. */
const THRESHOLD_FLOOR = 2;

/**
 * Spread of a crafter's quality roll around what their skill says they should make, and of the
 * skill itself. Both are deliberately tight: stacked, a wide roll and a wide skill reach half
 * again the round's mark, which buries the late rounds in the cap and leaves the early ones
 * scattered across every star on the board.
 */
const ROLL_MIN = 0.85;
const ROLL_MAX = 1.15;
const SKILL_MIN = 0.85;
const SKILL_MAX = 1.15;

/** How much harder or easier one crafter finds a given harmony than the field does. */
const BIAS_MIN = 0.7;
const BIAS_MAX = 1.5;

/** Each stack of a crafting pill an NPC has made lifts their later rolls by this much. */
const PILL_SKILL_PER_STACK = 0.02;

/** How demanding every harmony is for one round. */
export type HarmonyComplexity = Record<RecipeHarmonyType, number>;

/** A competitor's crafting hand: how good they are, and which harmonies come easily to them. */
export interface CrafterProfile {
  /** Multiplier on the round's expected quality. 1 makes exactly what is asked for. */
  skill: number;
  /** Per-harmony difficulty for this crafter alone, multiplied onto the round's complexity. */
  bias: HarmonyComplexity;
}

/** A stable stream for one round of one tournament, so every reader draws the same board. */
const roundRng = (seed: number, roundIndex: number): Prando =>
  new Prando(`craft-round:${seed}:${roundIndex}`);

/** A stable stream for one competitor, so their hand is the same wherever it is read. */
const crafterRng = (seed: number, fighterKey: string): Prando =>
  new Prando(`crafter:${seed}:${fighterKey}`);

/** Rounds to one decimal place, which is how every complexity and quality is shown. */
const oneDecimal = (value: number): number => Math.round(value * 10) / 10;

/**
 * How demanding each harmony is this round. Drawn fresh per round, then the easiest is
 * dropped to the bottom of the range so there is always one harmony the judges have plainly
 * laid the bench out for, rather than a board where every option asks the same.
 */
export function harmonyComplexity(seed: number, roundIndex: number): HarmonyComplexity {
  const rng = roundRng(seed, roundIndex);
  const drawn = {} as HarmonyComplexity;
  const harmonyOrder = getRegisteredHarmonyOrder();
  let easiest = harmonyOrder[0];
  for (const harmony of harmonyOrder) {
    drawn[harmony] = oneDecimal(rng.next(COMPLEXITY_MIN, COMPLEXITY_MAX));
    if (drawn[harmony] < drawn[easiest]) easiest = harmony;
  }
  drawn[easiest] = COMPLEXITY_MIN;
  return drawn;
}

/** The harmony the judges have laid the bench out for: the simplest working on the board. */
export function favouredHarmony(complexity: HarmonyComplexity): RecipeHarmonyType {
  return getRegisteredHarmonyOrder().reduce((a, b) =>
    complexity[b] < complexity[a] ? b : a,
  );
}

/**
 * The realm benchmark for NPC quality rolls and between-round pill awards. Promotions
 * use the entrant's realm and the shared recipe realm. Player pieces can exceed it.
 */
export function maxCraftQuality(cardRealm: Realm, crafterRealm: Realm = cardRealm): number {
  return Math.max(1, realms.indexOf(crafterRealm) + realms.indexOf(cardRealm));
}

/**
 * The quality this round expects, in stars. Climbs from a competent craft in the
 * opening round to very near the ceiling in the final, so the field has to get
 * better as the card goes on rather than repeating one good piece.
 */
export function craftThreshold(
  max: number,
  roundIndex: number,
  totalRounds: number,
  cardRealm?: Realm,
): number {
  const span = Math.max(1, totalRounds - 1);
  const progress = Math.min(1, Math.max(0, roundIndex / span));
  const fraction =
    THRESHOLD_FIRST_FRACTION + (THRESHOLD_LAST_FRACTION - THRESHOLD_FIRST_FRACTION) * progress;
  const expected = oneDecimal(max * fraction);
  if (cardRealm === 'qiCondensation') {
    return Math.max(1, oneDecimal(expected / 2));
  }
  return Math.max(THRESHOLD_FLOOR, expected);
}

/**
 * A competitor's crafting hand, derived from their identity and the tournament's
 * seed. Fighters are drawn as combat builds and there is nothing on a build that
 * says how well its owner reads a cauldron, so the hand is derived the same way the
 * field itself is: from the seed, once, for good.
 */
export function crafterProfile(seed: number, fighterKey: string): CrafterProfile {
  const rng = crafterRng(seed, fighterKey);
  const bias = {} as HarmonyComplexity;
  for (const harmony of getRegisteredHarmonyOrder()) {
    bias[harmony] = oneDecimal(rng.next(BIAS_MIN, BIAS_MAX));
  }
  return { skill: oneDecimal(rng.next(SKILL_MIN, SKILL_MAX)), bias };
}

/**
 * The harmony a competitor commits to: the one that is simplest for them once the round's
 * complexity and their own difficulty with it are put together. A crafter at home in a
 * harmony the judges are punishing will still take it over an easy one they cannot work.
 */
export function chooseCrafterHarmony(
  profile: CrafterProfile,
  complexity: HarmonyComplexity,
): RecipeHarmonyType {
  const harmonyOrder = getRegisteredHarmonyOrder();
  let best = harmonyOrder[0];
  let bestCost = Infinity;
  for (const harmony of harmonyOrder) {
    const cost = complexity[harmony] * profile.bias[harmony];
    if (cost < bestCost) {
      bestCost = cost;
      best = harmony;
    }
  }
  return best;
}

/**
 * What one competitor puts on the board this round: the harmony they took and the quality
 * they reached in it. The roll is wide on purpose, so a strong crafter having a bad day can
 * lose to a weaker one who nailed it.
 *
 * `pillStacks` is how many crafting pills they have made earlier in the card, each of which
 * lifts what they can reach.
 */
export function rollCrafterSide(
  seed: number,
  roundIndex: number,
  fighterKey: string,
  /** The NPC's realm benchmark from {@link maxCraftQuality}. */
  maxQuality: number,
  totalRounds: number,
  pillStacks: number,
  cardRealm?: Realm,
  qualityBonus = 0,
): TournamentCraftSide {
  const complexity = harmonyComplexity(seed, roundIndex);
  const profile = crafterProfile(seed, fighterKey);
  const harmony = chooseCrafterHarmony(profile, complexity);

  // The roll is drawn per round as well as per crafter, so the same fighter making
  // the same choice in a later round is a fresh piece rather than a repeat.
  const rng = new Prando(`craft-roll:${seed}:${roundIndex}:${fighterKey}`);
  const expected = craftThreshold(maxQuality, roundIndex, totalRounds, cardRealm);
  const skill = profile.skill + pillStacks * PILL_SKILL_PER_STACK;
  // Deliberately NOT divided by the working they chose. A competitor always takes the
  // simplest harmony open to them, so the chosen working is systematically below average and
  // dividing by it inflates the whole field's quality, pushing the bar the player has to
  // clear up with it. Complexity is what a competitor traded away to reach this number, not a
  // multiplier on top of it, so the field stays calibrated on the round's expectation.
  const rolled = Math.max(0, oneDecimal(expected * skill * rng.next(ROLL_MIN, ROLL_MAX) + qualityBonus));
  // Keep the seeded NPC field one star below its realm benchmark before the judges set the mark.
  const quality = Math.min(Math.max(0, maxQuality - 1), rolled);

  return { harmony, quality };
}

/** The judges require 70% of the original whole-star winning mark, rounded to a whole star. */
export function starsToBeat(opponent: TournamentCraftSide): number {
  return Math.max(1, Math.round(((starsMade(opponent) + 1) * 7) / 10));
}

/** The whole stars a piece is shown as. A piece is stamped in whole stars, so 2.7 is a 2. */
export function starsMade(side: TournamentCraftSide): number {
  return Math.floor(Math.max(0, side.quality));
}

/** Display name for a harmony, used wherever the round's board is drawn. */
export const harmonyName = (harmony: RecipeHarmonyType): string => recipeHarmonyTypeToName[harmony];
