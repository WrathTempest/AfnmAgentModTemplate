import { getCraftingCostMultiplier } from '../../util/craftingCostStats';
import { useCallback, useRef } from 'react';
import { useSelector } from 'react-redux';
import type { RootState } from '../../store';
import {
  CRAFT_GENERIC,
  CRAFT_STATE_LINES,
  HARMONY_LINES,
} from '../../data/tournament/craftCommentary';
import { createLinePicker } from '../../data/tournament/pickLine';
import { starsToBeat } from '../../data/tournament/tournamentCraftRound';
import {
  BRILLIANT_MARKER,
  CASCADING_MARKER,
  CORRUPTED_MARKER,
  COST_CHEAP,
  COST_DEAR,
  CRAFT_BUFF,
  CRIT_HIGH,
  CYCLING_MARKER,
  DELAYED_MARKER,
  EFFICIENCY_NAMES,
  FOCUS_BANKED,
  GAMBLE_ODDS,
  GOLDEN_PATH_MARKER,
  HARMONIOUS_MARKER,
  INSIGHT_BUILDING,
  INSIGHT_DEEP,
  LONG_ODDS,
  PRESSURE_BUILDING,
  PRESSURE_DEEP,
  RECKLESS_NAMES,
  SURE_HANDS,
  SUSPENDED_MARKER,
} from '../../data/tournament/craftingBuffNames';
import { getBonusAndChance, getVariablesFromCraftingEntity } from '../../util/craftingUtils';
import type { CraftingEntity } from '../../types/entity';
import type { ActionTracking, HarmonyData, ProgressState } from '../../types/craftingState';
import type { RecipeHarmonyType } from '../../types/crafting';
import { t } from '../../util/translation';

/* Crowd commentary for the player's own bench in a tournament crafting round, the crafting
 * counterpart to useCombatCommentary. It reads REAL craft state each time the stands speak:
 * the harmony being worked and the live data that harmony keeps (heat in a forge pot, charges
 * in an alchemical one, the depth of a resonance, whether the last echo matched), plus the
 * cauldron's condition, the harmony held, the danger bars and where the piece stands against
 * the mark the opponent set. */

/** Fractions below which the stands start to worry. */
const STABILITY_ALARM = 0.25;
const POOL_ALARM = 0.2;
const TOXICITY_ALARM = 0.75;
/** Fraction of the completion target past which the piece is coming off the fire. */
const CLOSING_FRACTION = 0.8;
/** Actions at the start of a craft that still read as the opening. */
const OPENING_STEPS = 2;
/** Harmony held above / below which the pot is visibly in or out of tune. */
const HARMONY_HIGH = 75;
const HARMONY_LOW = 25;
/** Resonance depth the stands can hear building, and the depth that reads as a real run. */
const RESONANCE_BUILDING = 4;
const RESONANCE_DEEP = 10;
/** Inscribed blocks closed, and pattern stacks held, worth remarking on. */
const INSCRIPTION_BLOCKS = 2;
const INSCRIPTION_STACKS = 8;
/** Actions in an inscribed block (1 stabilize, 1 support, 1 fusion, 2 refine). */
const INSCRIPTION_BLOCK_SIZE = 5;
/** Charges an alchemical pot merges into a reaction. */
const ALCHEMICAL_CHARGES = 3;

// One picker at module scope, so its memory of recent lines survives the whole craft and the
// crowd keeps saying other things instead of looping one call.
const pick = createLinePicker();

/** Everything the stands can read off the pot, gathered once per line. */
export interface CraftMetrics {
  step: number;
  stabilityFrac: number;
  poolFrac: number;
  toxicityFrac: number;
  completionFrac: number;
  /** Stars the piece is currently worth, by the same rule a sublime craft is graded on. */
  quality: number;
  /** Stars it has to reach to take the match, or null outside a contest craft. */
  required: number | null;
  harmony: number;
  condition: ProgressState['condition'];
  harmonyType: RecipeHarmonyType;
  harmonyData: HarmonyData | undefined;
  pillsTaken: number;
}

/**
 * States the harmony being worked is currently in, read off the data that harmony keeps.
 * Each is a CRAFT_STATE_LINES key. The caller weights every returned state up, so a pot in
 * several of them draws varied chatter rather than one bucket.
 */
