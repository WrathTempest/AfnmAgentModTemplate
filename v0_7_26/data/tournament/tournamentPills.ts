import type { Buff } from '../../types/buff';
import type { CraftingBuff } from '../../types/craftingBuff';
import type { CombatStatistic, CraftingStatistic, Scaling } from '../../types/stat';
import { combatStatToName, craftingStatToName, percentageCombatStats } from '../../types/stat';
import type { Realm } from '../../types/realm';
import type { Translatable } from '../../types/translatable';
import { maxCraftQuality } from './tournamentCraftRound';
import { t, tr } from '../../util/translation';
import type {
  TournamentPillId,
  TournamentPillStacks,
  TournamentActionChoice,
  TournamentRoundKind,
} from '../../types/tournament';

import healingPillIcon from '../../assets/item/pill/healingPill.png';
import powerPillIcon from '../../assets/item/pill/innerFuryPill.png';
import regenPillIcon from '../../assets/item/pill/regenPill.png';
import barrierPillIcon from '../../assets/item/pill/barrierPill.png';
import maxHpPillIcon from '../../assets/item/pill/ironskinPill.png';
import protectionPillIcon from '../../assets/item/pill/jadeBodyPill.png';
import intensityPillIcon from '../../assets/item/pill/intensityPill.png';
import controlPillIcon from '../../assets/item/pill/controlPill.png';
import poolPillIcon from '../../assets/item/pill/poolPill.png';
import insightPillIcon from '../../assets/item/pill/insightPill.png';

/**
 * The pills a tournament hands out between rounds.
 *
 * Every card pays its survivors in pills. A fought round hands one over at the
 * steps; a crafted round has the competitor make their own, and a better piece is a
 * stronger pill, which is why quality is worth chasing well past the point that wins
 * the match. Which pills are on the tray depends on what is still to come: a bracket
 * with fighting left offers the combat pills, one with crafting left offers the
 * crafting pills, and a mixed card offers both.
 *
 * The four combat ids are the same keys the accumulated-boost record has always used,
 * so a tournament saved mid-run keeps its stacks.
 */

/** Percentage of a combat boost stat granted per stack. */
export const BOOST_PER_STACK = 3;

/** Fraction of max health the recovery pill restores. */
export const HEAL_FRACTION = 1;

/** Enemies take the recovery pill when their health drops below this fraction of maximum. */
export const ENEMY_HEAL_THRESHOLD = 0.6;

/**
 * Share of the crafter's own figure one stack of a crafting pill adds. Taken off what they
 * walked in with rather than a flat number, so a pill is worth the same to a crafter at any
 * realm and the tray reads the same on every card.
 */
const CRAFT_PERCENT_PER_STACK = 0.03;

/** Action success chance a precision pill stack adds. Stored as a fraction: 0.01 is 1%. */
const PRECISION_PER_STACK = 0.01;

/** What a pill does once taken. */
type PillEffect =
  /** Spent on the spot: restores health rather than accumulating. */
  | { kind: 'recover' }
  /** Accumulates stacks of a combat boost stat, applied to every later bout. */
  | { kind: 'combat'; stat: CombatStatistic }
  /** Accumulates stacks of a crafting stat, applied to every later craft. */
  | {
      kind: 'craft';
      stat: CraftingStatistic;
      /** Granted per stack, always read as a percentage. */
      perStack: number;
      /**
       * Set when `perStack` is a share of the crafter's own figure rather than a bonus in its
       * own right. Action Success Chance is already a percentage, so it is granted outright;
       * Qi Intensity is a raw number, so a pill takes a share of the crafter's.
       */
      ofOwnStat?: boolean;
    };

export interface TournamentPill {
  id: TournamentPillId;
  /** The round kind this pill helps in, which decides when it is on the tray. */
  helps: TournamentRoundKind;
  name: Translatable;
  icon: string;
  effect: PillEffect;
}

