import { useEffect, useRef } from 'react';
import { t } from '../../util/translation';
import type { TournamentMatch, TournamentRound, TournamentRoundKind } from '../../types/tournament';
import type { TournamentAnnouncerChatter, TournamentConfig } from '../../types/event';
import type { Translatable } from '../../types/translatable';
import type { FighterRef, Side } from './bracketTypes';
import { useCommentaryQueue, type CommentaryLine } from './useCommentaryQueue';
import {
  MATCH_COMMENTARY,
  ROUND_WRAP_BRUTAL,
  ROUND_WRAP_DOMINANT,
  ROUND_WRAP_MIXED,
  ROUND_FINALISTS,
  ROUND_PLAYER_ADVANCED,
  ROUND_PLAYER_OUT,
  CHAMPION_PLAYER,
  CHAMPION_OTHER,
  CRAFT_COMMENTARY,
  CRAFT_FINALISTS,
  CRAFT_PLAYER_ADVANCED,
  CRAFT_PLAYER_OUT,
  CRAFT_ROUND_BOARD,
  CRAFT_WRAP_MASTERFUL,
  CRAFT_WRAP_RUINED,
  CRAFT_WRAP_MIXED,
  FORMAT_TO_COMBAT,
  FORMAT_TO_CRAFTING,
  type MatchFlavor,
  type CraftFlavor,
} from '../../data/tournament/tournamentCommentary';
import { createLinePicker } from '../../data/tournament/pickLine';
import { roundKindFor } from '../../data/tournament/tournamentRoundKinds';
import {
  craftThreshold,
  favouredHarmony,
  harmonyComplexity,
  harmonyName,
  maxCraftQuality,
} from '../../data/tournament/tournamentCraftRound';

/** How long each queued line holds before the next advances. Longer than a bare result so
 *  the mini-story per match can actually be read. */
const DISPLAY_MS = 2500;
/** Keep only the newest couple of lines: during a fast round the announcer skips the middle
 *  of the field to stay current, while the round wrap-up (enqueued last) always survives. */
const MAX_QUEUE = 2;

/** Score ratios that separate a crushing craft win from a photo finish. */
const CRAFT_CRUSHING = 2;
const CRAFT_CLEAR = 1.35;
const CRAFT_CLOSE = 1.08;

/** Fractions of the round's expected quality that make a bench masterful or ruined. */
const BENCH_MASTERFUL = 1.25;
const BENCH_RUINED = 0.75;

type SideFighter = (match: TournamentMatch, side: Side) => FighterRef | null;
type FighterHp = Record<string, { hp: number; maxHp: number }>;

// Non-repeating picker (module scope) so the caster works through the pool instead of looping
// one line; its memory of recent calls persists across the whole bracket.
const pick = createLinePicker();

const nameOf = (ref: FighterRef | null, fallback: string): string => (ref ? t(ref.name) : fallback);

/** Build the line for one decided bout, accurate to who won and how convincingly. */
const buildMatchCommentary = (
  match: TournamentMatch,
  sideFighter: SideFighter,
  fighterHealth: FighterHp,
  guaranteedWinner: string | undefined,
  playerName: string,
  chatter: TournamentAnnouncerChatter | undefined,
): string => {
  if (!match.victor) return '';

  if (match.isPlayer) {
    const opponent = sideFighter(match, 'second');
    const opponentName = nameOf(opponent, t('their opponent'));
    const pool =
      match.victor === 'first'
        ? (chatter?.playerWin ?? MATCH_COMMENTARY.playerWin)
        : (chatter?.playerLoss ?? MATCH_COMMENTARY.playerLoss);
    return t(pick(pool), { player: playerName, opponent: opponentName });
  }

  const winner = sideFighter(match, match.victor);
  const loser = sideFighter(match, match.victor === 'first' ? 'second' : 'first');
  const winnerName = nameOf(winner, t('A challenger'));
  const loserName = nameOf(loser, t('their opponent'));

  if (chatter) {
    return t(pick(chatter.match), { winner: winnerName, loser: loserName });
  }

  let flavor: MatchFlavor = 'even';
  if (guaranteedWinner && winner && winner.name === guaranteedWinner) {
    flavor = 'champion';
  } else {
    const h = winner ? fighterHealth[winner.key] : undefined;
    const frac = h && h.maxHp > 0 ? h.hp / h.maxHp : undefined;
    if (frac !== undefined) {
      if (frac >= 0.85) flavor = 'blowout';
      else if (frac >= 0.65) flavor = 'dominant';
      else if (frac >= 0.35) flavor = 'even';
      else if (frac >= 0.15) flavor = 'close';
      else flavor = 'nailbiter';
    }
  }
  return t(pick(MATCH_COMMENTARY[flavor]), { winner: winnerName, loser: loserName });
};