export const harmonyStates = (harmonyType: RecipeHarmonyType, data: HarmonyData | undefined): string[] => {
  const out: string[] = [];
  switch (harmonyType) {
    case 'forge': {
      // Fusion raises the heat by two and everything else drops it by one; the bands that
      // reward and punish are 4-6 and the extremes.
      const heat = data?.forgeWorks?.heat;
      if (heat === undefined) break;
      if (heat <= 0) out.push('forgeHeatFrozen');
      else if (heat <= 3) out.push('forgeHeatLow');
      else if (heat <= 6) out.push('forgeHeatPerfect');
      else if (heat <= 9) out.push('forgeHeatHigh');
      else out.push('forgeHeatOverblown');
      break;
    }
    case 'alchemical': {
      const arts = data?.alchemicalArts;
      if (!arts) break;
      if (arts.lastCombo.length >= ALCHEMICAL_CHARGES) out.push('alchemicalReaction');
      if (arts.charges.length > 0 && arts.charges.length < ALCHEMICAL_CHARGES) {
        out.push('alchemicalCharging');
      }
      break;
    }
    case 'inscription': {
      const patterns = data?.inscribedPatterns;
      if (!patterns) break;
      if (patterns.currentBlock.length >= INSCRIPTION_BLOCK_SIZE - 1) {
        out.push('inscriptionBlockClosing');
      }
      if (patterns.completedBlocks >= INSCRIPTION_BLOCKS) out.push('inscriptionBlocks');
      if (patterns.stacks >= INSCRIPTION_STACKS) out.push('inscriptionStacks');
      break;
    }
    case 'resonance': {
      const res = data?.resonance;
      if (!res) break;
      if (res.pendingResonance !== undefined) out.push('resonanceBreaking');
      else if (res.strength >= RESONANCE_DEEP) out.push('resonanceDeep');
      else if (res.strength >= RESONANCE_BUILDING) out.push('resonanceBuilding');
      break;
    }
    case 'enhancingEcho': {
      const echo = data?.enhancingEcho;
      if (!echo) break;
      if (echo.lastOutcome === 'discord') out.push('echoDiscord');
      else if (echo.lastOutcome === 'echo') out.push('echoLanded');
      if (echo.attunedType !== undefined) out.push('echoAttuned');
      break;
    }
    case 'eccentricDecree': {
      const decree = data?.eccentricDecree;
      if (!decree) break;
      if (decree.crackBar) out.push('decreeStray');
      else if (decree.pulseBar) out.push('decreeHit');
      out.push(decree.focusedBar === 'completion' ? 'decreeCompletion' : 'decreePerfection');
      break;
    }
    case 'formless':
      out.push('formlessGrind');
      break;
  }
  return out;
};

/**
 * States the player's own build is in, read off the buffs their loadout has actually put on
 * them and the live cost lines those buffs produce. This is the crafting answer to combat's
 * per-school signature states: it is what makes the stands react to how this crafter plays
 * rather than to the bars alone.
 */
export const buildStates = (
  entity: CraftingEntity,
  variables: Record<string, number>,
  poolFrac: number,
  step: number,
  focusDropped: boolean,
): string[] => {
  const out: string[] = [];
  const stacksOf = (name: string) => entity.buffs.find((b) => b.name === name)?.stacks ?? 0;
  const includes = (marker: string) => entity.buffs.some((b) => b.name.includes(marker));
  const hasAny = (names: readonly string[]) =>
    names.some((n) => entity.buffs.some((b) => b.name === n));
  const deepest = (marker: string) =>
    entity.buffs.filter((b) => b.name.includes(marker)).reduce((m, b) => Math.max(m, b.stacks ?? 0), 0);

  // The three resource archetypes, each with a shallow and a committed reading.
  if (focusDropped) out.push('buildFocusSpent');
  else if (stacksOf(CRAFT_BUFF.focus) >= FOCUS_BANKED) out.push('buildFocus');

  const insight = stacksOf(CRAFT_BUFF.insight);
  if (insight >= INSIGHT_DEEP) out.push('buildInsightDeep');
  else if (insight >= INSIGHT_BUILDING) out.push('buildInsight');

  const pressure = stacksOf(CRAFT_BUFF.pressure);
  if (pressure >= PRESSURE_DEEP) out.push('buildPressureDeep');
  else if (pressure >= PRESSURE_BUILDING) out.push('buildPressure');

  // What the loadout has done to the price of a stroke.
  const poolCost = 100 * getCraftingCostMultiplier(variables.qiCostReduction, variables.qiCostPenalty);
  const stabilityCost = 100 * getCraftingCostMultiplier(variables.stabilityCostReduction, variables.stabilityCostPenalty);
  if (poolCost <= COST_CHEAP) out.push('buildCheap');
  else if (poolCost >= COST_DEAR) out.push('buildDear');
  if (stabilityCost <= COST_CHEAP) out.push('buildStabilityCheap');

  // Still swimming in qi a long way into the craft: the well is refilling itself.
  if (step >= 8 && poolFrac >= 0.8) out.push('buildSustain');
  if (hasAny(EFFICIENCY_NAMES)) out.push('buildSustain');

  if ((variables['successChanceBonus'] ?? 0) >= SURE_HANDS) out.push('buildSure');
  if ((variables['critchance'] ?? 0) >= CRIT_HIGH) out.push('buildCrit');

  // Structural archetypes, read off the markers their buffs carry.
  if (includes(SUSPENDED_MARKER) || includes(DELAYED_MARKER)) out.push('buildDelayed');
  if (includes(CASCADING_MARKER) || includes(CYCLING_MARKER)) out.push('buildCascading');
  if (deepest(GOLDEN_PATH_MARKER) > 0 || includes(GOLDEN_PATH_MARKER)) out.push('buildGoldenPath');
  if (hasAny(RECKLESS_NAMES) || includes(CORRUPTED_MARKER)) out.push('buildReckless');
  if (includes(HARMONIOUS_MARKER) || includes(BRILLIANT_MARKER)) out.push('buildHarmonious');

  return out;
};