export const TOURNAMENT_PILLS: Record<TournamentPillId, TournamentPill> = {
  recover: {
    id: 'recover',
    helps: 'combat',
    name: tr('Recovery Pill'),
    icon: healingPillIcon,
    effect: { kind: 'recover' },
  },
  damage: {
    id: 'damage',
    helps: 'combat',
    name: tr('Damage Boost', {}, 'combatStat'),
    icon: powerPillIcon,
    effect: { kind: 'combat', stat: 'damageBoost' },
  },
  protection: {
    id: 'protection',
    helps: 'combat',
    name: tr('Protection', {}, 'combatStat'),
    icon: protectionPillIcon,
    effect: { kind: 'combat', stat: 'protection' },
  },
  healing: {
    id: 'healing',
    helps: 'combat',
    name: tr('Healing Boost', {}, 'combatStat'),
    icon: regenPillIcon,
    effect: { kind: 'combat', stat: 'healingBoost' },
  },
  barrier: {
    id: 'barrier',
    helps: 'combat',
    name: tr('Barrier Boost', {}, 'combatStat'),
    icon: barrierPillIcon,
    effect: { kind: 'combat', stat: 'barrierBoost' },
  },
  temphp: {
    id: 'temphp',
    helps: 'combat',
    name: tr('Temporary Health Boost', {}, 'combatStat'),
    icon: maxHpPillIcon,
    effect: { kind: 'combat', stat: 'temphpBoost' },
  },
  intensity: {
    id: 'intensity',
    helps: 'crafting',
    name: tr('Qi Intensity', {}, 'craftingStat'),
    icon: intensityPillIcon,
    effect: {
      kind: 'craft',
      stat: 'intensity',
      perStack: CRAFT_PERCENT_PER_STACK,
      ofOwnStat: true,
    },
  },
  control: {
    id: 'control',
    helps: 'crafting',
    name: tr('Qi Control', {}, 'craftingStat'),
    icon: controlPillIcon,
    effect: {
      kind: 'craft',
      stat: 'control',
      perStack: CRAFT_PERCENT_PER_STACK,
      ofOwnStat: true,
    },
  },
  pool: {
    id: 'pool',
    helps: 'crafting',
    name: tr('Max Qi Pool', {}, 'craftingStat'),
    icon: poolPillIcon,
    effect: {
      kind: 'craft',
      stat: 'maxpool',
      perStack: CRAFT_PERCENT_PER_STACK,
      ofOwnStat: true,
    },
  },
  precision: {
    id: 'precision',
    helps: 'crafting',
    name: tr('Action Success Chance', {}, 'craftingStat'),
    icon: insightPillIcon,
    effect: {
      kind: 'craft',
      stat: 'successChanceBonus',
      perStack: PRECISION_PER_STACK,
    },
  },
};

/** Every pill, in tray order: recovery first, then the combat set, then the crafting set. */
export const TOURNAMENT_PILL_ORDER: TournamentPillId[] = [
  'recover',
  'damage',
  'protection',
  'healing',
  'barrier',
  'temphp',
  'intensity',
  'control',
  'pool',
  'precision',
];

export interface PillAvailabilityOptions {
  hp?: number;
  maxHp?: number;
}

/**
 * The pills on the tray, given what the bracket has left to contest. A pill is only
 * offered while a round it helps in is still to come, so the last combat round of a
 * mixed card stops offering damage boosts nobody will get to swing. With both HP
 * values set, the recovery pill is also hidden at full health.
 */
export const availablePills = (
  futureKinds: TournamentRoundKind[],
  options: PillAvailabilityOptions = {},
): TournamentPillId[] => {
  const { hp, maxHp } = options;
  const hideRecover = hp !== undefined && maxHp !== undefined && maxHp > 0 && hp >= maxHp;
  return TOURNAMENT_PILL_ORDER.filter((id) => {
    const pill = TOURNAMENT_PILLS[id];
    if (!futureKinds.includes(pill.helps)) return false;
    if (hideRecover && pill.effect.kind === 'recover') return false;
    return true;
  });
};