/** Build the line for one decided crafting matchup, read off the margin between the pieces. */
const buildCraftCommentary = (
  match: TournamentMatch,
  sideFighter: SideFighter,
  guaranteedWinner: string | undefined,
  playerName: string,
  chatter: TournamentAnnouncerChatter | undefined,
): string => {
  if (!match.victor) return '';

  const winnerSide = match.victor === 'first' ? match.craft?.first : match.craft?.second;
  const loserSide = match.victor === 'first' ? match.craft?.second : match.craft?.first;

  if (match.isPlayer) {
    const opponent = sideFighter(match, 'second');
    const opponentName = nameOf(opponent, t('their opponent'));
    const pool =
      match.victor === 'first'
        ? (chatter?.craftPlayerWin ?? chatter?.playerWin ?? CRAFT_COMMENTARY.playerWin)
        : (chatter?.craftPlayerLoss ?? chatter?.playerLoss ?? CRAFT_COMMENTARY.playerLoss);
    return t(pick(pool), { player: playerName, opponent: opponentName });
  }

  const winner = sideFighter(match, match.victor);
  const loser = sideFighter(match, match.victor === 'first' ? 'second' : 'first');
  const winnerName = nameOf(winner, t('A challenger'));
  const loserName = nameOf(loser, t('their opponent'));

  if (chatter) {
    return t(pick(chatter.craftMatch ?? chatter.match), {
      winner: winnerName,
      loser: loserName,
    });
  }

  let flavor: CraftFlavor = 'clear';
  if (guaranteedWinner && winner && winner.name === guaranteedWinner) {
    flavor = 'champion';
  } else if (winnerSide && loserSide) {
    const ratio = loserSide.quality > 0 ? winnerSide.quality / loserSide.quality : CRAFT_CRUSHING;
    if (ratio >= CRAFT_CRUSHING) flavor = 'crushing';
    else if (ratio >= CRAFT_CLEAR) flavor = 'clear';
    else if (ratio >= CRAFT_CLOSE) flavor = 'close';
    else flavor = 'photo';
  }
  return t(pick(CRAFT_COMMENTARY[flavor]), { winner: winnerName, loser: loserName });
};

/**
 * A hype name for how many competitors remain, so the wrap-up escalates with the stage.
 *
 * The odd counts fall back to a plain figure rather than "fighters", which put a bout in the
 * middle of every crafting wrap-up. Every line that takes this keeps it after a comma or a
 * preposition, because it fills lowercase and opened sentences with a small letter.
 */
const stageName = (survivors: number, kind: TournamentRoundKind): string => {
  if (survivors === 4) return t('the final four');
  if (survivors === 8) return t('the final eight');
  if (survivors === 16) return t('sixteen');
  return kind === 'crafting'
    ? t('{n} benches', { n: String(survivors) })
    : t('{n} fighters', { n: String(survivors) });
};