/** The states the pot itself is in, which anyone in the stands can see or hear. */
export const potStates = (m: CraftMetrics): string[] => {
  const out: string[] = [];
  if (m.condition === 'veryPositive') out.push('conditionBrilliant');
  else if (m.condition === 'positive') out.push('conditionHarmonious');
  else if (m.condition === 'negative') out.push('conditionResistant');
  else if (m.condition === 'veryNegative') out.push('conditionCorrupted');

  if (m.harmony >= HARMONY_HIGH) out.push('harmonyHigh');
  else if (m.harmony <= HARMONY_LOW) out.push('harmonyLow');

  if (m.stabilityFrac <= STABILITY_ALARM) out.push('stabilityLow');
  if (m.poolFrac <= POOL_ALARM) out.push('poolLow');
  if (m.toxicityFrac >= TOXICITY_ALARM) out.push('toxicityHigh');
  if (m.completionFrac >= CLOSING_FRACTION) out.push('closing');
  return out;
};

/**
 * The newest chance-gated roll the player has made since the stands last spoke, if any.
 *
 * Rolls are recorded per technique, so there is no single ordered list to read the latest
 * from. `seen` carries how many rolls each technique had the last time this ran; whichever
 * technique has gained one since is the one that just rolled, and its final attempt is that
 * roll. `seen` is updated in place, so each roll is reacted to exactly once.
 */
export const newestRoll = (
  actionTracking: Record<string, ActionTracking>,
  seen: Record<string, number>,
): { p: number; success: boolean } | null => {
  let roll: { p: number; success: boolean } | null = null;
  for (const [name, tracking] of Object.entries(actionTracking)) {
    const previous = seen[name] ?? 0;
    if (tracking.attempts.length > previous) {
      roll = tracking.attempts[tracking.attempts.length - 1];
      seen[name] = tracking.attempts.length;
    }
  }
  return roll;
};

/** How the stands read a roll that has just landed: nothing, a gamble, or a long shot. */
export const rollState = (roll: { p: number; success: boolean } | null): string | null => {
  if (!roll) return null;
  if (!roll.success) return 'gambleMissed';
  // A near-certain action landing is not a story; only a real risk coming off is.
  if (roll.p <= LONG_ODDS) return 'gambleLongHit';
  if (roll.p <= GAMBLE_ODDS) return 'gambleHit';
  return null;
};

export interface CraftCommentary {
  /** Idle chatter source for the crowd, keyed to the live craft state. */
  getIdleChatter: () => string | null;
}

/**
 * Builds the crowd's chatter source for a tournament craft. Reads the live craft off the
 * store itself so it can be called before the crafting screen has decided it has anything to
 * render, and returns null outside a contest piece, which leaves the general arena pools to
 * fill in.
 */