/**
 * What a pill is worth, as a bare value and stat.
 *
 * `stacks` is how many of it the player is about to be given, so the tray states the whole
 * figure rather than a per-stack rate the player has to multiply out. The bench tray leaves it
 * at one, because what a crafted pill is worth depends on the stars the player has yet to make.
 *
 * Built from the same numbers the buff is built from rather than written out, so the figure
 * the player reads before choosing is the figure the buff will honour at their realm. Kept to
 * the value alone: where it applies and how long it lasts is the same for every pill on the
 * tray, so it is said once above the tray instead of repeated under each one.
 */
export const pillEffectLine = (id: TournamentPillId, stacks = 1): string => {
  const pill = TOURNAMENT_PILLS[id];
  if (pill.effect.kind === 'recover') {
    return t('Restore {percent}% health', { percent: String(Math.round(HEAL_FRACTION * 100)) });
  }
  if (pill.effect.kind === 'combat') {
    // Protection is a raw figure run through sqrt scaling, so it is the one combat stat here
    // that is not a percentage of anything. Writing it as one told the player 12 Protection
    // was 12% less damage taken, when it is nearer half that.
    const stat = pill.effect.stat;
    const value = String(BOOST_PER_STACK * stacks);
    const name = t(combatStatToName[stat], {}, 'combatStat');
    return percentageCombatStats.has(stat)
      ? t('+{value}% {stat}', { value, stat: name })
      : t('+{value} {stat}', { value, stat: name });
  }
  return t('+{value}% {stat}', {
    value: String(Math.round(pill.effect.perStack * 100 * stacks)),
    stat: t(craftingStatToName[pill.effect.stat], {}, 'craftingStat'),
  });
};

/** The stable buff name for a pill: its stat's English name, which is its combat identity key. */
const pillBuffName = (pill: TournamentPill): string => {
  if (pill.effect.kind === 'combat') return `Tournament ${combatStatToName[pill.effect.stat]}`;
  if (pill.effect.kind === 'craft') return `Tournament ${craftingStatToName[pill.effect.stat]}`;
  return 'Tournament Recovery';
};

/**
 * The combat buff one combat pill grants at the given stack count. Callers can ask for a
 * zero-stack buff (the tray does) to show a pill that has not been taken yet.
 */
export const buildTournamentPillBuff = (id: TournamentPillId, stacks: number): Buff => {
  const pill = TOURNAMENT_PILLS[id];
  // scaling: 'stacks' multiplies the value by the buff's stack count, so each stack adds
  // BOOST_PER_STACK% of the boost stat.
  const stat = pill.effect.kind === 'combat' ? pill.effect.stat : 'damageBoost';
  const stats: Partial<Record<CombatStatistic, Scaling>> = {
    [stat]: { value: BOOST_PER_STACK, stat: undefined, scaling: 'stacks' },
  };
  return {
    name: pillBuffName(pill),
    displayName: pill.name,
    icon: pill.icon,
    // Deliberately no colour. Anything that draws a buff paints its colour as a filled disc
    // behind the icon, and these icons are bottles: the disc reads as a coin behind them.
    canStack: true,
    stats,
    stacks,
  };
};

/**
 * The crafting buff one crafting pill grants at the given stack count. Pushed onto the
 * player's crafting entity for every later craft in the tournament.
 *
 * A pill that takes a share of the crafter's own figure scales off it here rather than being
 * baked to a number, so the buff is worth the same proportion whoever swallows it.
 */
export const buildTournamentCraftPillBuff = (id: TournamentPillId, stacks: number): CraftingBuff => {
  const pill = TOURNAMENT_PILLS[id];
  const perStack = pill.effect.kind === 'craft' ? pill.effect.perStack : 0;
  const stat: CraftingStatistic = pill.effect.kind === 'craft' ? pill.effect.stat : 'control';
  const ofOwnStat = pill.effect.kind === 'craft' && pill.effect.ofOwnStat === true;
  return {
    name: pillBuffName(pill),
    displayName: pill.name,
    icon: pill.icon,
    canStack: true,
    stats: {
      [stat]: { value: perStack, stat: ofOwnStat ? stat : undefined, scaling: 'stacks' },
    },
    effects: [],
    stacks,
    // A tournament pill lasts the whole card rather than a few actions, so it sits with the
    // avatar alongside the crafter's other standing buffs instead of on a bar.
    displayLocation: 'avatar',
  };
};

