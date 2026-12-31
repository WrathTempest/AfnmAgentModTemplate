import { PayloadAction, createSlice } from '@reduxjs/toolkit';
import { EnemyEntity } from '../../types/entity';
import {
  TournamentRound,
  TournamentActionApplication,
  TournamentCraftChallenge,
  TournamentCraftSide,
  TournamentMatchCraft,
  TournamentPillId,
} from '../../types/tournament';
import { HEAL_FRACTION, TOURNAMENT_PILLS } from '../../data/tournament/tournamentPills';
import {
  clearTournamentEntrants,
  tournamentEntrants,
} from '../../data/tournament/tournamentEntrants';
import { TournamentSliceState, GameEventState } from '../../types/reduxState';
import { tournamentConfig } from '../../data/tournament/configs';
import { assignThirdPlace } from '../../data/tournament/tournamentStanding';

const initialState: TournamentSliceState = {};

/** The outcome of the player's own fight, carried from combat into the cascade. */
interface PlayerFightResult {
  playerHp: number;
  playerMaxHp: number;
  opponentHp: number;
  opponentMaxHp: number;
}

/** The outcome of the player's own craft, carried from the cauldron into the cascade. */
interface PlayerCraftResult {
  playerWon: boolean;
  player: TournamentCraftSide;
  opponent: TournamentCraftSide;
  pill: TournamentPillId;
  pillStacks: number;
}

/**
 * Pairs the fighters still standing into the next round's matches. Fighters are
 * named, not embedded: the entities are derived from the tournament's seed, so a
 * round is a handful of strings rather than a copy of every build in it.
 */
const produceRound = (
  fighterKeys: (string | undefined)[],
  playerStillIn: boolean,
): TournamentRound | undefined => {
  if (fighterKeys.length + (playerStillIn ? 1 : 0) <= 1) {
    return undefined;
  }

  const remaining = [...fighterKeys];

  const round: TournamentRound = {
    matches: [],
  };

  round.matches.push({
    isPlayer: playerStillIn,
    firstKey: playerStillIn ? undefined : remaining.shift(),
    secondKey: remaining.shift()!,
  });

  while (remaining.length > 0) {
    round.matches.push({
      isPlayer: false,
      firstKey: remaining.shift()!,
      secondKey: remaining.shift()!,
    });
  }

  return round;
};

/**
 * Moves the live round into the resolving slot with all matches still undecided (the
 * NPC matches are decided one-by-one by the bracket cascade, and the player's own match
 * is applied from whichever pending result they came back with). The next round is
 * produced only once every match has resolved, so it reflects the real survivors.
 */
const beginRoundResolution = (state: TournamentSliceState) => {
  if (!state.currentRound) return;
  state.previousRounds = [...(state.previousRounds ?? [])];
  const prev: TournamentRound = { ...state.currentRound };
  prev.matches = prev.matches.map((m) => ({ ...m, victor: undefined }));
  state.previousRounds.push(prev);
  state.currentRound = undefined;
  state.awaitingPlayback = true;
};

const assignTournamentThirdPlace = (state: TournamentSliceState) =>
  assignThirdPlace(state.previousRounds ?? [], state.seed ?? 0);