/** The champion call, which reads the same however the final was contested. */
const buildChampionLine = (
  match: TournamentMatch,
  sideFighter: SideFighter,
  playerName: string,
  chatter: TournamentAnnouncerChatter | undefined,
): string => {
  if (match.isPlayer && match.victor === 'first') {
    return t(pick(chatter?.championPlayer ?? CHAMPION_PLAYER), { player: playerName });
  }
  const champ = match.victor
    ? nameOf(sideFighter(match, match.victor), t('the champion'))
    : t('the champion');
  return t(pick(chatter?.championOther ?? CHAMPION_OTHER), { winner: champ });
};

/**
 * The player's own result, appended to a wrap-up so their run is always called. Read off the
 * discipline as well as the result: a bench round has nobody swinging at anybody, and the
 * fought lines said so out loud.
 */
const playerTail = (
  round: TournamentRound,
  sideFighter: SideFighter,
  playerName: string,
  kind: TournamentRoundKind,
  chatter: TournamentAnnouncerChatter | undefined,
  upsetLines: string[],
): string => {
  const pm = round.matches.find((m) => m.isPlayer);
  if (!pm || !pm.victor) return '';
  if (pm.victor === 'second' && upsetLines.length > 0) {
    const opponent = nameOf(sideFighter(pm, 'second'), t('their opponent'));
    return ' ' + t(pick(upsetLines), { player: playerName, opponent });
  }
  const advanced =
    chatter?.playerAdvanced ??
    (kind === 'crafting' ? CRAFT_PLAYER_ADVANCED : ROUND_PLAYER_ADVANCED);
  const out = chatter?.playerOut ?? (kind === 'crafting' ? CRAFT_PLAYER_OUT : ROUND_PLAYER_OUT);
  return ' ' + t(pick(pm.victor === 'first' ? advanced : out), { player: playerName });
};

/** Build the wrap-up for a fully-decided bout round. */
const buildRoundCommentary = (
  round: TournamentRound,
  sideFighter: SideFighter,
  fighterHealth: FighterHp,
  playerName: string,
  chatter: TournamentAnnouncerChatter | undefined,
  upsetLines: string[],
): string => {
  const survivors = round.matches.length;
  if (survivors === 1) {
    const championLine = buildChampionLine(round.matches[0], sideFighter, playerName, chatter);
    const playerMatch = round.matches[0];
    if (playerMatch.isPlayer && playerMatch.victor === 'second' && upsetLines.length > 0) {
      const opponent = nameOf(sideFighter(playerMatch, 'second'), t('their opponent'));
      return (
        championLine +
        ' ' +
        t(pick(upsetLines), { player: playerName, opponent })
      );
    }
    return championLine;
  }

  if (chatter) {
    const stage = stageName(survivors, 'combat');
    const pool = survivors === 2 ? chatter.finalists : chatter.round;
    return (
      t(pick(pool), { stage, survivors: String(survivors) }) +
      playerTail(round, sideFighter, playerName, 'combat', chatter, upsetLines)
    );
  }

  // Read the round's character from how convincingly the non-player bouts were won.
  let close = 0;
  let dominant = 0;
  let tallied = 0;
  round.matches.forEach((m) => {
    if (!m.victor || m.isPlayer) return;
    const w = sideFighter(m, m.victor);
    const h = w ? fighterHealth[w.key] : undefined;
    const frac = h && h.maxHp > 0 ? h.hp / h.maxHp : undefined;
    if (frac === undefined) return;
    tallied++;
    if (frac <= 0.3) close++;
    else if (frac >= 0.75) dominant++;
  });

  const stage = stageName(survivors, 'combat');
  let text: string;
  if (survivors === 2) {
    text = t(pick(ROUND_FINALISTS), { stage, survivors: String(survivors) });
  } else {
    let pool = ROUND_WRAP_MIXED;
    if (tallied > 0 && close / tallied >= 0.4) pool = ROUND_WRAP_BRUTAL;
    else if (tallied > 0 && dominant / tallied >= 0.55) pool = ROUND_WRAP_DOMINANT;
    text = t(pick(pool), { stage, survivors: String(survivors) });
  }
  return text + playerTail(round, sideFighter, playerName, 'combat', chatter, upsetLines);
};