export const useCraftCommentary = (): CraftCommentary => {
  const entity = useSelector((state: RootState) => state.crafting.player);
  const recipeStats = useSelector((state: RootState) => state.crafting.recipeStats);
  const progress = useSelector((state: RootState) => state.crafting.progressState);
  const isContestPiece = useSelector(
    (state: RootState) => state.crafting.recipe?.tournamentPill !== undefined,
  );
  const consumedPills = useSelector((state: RootState) => state.crafting.consumedPills);
  const challenge = useSelector((state: RootState) => state.tournament.craftChallenge);
  const seed = useSelector((state: RootState) => state.tournament.seed);

  // Read through refs so the crowd's timer always sees the latest craft without the callback
  // (and therefore the crowd's interval) being rebuilt on every action.
  const stateRef = useRef({
    entity,
    recipeStats,
    progress,
    isContestPiece,
    challenge,
    seed,
    consumedPills,
  });
  stateRef.current = {
    entity,
    recipeStats,
    progress,
    isContestPiece,
    challenge,
    seed,
    consumedPills,
  };
  // Pills counted the last time the stands spoke, so a pill going down is remarked on once.
  const lastPillsRef = useRef(0);
  // Chance rolls already reacted to, per technique, so a gamble is called once and then left.
  const seenRollsRef = useRef<Record<string, number>>({});
  // Focus held last time, so the stands can see a banked reserve being spent rather than only
  // that it is gone.
  const lastFocusRef = useRef(0);

  const getIdleChatter = useCallback((): string | null => {
    const s = stateRef.current;
    if (!s.isContestPiece || !s.entity || !s.recipeStats || !s.progress || !s.challenge) {
      return null;
    }

    const perfection = getBonusAndChance(s.progress.perfection, s.recipeStats.perfection);
    // The pool ceiling moves with the crafter's buffs and the pot's condition, so it is read
    // the same way the bars on screen read it rather than off the raw stat.
    const variables = getVariablesFromCraftingEntity(s.entity, s.recipeStats, s.progress);
    const maxPool = variables.maxpool;
    const maxToxicity = s.entity.stats.maxtoxicity || 0;

    const m: CraftMetrics = {
      step: s.progress.step,
      stabilityFrac: s.recipeStats.stability > 0 ? s.progress.stability / s.recipeStats.stability : 1,
      poolFrac: maxPool > 0 ? s.entity.stats.pool / maxPool : 1,
      toxicityFrac: maxToxicity > 0 ? (s.entity.stats.toxicity ?? 0) / maxToxicity : 0,
      completionFrac:
        s.recipeStats.completion > 0 ? s.progress.completion / s.recipeStats.completion : 0,
      // A contest piece is graded on the stars a sublime craft stamps on an item, so the
      // crowd is reading the same score the judges will.
      quality: Math.max(0, perfection.guaranteed - 2),
      required: starsToBeat(s.challenge.opponent),
      harmony: s.progress.harmony,
      condition: s.progress.condition,
      harmonyType: s.recipeStats.harmonyType,
      harmonyData: s.progress.harmonyTypeData,
      pillsTaken: s.consumedPills,
    };

    // The first few actions are their own moment: the pot has said nothing yet, so none of
    // the state below has anything behind it.
    if (m.step <= OPENING_STEPS) return t(pick(CRAFT_STATE_LINES.opening));

    // A banked reserve dropping is the reserve being spent, which is the moment a focus build
    // is built around; read before the build states so they can call it.
    const focus = s.entity.buffs.find((b) => b.name === CRAFT_BUFF.focus)?.stacks ?? 0;
    const focusDropped = focus < lastFocusRef.current && lastFocusRef.current >= FOCUS_BANKED;
    lastFocusRef.current = focus;

    // Same combined-pool approach the bout uses: ambient gossip and the harmony's own lines
    // are always in the mix, and every live state is weighted up so the crowd speaks to what
    // is happening without looping one small pool.
    const pool: string[] = [...CRAFT_GENERIC, ...HARMONY_LINES[m.harmonyType]];

    for (const state of harmonyStates(m.harmonyType, m.harmonyData)) {
      pool.push(...CRAFT_STATE_LINES[state], ...CRAFT_STATE_LINES[state]);
    }
    for (const state of potStates(m)) {
      pool.push(...CRAFT_STATE_LINES[state], ...CRAFT_STATE_LINES[state]);
    }
    // What the player's own loadout is doing to the bench, which is the half of this the bars
    // alone cannot show.
    for (const state of buildStates(s.entity, variables, m.poolFrac, m.step, focusDropped)) {
      pool.push(...CRAFT_STATE_LINES[state], ...CRAFT_STATE_LINES[state]);
    }

    // A roll landing is a one-off event, weighted hard so it is what the stands answer.
    const roll = rollState(newestRoll(s.progress.actionTracking, seenRollsRef.current));
    if (roll) {
      pool.push(...CRAFT_STATE_LINES[roll], ...CRAFT_STATE_LINES[roll], ...CRAFT_STATE_LINES[roll]);
    }

    // A pill going down is a one-off event, so it is called once and then forgotten.
    if (m.pillsTaken > lastPillsRef.current) {
      lastPillsRef.current = m.pillsTaken;
      pool.push(...CRAFT_STATE_LINES.pillTaken, ...CRAFT_STATE_LINES.pillTaken);
    }

    // Where the piece stands against the mark, which is the thing the whole round turns on.
    if (m.required !== null) {
      pool.push(...CRAFT_STATE_LINES[m.quality >= m.required ? 'ahead' : 'behind']);
    }
    // Nothing dramatic anywhere: the craft is simply going well, and the stands say so.
    if (
      m.condition === 'neutral' &&
      m.stabilityFrac > STABILITY_ALARM &&
      m.poolFrac > POOL_ALARM &&
      m.completionFrac < CLOSING_FRACTION
    ) {
      pool.push(...CRAFT_STATE_LINES.steady);
    }

    return t(pick(pool));
  }, []);

  return { getIdleChatter };
};