/**
 * A fighter's accumulated combat pills as combat buffs (one per pill with stacks on it).
 * Pushed onto the fighter's combat entity for both the player's real bouts and the
 * simulated side matches.
 */
export const buildTournamentPillBuffs = (stacks: TournamentPillStacks | undefined): Buff[] => {
  if (!stacks) return [];
  const buffs: Buff[] = [];
  for (const id of TOURNAMENT_PILL_ORDER) {
    if (TOURNAMENT_PILLS[id].effect.kind !== 'combat') continue;
    const count = stacks[id] ?? 0;
    if (count > 0) buffs.push(buildTournamentPillBuff(id, count));
  }
  return buffs;
};

/** A fighter's accumulated crafting pills as crafting buffs, for their next craft. */
export const buildTournamentCraftPillBuffs = (
  stacks: TournamentPillStacks | undefined,
): CraftingBuff[] => {
  if (!stacks) return [];
  const buffs: CraftingBuff[] = [];
  for (const id of TOURNAMENT_PILL_ORDER) {
    if (TOURNAMENT_PILLS[id].effect.kind !== 'craft') continue;
    const count = stacks[id] ?? 0;
    if (count > 0) buffs.push(buildTournamentCraftPillBuff(id, count));
  }
  return buffs;
};

/** Total crafting-pill stacks a fighter holds, which is what lifts an NPC's later craft rolls. */
export const craftPillStackTotal = (stacks: TournamentPillStacks | undefined): number => {
  if (!stacks) return 0;
  let total = 0;
  for (const id of TOURNAMENT_PILL_ORDER) {
    if (TOURNAMENT_PILLS[id].effect.kind === 'craft') total += stacks[id] ?? 0;
  }
  return total;
};

/**
 * Stacks a crafted pill is worth: one for every whole star stamped on it, which is why a
 * competitor keeps pushing quality after the match is already won.
 */
export const pillStacksFromQuality = (quality: number): number =>
  Math.max(1, Math.floor(quality));

/**
 * Stacks a pill handed out after a bout is worth, for the player and the field alike.
 *
 * A crafted pill is worth what the crafter stamped on it, so a fought round has to answer with
 * something of the same order or a mixed card would pay only at the cauldron. It is set at
 * half what the same realm's ceiling would pay a crafter: winning a bout is worth a decent
 * pill, and winning at a bench is worth more.
 */
export const combatPillStacks = (realm: Realm): number =>
  Math.max(1, Math.round(maxCraftQuality(realm) / 2));

/**
 * The pill an NPC takes between rounds.
 *
 * A wounded fighter with fighting still ahead takes the recovery pill. Everyone else builds a
 * fighter rather than a glass cannon: they alternate between the damage boost and the
 * protection pill, taking whichever they hold less of, so a field deep into a card hits hard
 * and takes a hit rather than trading rounds on burst alone.
 *
 * `held` is what that fighter is already carrying, which is what the alternation reads off.
 */
export const chooseEnemyPill = (
  hp: number,
  maxHp: number,
  futureKinds: TournamentRoundKind[],
  held: TournamentPillStacks = {},
): TournamentActionChoice => {
  const offered = availablePills(futureKinds);
  if (
    futureKinds.includes('combat') &&
    maxHp > 0 &&
    hp / maxHp < ENEMY_HEAL_THRESHOLD &&
    offered.includes('recover')
  ) {
    return { pill: 'recover' };
  }
  if (offered.includes('damage') && offered.includes('protection')) {
    return { pill: (held.damage ?? 0) > (held.protection ?? 0) ? 'protection' : 'damage' };
  }
  return { pill: offered.includes('damage') ? 'damage' : (offered[0] ?? 'damage') };
};