/** Build the wrap-up for a fully-decided crafting round, read off how the bench did. */
const buildCraftRoundCommentary = (
  round: TournamentRound,
  sideFighter: SideFighter,
  playerName: string,
  expectedQuality: number,
  chatter: TournamentAnnouncerChatter | undefined,
): string => {
  const survivors = round.matches.length;
  if (survivors === 1) {
    return buildChampionLine(round.matches[0], sideFighter, playerName, chatter);
  }

  if (chatter) {
    const stage = stageName(survivors, 'crafting');
    const pool =
      survivors === 2
        ? (chatter.craftFinalists ?? chatter.finalists)
        : (chatter.craftRound ?? chatter.round);
    return (
      t(pick(pool), { stage, survivors: String(survivors) }) +
      playerTail(round, sideFighter, playerName, 'crafting', chatter, [])
    );
  }

  let masterful = 0;
  let ruined = 0;
  let tallied = 0;
  round.matches.forEach((m) => {
    if (!m.victor || m.isPlayer) return;
    const side = m.victor === 'first' ? m.craft?.first : m.craft?.second;
    if (!side || expectedQuality <= 0) return;
    tallied++;
    const ratio = side.quality / expectedQuality;
    if (ratio >= BENCH_MASTERFUL) masterful++;
    else if (ratio <= BENCH_RUINED) ruined++;
  });

  const stage = stageName(survivors, 'crafting');
  let text: string;
  if (survivors === 2) {
    text = t(pick(CRAFT_FINALISTS), { stage, survivors: String(survivors) });
  } else {
    let pool = CRAFT_WRAP_MIXED;
    if (tallied > 0 && masterful / tallied >= 0.45) pool = CRAFT_WRAP_MASTERFUL;
    else if (tallied > 0 && ruined / tallied >= 0.45) pool = CRAFT_WRAP_RUINED;
    text = t(pick(pool), { stage, survivors: String(survivors) });
  }
  return text + playerTail(round, sideFighter, playerName, 'crafting', chatter, []);
};

interface Params {
  resolvingRound: number | null;
  allLiveRounds: TournamentRound[];
  fighterHealth: FighterHp;
  guaranteedWinner: string | undefined;
  sideFighter: SideFighter;
  playerName: Translatable;
  /** The announcer's opening lines about the player, spoken once at the tournament start. */
  playerIntro: string[];
  /** Record-specific reactions when the player is eliminated. */
  playerUpsetLines: string[];
  /** The running tournament, which is what says how each round is contested. */
  config: TournamentConfig | undefined;
  /** The draw seed, so a crafting round's board can be read out as it opens. */
  seed: number | undefined;
  /** The live round's index, used to call the board and the change of discipline. */
  currentRoundIndex: number;
  /** How many rounds the card runs, which sets what each crafting round asks for. */
  totalRounds: number;
}

/**
 * Turns the resolution cascade into a paced stream of announcer lines. It watches victors
 * landing in the round data (the same store update that records residual HP or the pieces
 * made, so flavour is consistent), emits one line per match plus a round wrap-up, and drains
 * them through the shared commentary queue at a readable pace.
 *
 * The caster knows the whole card, not just the round in front of them: a crafting round has
 * its board read out as it opens, and a round that hands over to a different discipline is
 * called as such, so the player hears the change coming rather than discovering it.
 *
 * Returns the line currently on screen.
 */
