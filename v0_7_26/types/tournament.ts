import type { RecipeHarmonyType } from './crafting';

/**
 * How a round of a tournament is contested. Every kind runs through the same
 * bracket machinery (the same draw, the same carried state, the same cascade);
 * the kind decides how a matchup is decided, how the round is drawn and what the
 * arena sounds like while it plays.
 *
 * Adding a kind means adding an entry here, a branch in `resolveTournamentMatch`
 * and a branch in the bracket's clash rendering. Nothing else switches on it.
 */
export const tournamentRoundKinds = ['combat', 'crafting'] as const;
export type TournamentRoundKind = (typeof tournamentRoundKinds)[number];

/** What one side of a crafting matchup put on the board. */
export interface TournamentCraftSide {
  /** The harmony they committed to, which decides how demanding their working was. */
  harmony: RecipeHarmonyType;
  /**
   * Stars reached, the same measure a sublime craft stamps on an item, and the only thing a
   * crafting match is decided on. Both sides are judged against this one bar however
   * different the workings behind it were.
   */
  quality: number;
}

/** Both sides of a decided crafting matchup, kept so the node can show it afterwards. */
export interface TournamentMatchCraft {
  first?: TournamentCraftSide;
  second?: TournamentCraftSide;
}

export interface TournamentMatch {
  isPlayer: boolean;
  /**
   * The id of the fighter in each slot: the identity the fighter was generated
   * under, which is also what their carried health and accumulated pills are
   * keyed by. Undefined in the first slot when the player holds it.
   *
   * A bracket is ids alone. The fighters themselves are generated on demand from
   * the tournament's config and seed, so nothing about a match is stored beyond
   * who is in it and who won.
   */
  firstKey?: string;
  secondKey?: string;
  victor?: 'first' | 'second';
  isPreview?: boolean;
  /**
   * Crafting rounds only: what each side made. Three numbers per side, so the
   * result stays on the node after the round the way residual health does for a
   * combat round.
   */
  craft?: TournamentMatchCraft;
}

export interface TournamentRound {
  matches: TournamentMatch[];
}

/**
 * A pill a fighter can take between rounds. The combat ids are the stats they feed
 * (damageBoost / protection / healingBoost / barrierBoost / temphpBoost); the four crafting
 * ids are the crafting stats they feed. `recover` is the one pill that is spent on the spot
 * rather than accumulated, so it never appears in a stack record.
 */
export type TournamentPillId =
  | 'recover'
  | 'damage'
  | 'protection'
  | 'healing'
  | 'barrier'
  | 'temphp'
  | 'intensity'
  | 'control'
  | 'pool'
  | 'precision';

/** Accumulated pill stacks for a single fighter, keyed by pill. */
export type TournamentPillStacks = Partial<Record<TournamentPillId, number>>;

/** A between-rounds pick: the pill that fighter took (or, in a crafting round, made). */
export interface TournamentActionChoice {
  pill: TournamentPillId;
}

/** A resolved pick to apply to one fighter (keyed by 'player' or the entity name). */
export interface TournamentActionApplication {
  fighterKey: string;
  choice: TournamentActionChoice;
  /**
   * Stacks the pill is worth. A combat round hands the pill over, so it is worth one;
   * a crafting round makes the pill, so it is worth what the craft's quality earned.
   */
  stacks: number;
}

/**
 * The crafting matchup the player has committed to and is now at the cauldron for.
 * Written when they pick their harmony and pill, read when the craft finishes to
 * score it, and cleared once the result is recorded.
 */
export interface TournamentCraftChallenge {
  /** The round this challenge belongs to (`previousRounds.length` when it opened). */
  roundIndex: number;
  /** The harmony the player committed to, which their quality is scored at. */
  harmony: RecipeHarmonyType;
  /** The pill they are making; its buff is what they carry out of the round. */
  pill: TournamentPillId;
  /** The opponent's entity name, so the result can be written against their slot. */
  opponentKey: string;
  /** What the opponent already put on the board. The player has to beat it. */
  opponent: TournamentCraftSide;
}