const tournamentSlice = createSlice({
  name: 'tournament',
  initialState,
  reducers: {
    initTournament: (
      state,
      payload: PayloadAction<{
        tournamentId: string;
        /** The draw. The field is derived from it, so the bracket is reproducible. */
        seed: number;
        /** Cast members entered into this bracket, resolved from live game state. */
        characterFighters?: EnemyEntity[];
        sectPromotionYear?: number;
        eventStateSnapshot?: GameEventState;
      }>,
    ) => {
      // The seed travels in the action payload: processAdvance computes it (via
      // handleTournament) on a cloned state that is never synced back to the store
      // wholesale, so the payload is the only reliable transport.
      const { tournamentId, seed, characterFighters } = payload.payload;

      state.tournamentId = tournamentId;
      state.seed = seed;
      state.characterFighters = characterFighters;
      state.sectPromotionYear = payload.payload.sectPromotionYear;
      state.thirdPlaceRound = undefined;

      // Drawing the field here rather than lazily keeps the opening round honest:
      // it is the same derivation every later reader runs, so if the tournament
      // cannot field anyone the bracket is empty now instead of halfway through.
      const entrants = tournamentEntrants({ tournamentId, seed, characterFighters });

      state.previousRounds = [];
      const remaining = entrants.map((fighter) => fighter.name);
      const bracketSize = 2 ** Math.ceil(Math.log2(remaining.length + 1));
      const keys: (string | undefined)[] = remaining.length > 0 ? [remaining.shift()] : [];
      // Distribute byes across real opponents instead of making empty-vs-empty matches.
      for (let pairsLeft = bracketSize / 2 - 1; pairsLeft > 0; pairsLeft -= 1) {
        keys.push(remaining.shift());
        keys.push(remaining.length > pairsLeft - 1 ? remaining.shift() : undefined);
      }
      state.currentRound = produceRound(keys, true);
      state.fighterHealth = {};
      state.tournamentBuffs = {};
      state.pendingPlayerResult = undefined;
      state.pendingPlayerCraft = undefined;
      state.craftChallenge = undefined;
      state.eventStateSnapshot = payload.payload.eventStateSnapshot;
      // A fresh tournament shows its prizes again, even if the previous one never cleaned up.
      state.prizesShown = undefined;
    },
    /** The player has seen the prizes-at-stake dialog; it stays shut for the rest of the run. */
    markPrizesShown: (state) => {
      state.prizesShown = true;
    },
    markRoundWon: (state, payload: PayloadAction<PlayerFightResult>) => {
      if (state.thirdPlaceRound?.matches[0] && !state.thirdPlaceRound.matches[0].victor) {
        state.thirdPlaceRound = assignTournamentThirdPlace(state);
        return;
      }
      state.pendingPlayerResult = { playerWon: true, ...payload.payload };
      beginRoundResolution(state);
    },
    markRoundLost: (state, payload: PayloadAction<PlayerFightResult>) => {
      if (state.thirdPlaceRound?.matches[0] && !state.thirdPlaceRound.matches[0].victor) {
        state.thirdPlaceRound = assignTournamentThirdPlace(state);
        return;
      }
      state.pendingPlayerResult = { playerWon: false, ...payload.payload };
      beginRoundResolution(state);
    },
    /**
     * The player has committed to a crafting matchup: the harmony they will work in, the
     * pill they will make, and the score their opponent already put on the board. Written
     * before the craft starts, which is what tells the crafting screen it is running a
     * tournament piece rather than an ordinary craft.
     */
    beginCraftChallenge: (state, payload: PayloadAction<TournamentCraftChallenge>) => {
      state.craftChallenge = payload.payload;
    },
    /**
     * The player's craft is finished and scored. Clears the challenge, stashes the result
     * for the cascade to animate, and starts the round resolving, exactly as a finished
     * bout does.
     */
    markCraftRoundResolved: (state, payload: PayloadAction<PlayerCraftResult>) => {
      state.craftChallenge = undefined;
      state.pendingPlayerCraft = payload.payload;
      beginRoundResolution(state);
    },
    /**
     * Records the result of a single match in the resolving round (the last previous
     * round): who took it, plus whichever record the round's kind produced (carried HP
     * for a bout, what each side made for a craft). Once every match in that round has a
     * victor, produces the next round from the real survivors.
     */
    resolveMatch: (
      state,
      payload: PayloadAction<{
        matchIndex: number;
        victor: 'first' | 'second';
        firstKey: string;
        secondKey: string;
        /** Combat rounds: both fighters' health after the bout, carried into later rounds. */
        health?: {
          firstHp: number;
          firstMaxHp: number;
          secondHp: number;
          secondMaxHp: number;
        };
        /** Crafting rounds: the piece each side put up, kept on the node afterwards. */
        craft?: TournamentMatchCraft;
      }>,
    ) => {
      const rounds = state.previousRounds;
      const round = rounds?.[rounds.length - 1];
      if (!round) return;
      const { matchIndex, victor, firstKey, secondKey, health, craft } = payload.payload;
      const match = round.matches[matchIndex];
      if (!match || match.victor) return;

      match.victor = victor;
      if (craft) match.craft = craft;
      if (health) {
        state.fighterHealth = { ...(state.fighterHealth ?? {}) };
        state.fighterHealth[firstKey] = {
          hp: Math.max(0, health.firstHp),
          maxHp: health.firstMaxHp,
        };
        state.fighterHealth[secondKey] = {
          hp: Math.max(0, health.secondHp),
          maxHp: health.secondMaxHp,
        };
      }

      // Every match decided: assemble the next round from the winners (the player is
      // represented by playerStillIn rather than by a key).
      if (round.matches.every((m) => m.victor)) {
        const survivors: (string | undefined)[] = [];
        let playerStillIn = round.matches.some((match) => match.isPlayer);
        for (const m of round.matches) {
          const wonFirst = m.victor === 'first';
          if (m.isPlayer && wonFirst) continue; // the player advances
          if (m.isPlayer) playerStillIn = false;
          const winner = wonFirst ? m.firstKey : m.secondKey;
          survivors.push(winner);
        }
        state.currentRound = produceRound(survivors, playerStillIn);
        if (!state.currentRound && tournamentConfig(state.tournamentId ?? '')?.randomThirdPlace) {
          state.thirdPlaceRound = assignTournamentThirdPlace(state);
        }
        state.pendingPlayerResult = undefined;
        state.pendingPlayerCraft = undefined;
      }
    },
    randomizePendingThirdPlace: (state) => {
      if (state.thirdPlaceRound?.matches[0] && !state.thirdPlaceRound.matches[0].victor) {
        state.thirdPlaceRound = assignTournamentThirdPlace(state);
      }
    },
    watchNextRound: (state) => {
      if (state.currentRound?.matches.every((match) => !match.isPlayer))
        beginRoundResolution(state);
    },
    /**
     * Applies a batch of between-round pills to the named fighters. The recovery pill
     * restores HEAL_FRACTION of a fighter's max health (clamped) in their carried HP;
     * every other pill adds its stacks, which last the rest of the card. The player's own
     * recovery also updates the player slice separately (this only tracks the bracket-side
     * HP bar).
     */
    applyTournamentActions: (state, payload: PayloadAction<TournamentActionApplication[]>) => {
      if (payload.payload.length === 0) return;
      state.fighterHealth = { ...(state.fighterHealth ?? {}) };
      state.tournamentBuffs = { ...(state.tournamentBuffs ?? {}) };
      for (const { fighterKey, choice, stacks } of payload.payload) {
        if (TOURNAMENT_PILLS[choice.pill].effect.kind === 'recover') {
          const current = state.fighterHealth[fighterKey];
          if (current && current.maxHp > 0) {
            state.fighterHealth[fighterKey] = {
              hp: Math.min(current.maxHp, current.hp + current.maxHp * HEAL_FRACTION),
              maxHp: current.maxHp,
            };
          }
        } else {
          const existing = state.tournamentBuffs[fighterKey] ?? {};
          state.tournamentBuffs[fighterKey] = {
            ...existing,
            [choice.pill]: (existing[choice.pill] ?? 0) + Math.max(1, stacks),
          };
        }
      }
    },
    // Cleared by the bracket once it has started (or skipped) the resolution cascade,
    // so the animation plays exactly once per resolved round.
    clearPlayback: (state) => {
      state.awaitingPlayback = false;
    },
    cleanupTournament: (state) => {
      state.tournamentId = undefined;
      state.seed = undefined;
      state.characterFighters = undefined;
      clearTournamentEntrants();
      state.currentRound = undefined;
      state.previousRounds = undefined;
      state.awaitingPlayback = undefined;
      state.fighterHealth = undefined;
      state.tournamentBuffs = undefined;
      state.pendingPlayerResult = undefined;
      state.pendingPlayerCraft = undefined;
      state.craftChallenge = undefined;
      state.eventStateSnapshot = undefined;
      state.prizesShown = undefined;
      state.thirdPlaceRound = undefined;
      state.sectPromotionYear = undefined;
    },
  },
});

export const {
  initTournament,
  markPrizesShown,
  markRoundWon,
  markRoundLost,
  beginCraftChallenge,
  markCraftRoundResolved,
  resolveMatch,
  applyTournamentActions,
  clearPlayback,
  cleanupTournament,
  watchNextRound,
  randomizePendingThirdPlace,
} = tournamentSlice.actions;

export type { PlayerFightResult, PlayerCraftResult };

export default tournamentSlice.reducer;