export const useTournamentCommentary = (p: Params): CommentaryLine | null => {
  const { current, enqueue } = useCommentaryQueue(DISPLAY_MS, MAX_QUEUE);
  const seenRef = useRef<Set<string>>(new Set());
  const introDoneRef = useRef(false);

  const playerName = typeof p.playerName === 'string' ? p.playerName : t(p.playerName);
  // The ceiling the field is crafting against, which is what the caster reads a round's
  // standard off. Set by the card, the same as everywhere else.
  const craftCeiling = maxCraftQuality(p.config?.realm ?? 'qiCondensation');

  // The announcer's opening: introduce the player once, at the tournament's start (the bracket
  // only supplies intro lines before the first round).
  useEffect(() => {
    if (introDoneRef.current || p.playerIntro.length === 0) return;
    introDoneRef.current = true;
    p.playerIntro.forEach((line) => enqueue(line));
  }, [p.playerIntro, enqueue]);

  // A crafting round opens with the caster naming the harmony the judges have declared for.
  // He names it and nothing else: the multiplier behind the call is on the board hung over
  // the round and on every card in the bench dialog, which is where a player reads numbers.
  useEffect(() => {
    if (roundKindFor(p.config, p.currentRoundIndex) !== 'crafting') return;
    const key = `board-${p.currentRoundIndex}`;
    if (seenRef.current.has(key)) return;
    seenRef.current.add(key);
    const complexity = harmonyComplexity(p.seed ?? 0, p.currentRoundIndex);
    const best = favouredHarmony(complexity);
    enqueue(
      t(pick(p.config?.announcerChatter?.craftBoard ?? CRAFT_ROUND_BOARD), {
        harmony: t(harmonyName(best)),
      }),
    );
  }, [p.config, p.currentRoundIndex, p.seed, enqueue]);

  useEffect(() => {
    if (p.resolvingRound === null) return;
    const round = p.allLiveRounds[p.resolvingRound];
    if (!round) return;
    const kind = roundKindFor(p.config, p.resolvingRound);

    round.matches.forEach((m, mi) => {
      if (!m.secondKey || (!m.isPlayer && !m.firstKey)) return;
      const key = `${p.resolvingRound}-${mi}`;
      if (m.victor && !seenRef.current.has(key)) {
        seenRef.current.add(key);
        enqueue(
          kind === 'crafting'
            ? buildCraftCommentary(
                m,
                p.sideFighter,
                p.guaranteedWinner,
                playerName,
                p.config?.announcerChatter,
              )
            : buildMatchCommentary(
                m,
                p.sideFighter,
                p.fighterHealth,
                p.guaranteedWinner,
                playerName,
                p.config?.announcerChatter,
              ),
        );
      }
    });

    if (round.matches.length > 0 && round.matches.every((m) => m.victor)) {
      const wrapKey = `wrap-${p.resolvingRound}`;
      if (!seenRef.current.has(wrapKey)) {
        seenRef.current.add(wrapKey);
        enqueue(
          kind === 'crafting'
            ? buildCraftRoundCommentary(
                round,
                p.sideFighter,
                playerName,
                craftThreshold(craftCeiling, p.resolvingRound, p.totalRounds, p.config?.realm),
                p.config?.announcerChatter,
              )
            : buildRoundCommentary(
                round,
                p.sideFighter,
                p.fighterHealth,
                playerName,
                p.config?.announcerChatter,
                p.playerUpsetLines,
              ),
        );

        // The card changes discipline: call it now, while the survivors are still walking off.
        const next = p.resolvingRound + 1;
        if (next < p.totalRounds) {
          const nextKind = roundKindFor(p.config, next);
          if (nextKind !== kind) {
            const custom = p.config?.announcerChatter;
            enqueue(
              t(
                pick(
                  nextKind === 'crafting'
                    ? (custom?.toCrafting ?? FORMAT_TO_CRAFTING)
                    : (custom?.toCombat ?? FORMAT_TO_COMBAT),
                ),
              ),
            );
          }
        }
      }
    }
  }, [
    p.resolvingRound,
    p.allLiveRounds,
    p.fighterHealth,
    p.guaranteedWinner,
    p.sideFighter,
    p.config,
    p.totalRounds,
    p.playerUpsetLines,
    playerName,
    enqueue,
  ]);

  return current;
};
