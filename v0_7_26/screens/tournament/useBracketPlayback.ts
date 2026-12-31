import { getSectPromotionRuleByTournamentId } from '../../data/sect/sectPromotionSchedule';
import { promotionCraftBonus } from '../../data/tournament/promotionPerformance';
import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import type { AppDispatch } from '../../store';
import {
  clearPlayback,
  resolveMatch,
  applyTournamentActions,
} from '../../store/slices/tournamentSlice';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { simulateEnemyMatch } from '../../combat/simulateEnemyMatch';
import { entrant } from '../../data/tournament/tournamentEntrants';
import type { EnemyEntity } from '../../types/entity';
import type { Realm } from '../../types/realm';
import type { TournamentConfig } from '../../types/event';
import {
  availablePills,
  buildTournamentPillBuffs,
  chooseEnemyPill,
  combatPillStacks,
  craftPillStackTotal,
  pillStacksFromQuality,
} from '../../data/tournament/tournamentPills';
import { maxCraftQuality, rollCrafterSide } from '../../data/tournament/tournamentCraftRound';
import { futureRoundKinds, roundKindFor } from '../../data/tournament/tournamentRoundKinds';
import type {
  TournamentRound,
  TournamentRoundKind,
  TournamentActionApplication,
  TournamentPillId,
  TournamentPillStacks,
  TournamentActionChoice,
  TournamentCraftSide,
  TournamentMatchCraft,
} from '../../types/tournament';
import type { BracketLayout } from './bracketLayout';
import type { BarLayout } from './bracketPlacements';
import type { CameraState, MatchAnimState } from './bracketTypes';

/** The current HP of a fighter, carried between rounds. */
interface FighterHp {
  hp: number;
  maxHp: number;
}

/** The player's finished-fight outcome, applied to their match during the cascade. */
interface PendingPlayerResult {
  playerWon: boolean;
  playerHp: number;
  playerMaxHp: number;
  opponentHp: number;
  opponentMaxHp: number;
}

/** The player's finished-craft outcome, applied to their match during the cascade. */
interface PendingPlayerCraft {
  playerWon: boolean;
  player: TournamentCraftSide;
  opponent: TournamentCraftSide;
  pill: TournamentPillId;
  pillStacks: number;
}

/** A fully-decided match: who took it, plus whatever record its round kind produced. */
interface MatchResolution {
  matchIndex: number;
  victor: 'first' | 'second';
  firstKey: string;
  secondKey: string;
  health?: {
    firstHp: number;
    firstMaxHp: number;
    secondHp: number;
    secondMaxHp: number;
  };
  craft?: TournamentMatchCraft;
}

// A bout the stands would react to even though the player is only watching it. The loser is
// always zeroed on resolve, so the winner's residual health is the whole story of how the bout
// went: walking away untouched means they were never troubled, and walking away on a sliver
// means it went to the wire.
const NOTABLE_BLOWOUT = 0.9;
const NOTABLE_NAILBITER = 0.1;
/** Matches that must pass between crowd reactions to those bouts, so a round of one-sided
 *  finishes murmurs a few times rather than roaring straight through. */
const NOTABLE_CHEER_GAP = 3;
/** The stands heard from across the arena, reacting to a bout the player is only watching. */
const NOTABLE_CHEER_VOLUME = 0.3;
/** Blows in the bracket are the whole field fighting at once, not the player's own bout, so
 *  they sit back in the mix; the cascade is dozens of them in a row. */
const BOUT_BLOW_VOLUME = 0.7;
/** Same reasoning for the cauldrons: a crafting round is the whole field working at once. */
const CRAFT_VOLUME = 0.85;
/** The pot landing between the two of them. A bout has a blow to open on and a craft had only
 *  a shimmer, which read as nothing happening at all. */
const CRAFT_IMPACT_VOLUME = 1;
/** A crafting match the stands would react to: one side more than doubled the other's piece. */
const NOTABLE_CRAFT_MARGIN = 2;

const notableFinish = (r: MatchResolution | null): boolean => {
  if (!r) return false;
  if (r.craft) {
    const winner = r.victor === 'first' ? r.craft.first : r.craft.second;
    const loser = r.victor === 'first' ? r.craft.second : r.craft.first;
    if (!winner || !loser || loser.quality <= 0) return false;
    return winner.quality / loser.quality >= NOTABLE_CRAFT_MARGIN;
  }
  if (!r.health) return false;
  const wonFirst = r.victor === 'first';
  const maxHp = wonFirst ? r.health.firstMaxHp : r.health.secondMaxHp;
  if (maxHp <= 0) return false;
  const frac = (wonFirst ? r.health.firstHp : r.health.secondHp) / maxHp;
  return frac >= NOTABLE_BLOWOUT || frac <= NOTABLE_NAILBITER;
};

/** State needed to render the player's between-rounds pill tray. */
export interface ActionPromptState {
  /** The player's current pill stacks, so the tray can show each pill's total. */
  playerPills: TournamentPillStacks;
  /** The player's carried HP after their bout, for the recovery pill. */
  hp: number;
  maxHp: number;
  /** The pills on the tray, filtered to what the rest of the card still asks for. */
  offered: TournamentPillId[];
  /** Stacks the chosen pill is handed over at, so the tray can state the whole figure. */
  stacks: number;
}

interface PlaybackParams {
  layout: BracketLayout;
  /** Geometry of the final standings shelf, used to frame it once the final resolves. */
  barLayout: BarLayout | null;
  allLiveRounds: TournamentRound[];
  previousRounds: TournamentRound[];
  currentCol: number;
  awaitingPlayback: boolean;
  vp: { w: number; h: number };
  focusScale: number;
  overviewScale: number;
  setCamera: React.Dispatch<React.SetStateAction<CameraState>>;
  onPlaybackActiveChange: (active: boolean) => void;
  /** Game flags, needed to build combat entities for the side-match simulations. */
  flags: Record<string, number>;
  /** The tournament's entrants: matches name their fighters, the fighters are derived here. */
  entrants: EnemyEntity[];
  /** Carried HP per fighter at the start of the cascade (snapshot). */
  fighterHealth: Record<string, FighterHp>;
  /** Accumulated between-round pills per fighter at the start of the cascade (snapshot). */
  tournamentBuffs: Record<string, TournamentPillStacks>;
  /** The player's fight outcome, carried from combat for their match. */
  pendingPlayerResult: PendingPlayerResult | undefined;
  /** The player's craft outcome, carried from the cauldron for their match. */
  pendingPlayerCraft: PendingPlayerCraft | undefined;
  /** The running tournament, which is what says how each round is contested. */
  config: TournamentConfig | undefined;
  /** The draw seed, which every crafting round's board and every NPC's hand comes from. */
  seed: number | undefined;
  /** Rounds this bracket runs in total, so the pill tray knows what is still to come. */
  totalRounds: number;
  /** A fighter guaranteed to win their matches (the seeded champion), if any. */
  guaranteedWinner?: string;
}

export interface BracketPlayback {
  /** The round whose clash cascade is currently playing, or null when idle. */
  resolvingRound: number | null;
  matchStates: MatchAnimState[];
  /**
   * What each match of a crafting round put up, revealed as its cauldron is worked so the
   * stars can rise before the result lands. Empty for a combat round.
   */
  matchCrafts: (TournamentMatchCraft | null)[];
  /** How the round currently resolving is contested, which is what the clash draws. */
  resolvingKind: TournamentRoundKind;
  /** True once survivors have flown into the next column. */
  migrated: boolean;
  /** The match within the resolving round currently in focus. */
  activeMatch: number | null;
  /** Cancels any running cascade, resolving every remaining match at once (Skip). */
  finishToSteady: () => void;
  /** When set, the player must pick a between-rounds pill. */
  actionPrompt: ActionPromptState | null;
  /** Records the player's pill choice, unblocking the paused cascade. */
  resolvePlayerAction: (choice: TournamentActionChoice) => void;
}

/**
 * Drives the resolution cascade after a round is decided. The player's own match is applied
 * from whatever they came back with (a finished fight, or a finished craft); every other
 * match is decided one at a time, with the next one worked out while the previous result
 * animates so the compute hides behind the animation (Skip bursts the rest at once). Each
 * match's result is dispatched as it lands so the nodes animate and carried state persists
 * between rounds.
 *
 * How a match is decided is the round's business, not the cascade's: a fought round runs a
 * genuine simulation seeded with each fighter's carried HP and pills, and a crafted round
 * rolls each competitor's piece off the round's board and their own hand. Everything after
 * that (framing, pacing, the pill phase, migration) is shared.
 */
export function useBracketPlayback(params: PlaybackParams): BracketPlayback {
  const {
    layout,
    barLayout,
    allLiveRounds,
    previousRounds,
    currentCol,
    awaitingPlayback,
    vp,
    focusScale,
    overviewScale,
    setCamera,
    onPlaybackActiveChange,
  } = params;

  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();

  const [resolvingRound, setResolvingRound] = useState<number | null>(null);
  const [matchStates, setMatchStates] = useState<MatchAnimState[]>([]);
  const [matchCrafts, setMatchCrafts] = useState<(TournamentMatchCraft | null)[]>([]);
  const [resolvingKind, setResolvingKind] = useState<TournamentRoundKind>('combat');
  const [migrated, setMigrated] = useState(false);
  const [activeMatch, setActiveMatch] = useState<number | null>(null);
  const [actionPrompt, setActionPrompt] = useState<ActionPromptState | null>(null);

  // Mirrors of the two states the soft-lock watchdog inspects, read from refs so the watchdog
  // sees the latest values without re-subscribing.
  const resolvingRoundRef = useRef<number | null>(null);
  resolvingRoundRef.current = resolvingRound;
  const actionPromptRef = useRef<ActionPromptState | null>(null);
  actionPromptRef.current = actionPrompt;

  const initedRef = useRef(false);
  const tokenRef = useRef<{ cancelled: boolean }>({ cancelled: true });
  const startedRoundRef = useRef<number>(-1);
  const resolvedRef = useRef<Set<number>>(new Set());
  // Fast-forward flag (Skip) and the resolver for an in-flight wait, so Skip aborts the
  // current pause instantly and every later pause returns immediately.
  const skipRef = useRef(false);
  const abortWaitRef = useRef<null | (() => void)>(null);
  // Resolver for the player's pill prompt promise; called when the player picks.
  const actionResolveRef = useRef<null | ((choice: TournamentActionChoice) => void)>(null);
  // Lands any unresolved matches if the bracket unmounts mid-cascade.
  const dispatchRemainingRef = useRef<null | (() => void)>(null);
  // Force-repair hook (installed by the running cascade) and a watchdog that fires it shortly
  // after Skip if the cascade has not settled, so the player can never be soft-locked.
  const repairRef = useRef<null | (() => void)>(null);
  const watchdogRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Latest resolution inputs, captured via a ref so the cascade reads a stable snapshot
  // and the effect does not re-run each time a match resolution updates fighterHealth.
  const snapshotRef = useRef({
    flags: params.flags,
    entrants: params.entrants,
    fighterHealth: params.fighterHealth,
    tournamentBuffs: params.tournamentBuffs,
    pendingPlayerResult: params.pendingPlayerResult,
    pendingPlayerCraft: params.pendingPlayerCraft,
    config: params.config,
    seed: params.seed,
    totalRounds: params.totalRounds,
    guaranteedWinner: params.guaranteedWinner,
  });
  snapshotRef.current = {
    flags: params.flags,
    entrants: params.entrants,
    fighterHealth: params.fighterHealth,
    tournamentBuffs: params.tournamentBuffs,
    pendingPlayerResult: params.pendingPlayerResult,
    pendingPlayerCraft: params.pendingPlayerCraft,
    config: params.config,
    seed: params.seed,
    totalRounds: params.totalRounds,
    guaranteedWinner: params.guaranteedWinner,
  };

  const setMatchState = useCallback((m: number, s: MatchAnimState) => {
    setMatchStates((prev) => prev.map((v, i) => (i === m ? s : v)));
  }, []);

  // Initial framing: position the camera instantly at the frame the view should open
  // on, as a layout effect (before the first paint) so it never flies in from the
  // default origin. When a round resolution is pending (we just returned from a bout or
  // a craft), open on the round being replayed (currentCol - 1, where the player stood)
  // so the cascade begins from the correct spot; otherwise open on the live column. Runs
  // once (initedRef) so it never later yanks the view off the resolving round.
  useLayoutEffect(() => {
    if (initedRef.current || vp.w === 0 || layout.rounds.length === 0) return;
    initedRef.current = true;
    const pending = awaitingPlayback || resolvingRound !== null;
    const col = pending
      ? Math.max(0, previousRounds.length - 1)
      : Math.min(currentCol, layout.rounds.length - 1);
    const f = layout.rounds[col]?.matches[0]?.focus;
    if (f) setCamera({ cx: f.x, cy: f.y, scale: focusScale, ms: 0 });
  }, [
    vp.w,
    layout,
    focusScale,
    currentCol,
    awaitingPlayback,
    resolvingRound,
    previousRounds.length,
    setCamera,
  ]);

  // Skip: fast-forward the cascade. The running loop and every remaining pause honour
  // skipRef, and the in-flight wait is aborted so the jump is immediate.
  const finishToSteady = useCallback(() => {
    skipRef.current = true;
    abortWaitRef.current?.();
    // Guarantee against soft-lock: if a moment after Skip the cascade is still parked (a round
    // is resolving and no pill tray is up for the player to answer), force it to settle.
    // Skip is only offered when no tray is showing, so this can never cut off a live choice.
    if (watchdogRef.current) clearTimeout(watchdogRef.current);
    watchdogRef.current = setTimeout(() => {
      if (resolvingRoundRef.current !== null && actionPromptRef.current === null) {
        repairRef.current?.();
      }
    }, 900);
  }, []);

  // Records the player's pill choice, resolving the paused cascade via the resolver the
  // action phase installed (which also clears the Skip hook and hides the tray together,
  // so the tray can never hide without the promise resolving). The choice itself is applied
  // to the store by the caller (which also updates the player slice for a recovery) before this.
  const resolvePlayerAction = useCallback((choice: TournamentActionChoice) => {
    actionResolveRef.current?.(choice);
  }, []);

  // A round was just decided (VictoryDialog or the craft result set awaitingPlayback). Play
  // the cascade once, then clear the flag. startedRoundRef guards against re-entry.
  useEffect(() => {
    // Saves taken during playback have already cleared awaitingPlayback. Resume
    // their unfinished round instead of leaving the bracket without a next round.
    const unfinishedRound = previousRounds.at(-1)?.matches.some((match) => !match.victor);
    if (!awaitingPlayback && !unfinishedRound) return;
    if (vp.w === 0) return; // wait until the viewport is measured so focusScale is correct
    const rc = previousRounds.length - 1;
    if (rc < 0) return;
    if (startedRoundRef.current === rc) return;

    const round = allLiveRounds[rc];
    if (!round) return;

    startedRoundRef.current = rc;
    initedRef.current = true; // playback owns the camera from here on
    resolvedRef.current = new Set();
    skipRef.current = false;
    dispatch(clearPlayback());

    const snap = snapshotRef.current;
    const kind = roundKindFor(snap.config, rc);
    const isCraftRound = kind === 'crafting';
    const promotion = getSectPromotionRuleByTournamentId(snap.config?.id ?? '');
    const seed = snap.seed ?? 0;
    const realm: Realm = snap.config?.realm ?? 'qiCondensation';
    // Captured now: the store clears both pending results the moment the round's last
    // match resolves, which is before the pill phase reads them.
    const playerCraft = snap.pendingPlayerCraft;

    const token = { cancelled: false };
    tokenRef.current = token;
    setResolvingRound(rc);
    setResolvingKind(kind);
    setMigrated(false);
    setMatchStates(round.matches.map(() => 'unresolved'));
    setMatchCrafts(round.matches.map(() => null));
    setActiveMatch(0);
    onPlaybackActiveChange(true);

    const rl = layout.rounds[rc];
    const cc = rc + 1;
    const count = round.matches.length;
    const resolvedSet = resolvedRef.current;
    // Each match's resolution, kept so the pill phase can read the winners + their state.
    const roundResolutions: (MatchResolution | null)[] = new Array(count).fill(null);

    // A cancellable pause: resolves immediately when skipping, and exposes an abort so
    // Skip can cut the current wait short.
    const wait = (ms: number): Promise<void> =>
      new Promise<void>((res) => {
        if (skipRef.current) {
          res();
          return;
        }
        const timeout = setTimeout(() => {
          abortWaitRef.current = null;
          res();
        }, ms);
        abortWaitRef.current = () => {
          clearTimeout(timeout);
          abortWaitRef.current = null;
          res();
        };
      });

    /** One crafting matchup, rolled off the round's board and each competitor's own hand. */
    const resolveCraftMatch = (m: number, a: EnemyEntity, b: EnemyEntity): MatchResolution => {
      const firstKey = a.name;
      const secondKey = b.name;
      const ceiling = (fighter: EnemyEntity) =>
        maxCraftQuality(realm, snap.config?.rosterOnly ? fighter.realm : realm);
      const roll = (fighter: EnemyEntity) =>
        rollCrafterSide(
          seed,
          rc,
          fighter.name,
          ceiling(fighter),
          snap.totalRounds,
          craftPillStackTotal(snap.tournamentBuffs[fighter.name]),
          realm,
          promotion ? promotionCraftBonus(fighter, realm) : 0,
        );
      const first = roll(a);
      const second = roll(b);
      // The seeded champion is protected only from an upset. Natural wins keep the
      // actual rolled result rather than being replaced by the guarantee.
      const gw = snap.guaranteedWinner;
      let firstWon = first.quality >= second.quality;
      if (!firstWon && gw === firstKey) firstWon = true;
      else if (firstWon && gw === secondKey) firstWon = false;

      return {
        matchIndex: m,
        victor: firstWon ? 'first' : 'second',
        firstKey,
        secondKey,
        craft: { first, second },
      };
    };

    // Compute (but do not yet apply) the outcome of one match: the player's match from
    // whatever they came back with, everything else decided by the round's own rules. This
    // is the expensive step for a fought round, so it is run one match ahead of time.
    const computeResolution = (m: number): MatchResolution | null => {
      if (resolvedSet.has(m)) return null;
      const match = round.matches[m];
      if (!match) return null;
      const secondKey = match.secondKey ?? '';

      // Keep results already committed before an interruption, including carried
      // health, rather than simulating those fights again on reload.
      if (match.victor) {
        const firstKey = match.isPlayer ? 'player' : (match.firstKey ?? '');
        const first = snap.fighterHealth[firstKey];
        const second = snap.fighterHealth[secondKey];
        return {
          matchIndex: m,
          victor: match.victor,
          firstKey,
          secondKey,
          craft: match.craft,
          health:
            first && second
              ? {
                  firstHp: first.hp,
                  firstMaxHp: first.maxHp,
                  secondHp: second.hp,
                  secondMaxHp: second.maxHp,
                }
              : undefined,
        };
      }

      if (match.isPlayer) {
        if (isCraftRound) {
          const p = playerCraft;
          const playerWon = p?.playerWon ?? true;
          return {
            matchIndex: m,
            victor: playerWon ? 'first' : 'second',
            firstKey: 'player',
            secondKey,
            craft: { first: p?.player, second: p?.opponent },
          };
        }
        const p = snap.pendingPlayerResult;
        const playerWon = p?.playerWon ?? true;
        // The loser always shows 0 HP; only the winner keeps their residual.
        return {
          matchIndex: m,
          victor: playerWon ? 'first' : 'second',
          firstKey: 'player',
          secondKey,
          health: {
            firstHp: playerWon ? (p?.playerHp ?? 0) : 0,
            firstMaxHp: p?.playerMaxHp ?? 1,
            secondHp: playerWon ? 0 : (p?.opponentHp ?? 0),
            secondMaxHp: p?.opponentMaxHp ?? 1,
          },
        };
      }

      const a = entrant(snap.entrants, match.firstKey);
      const b = entrant(snap.entrants, match.secondKey);
      if (!a || !b)
        return {
          matchIndex: m,
          victor: a || !b ? 'first' : 'second',
          firstKey: match.firstKey ?? '',
          secondKey,
        };

      if (isCraftRound) return resolveCraftMatch(m, a, b);

      const res = simulateEnemyMatch(
        a,
        b,
        snap.flags,
        snap.fighterHealth[a.name]?.hp,
        snap.fighterHealth[secondKey]?.hp,
        buildTournamentPillBuffs(snap.tournamentBuffs[a.name]),
        buildTournamentPillBuffs(snap.tournamentBuffs[secondKey]),
      );

      // The seeded champion is a fallback, not a replacement for the simulation.
      // A natural win keeps its real residual HP; protection intervenes only on an upset.
      const gw = snap.guaranteedWinner;
      const simulatedWinner = res.winner === 'a' ? a.name : secondKey;
      if (gw && simulatedWinner !== gw && (a.name === gw || secondKey === gw)) {
        const aWins = a.name === gw;
        return {
          matchIndex: m,
          victor: aWins ? 'first' : 'second',
          firstKey: a.name,
          secondKey,
          health: {
            firstHp: aWins ? 1 : 0,
            firstMaxHp: res.maxHpA,
            secondHp: aWins ? 0 : 1,
            secondMaxHp: res.maxHpB,
          },
        };
      }

      // The loser always drops to 0 HP (even on a timeout decided by HP fraction); only
      // the winner keeps their residual HP to carry into the next round.
      const firstWon = res.winner === 'a';
      return {
        matchIndex: m,
        victor: firstWon ? 'first' : 'second',
        firstKey: a.name,
        secondKey,
        health: {
          firstHp: firstWon ? res.hpA : 0,
          firstMaxHp: res.maxHpA,
          secondHp: firstWon ? 0 : res.hpB,
          secondMaxHp: res.maxHpB,
        },
      };
    };

    const applyResolution = (resolution: MatchResolution | null) => {
      if (!resolution) return;
      resolvedSet.add(resolution.matchIndex);
      roundResolutions[resolution.matchIndex] = resolution;
      dispatch(resolveMatch(resolution));
    };

    const finalIdx = layout.rounds.length - 1;
    const isFinal = rc === finalIdx;

    // Big early rounds play fast so the cascade stays snappy; late rounds get full drama.
    const speed = count > 16 ? 0.55 : count > 8 ? 0.78 : 1;
    const CAM = 440 * speed;
    // A cauldron has to appear and be worked before it can produce anything, so a crafting
    // round holds on the clash longer than a bout's single exchange does.
    const CLASH = (isCraftRound ? 760 : 240) * speed;
    const RESOLVE = (isCraftRound ? 520 : 360) * speed;

    const settle = () => {
      setResolvingRound(null);
      setActiveMatch(null);
      onPlaybackActiveChange(false);
      const f = layout.rounds[currentCol]?.matches[0]?.focus;
      if (f) setCamera({ cx: f.x, cy: f.y, scale: focusScale, ms: skipRef.current ? 0 : 520 });
    };

    // Between-rounds pills: every advancing NPC takes one (or, in a crafting round, keeps the
    // one they just made), then the player is asked when they are still in and did not already
    // choose theirs at the cauldron. Runs before the survivors migrate.
    const runActionPhase = async () => {
      const enemyApps: TournamentActionApplication[] = [];
      let playerAdvanced = false;
      let playerHp = 0;
      let playerMaxHp = 1;
      // The tray is decided by what the bracket still has to contest, from the next round on.
      const upcoming = futureRoundKinds(snap.config, cc, snap.totalRounds);

      for (let m = 0; m < count; m++) {
        const r = roundResolutions[m];
        if (!r) continue;
        const winnerIsFirst = r.victor === 'first';
        const winnerKey = winnerIsFirst ? r.firstKey : r.secondKey;
        const side = r.craft ? (winnerIsFirst ? r.craft.first : r.craft.second) : undefined;
        const health = r.health;
        const winnerHp = health ? (winnerIsFirst ? health.firstHp : health.secondHp) : 0;
        const winnerMaxHp = health ? (winnerIsFirst ? health.firstMaxHp : health.secondMaxHp) : 1;
        if (winnerKey === 'player') {
          playerAdvanced = true;
          playerHp = winnerHp;
          playerMaxHp = winnerMaxHp;
          continue;
        }
        if (isCraftRound) {
          // A crafted round pays in the pill the competitor made, worth what it came out at.
          enemyApps.push({
            fighterKey: winnerKey,
            choice: chooseEnemyPill(
              1,
              1,
              upcoming.length > 0 ? upcoming : ['crafting'],
              snap.tournamentBuffs[winnerKey],
            ),
            stacks: pillStacksFromQuality(side?.quality ?? 0),
          });
        } else {
          // A fought round pays the field the same as it pays the player, so a mixed card
          // does not leave the whole bracket loaded with crafted pills and nothing else. A
          // fighter who needed the recovery pill spends their choice on it instead.
          enemyApps.push({
            fighterKey: winnerKey,
            choice: chooseEnemyPill(
              winnerHp,
              winnerMaxHp,
              upcoming.length > 0 ? upcoming : ['combat'],
              snap.tournamentBuffs[winnerKey],
            ),
            stacks: combatPillStacks(realm),
          });
        }
      }

      if (enemyApps.length > 0) {
        dispatch(applyTournamentActions(enemyApps));
        // Let the recovered HP bars settle before the survivors move on.
        await wait(720);
        if (token.cancelled) return;
      }

      if (!playerAdvanced) return;

      if (isCraftRound) {
        // The player picked and made their pill at the cauldron; it is theirs already.
        if (playerCraft) {
          dispatch(
            applyTournamentActions([
              {
                fighterKey: 'player',
                choice: { pill: playerCraft.pill },
                stacks: playerCraft.pillStacks,
              },
            ]),
          );
          await wait(420);
        }
        return;
      }

      const offered = availablePills(upcoming.length > 0 ? upcoming : ['combat'], {
        hp: playerHp,
        maxHp: playerMaxHp,
      });
      if (offered.length === 0) return;

      const choice = await new Promise<TournamentActionChoice>((resolve) => {
        // finish resolves the prompt exactly once, whether from the player's pick
        // (resolvePlayerAction) or a Skip (abortWaitRef, defaulting to the first pill on the
        // tray). It clears both hooks and hides the tray together, so the cascade can never be
        // left parked on an unresolved promise with a hidden tray and a dead Skip.
        // Skipping past the tray takes the damage pill when there is fighting left, rather
        // than the recovery pill that happens to lead the tray order and leaves nothing behind.
        const fallback: TournamentActionChoice = {
          pill: offered.includes('damage') ? 'damage' : offered[0],
        };
        const finish = (c: TournamentActionChoice) => {
          actionResolveRef.current = null;
          abortWaitRef.current = null;
          setActionPrompt(null);
          resolve(c);
        };
        actionResolveRef.current = finish;
        abortWaitRef.current = () => finish(fallback);
        setActionPrompt({
          playerPills: snap.tournamentBuffs['player'] ?? {},
          hp: playerHp,
          maxHp: playerMaxHp,
          offered,
          stacks: combatPillStacks(realm),
        });
      });
      if (token.cancelled) return;
      // The store update happened in the resolver's caller; give a recovered bar a beat to rise.
      if (choice.pill === 'recover') {
        await wait(500);
        if (token.cancelled) return;
      }
    };

    const run = async () => {
      // Decide the first match up front; every later one is decided while the previous
      // result animates, so the compute never blocks the cascade.
      let nextResolution = computeResolution(0);
      // The match the crowd last reacted to, seeded so the first one worth it can land.
      let lastCheerMatch = -NOTABLE_CHEER_GAP;

      for (let m = 0; m < count; m++) {
        if (token.cancelled) return;
        const resolution = nextResolution;
        if (!skipRef.current) {
          setActiveMatch(m);
          const f = rl.matches[m].focus;
          // The first match opens instantly (the layout effect already framed it, and the
          // viewport may still be settling so its scale can differ) -- never animate it in
          // from the origin. Later matches pan across normally.
          setCamera({ cx: f.x, cy: f.y, scale: focusScale, ms: m === 0 ? 0 : CAM });
          await wait(CAM * 0.7 + (m === 0 ? 200 : 0));
          if (token.cancelled) return;
          if (!skipRef.current) {
            if (isCraftRound && resolution?.craft) {
              // The pieces are revealed as the cauldron is worked, before the judging lands.
              const craft = resolution.craft;
              setMatchCrafts((prev) => prev.map((v, i) => (i === m ? craft : v)));
            }
            setMatchState(m, 'clash');
            if (isCraftRound) {
              // The pot hits the sand, and the working starts on top of it.
              playSfx('SpawnImpact', undefined, CRAFT_IMPACT_VOLUME);
              playSfx('CraftingBuff', 120, CRAFT_VOLUME);
            } else {
              playSfx('Hit', undefined, BOUT_BLOW_VOLUME);
            }
            await wait(CLASH);
            if (token.cancelled) return;
          }
        }
        applyResolution(resolution);
        setMatchState(m, 'resolved');
        // The result lands: a bout drops its loser, a craft has the judges call it. The stands
        // only answer what is worth answering: the player's own match, and the final. Reacting
        // to every one turned a thirty-two match opening round into one unbroken roar. A
        // skipped burst stays silent throughout: it resolves every remaining match in a single
        // pass, which would fire the whole round at once.
        if (!skipRef.current) {
          if (isCraftRound) {
            playSfx('PerfectCraft', undefined, CRAFT_VOLUME);
            playSfx('MasteryUnveil', 0, CRAFT_VOLUME * 0.7);
          } else {
            playSfx('Death', undefined, BOUT_BLOW_VOLUME);
            playSfx('Fly');
          }
          if (round.matches[m]?.isPlayer || isFinal) {
            lastCheerMatch = m;
            playSfx('Cheer', 180);
          } else if (m - lastCheerMatch >= NOTABLE_CHEER_GAP && notableFinish(resolution)) {
            lastCheerMatch = m;
            playSfx('Cheer', 180, NOTABLE_CHEER_VOLUME);
          }
        }
        // Kick off the next match now, while this result animates.
        nextResolution = m + 1 < count ? computeResolution(m + 1) : null;
        if (!skipRef.current) await wait(RESOLVE);
      }
      if (token.cancelled) return;

      if (isFinal) {
        // The gong closes the tournament over the last result, so the champion is crowned on
        // it. It rings even through a Skip: it sounds once, and it is the whole point of the
        // run, so a player who fast-forwards the last round should still hear the arena call it.
        playSfx('Gong');
        // Champion and runner-up have flown to the standings bar (via the chip logic);
        // no migration and no pill phase. Bring the standings track into view, then
        // finish so the final round dims like the rest.
        await wait(360);
        if (token.cancelled) return;
        if (barLayout) {
          const barX0 = barLayout.x;
          const barX1 = barLayout.x + barLayout.width;
          const barBottom = barLayout.y + barLayout.height;
          const top = barLayout.y - 70; // frame the bar (pieces stand inside it) + its nameplate
          const fit = Math.min(vp.w / (barX1 - barX0 + 220), vp.h / (barBottom - top + 180));
          setCamera({
            cx: (barX0 + barX1) / 2,
            cy: (top + barBottom) / 2,
            scale: Math.max(overviewScale * 0.6, Math.min(focusScale, fit)),
            ms: skipRef.current ? 0 : 820,
          });
          await wait(760);
          if (token.cancelled) return;
        }
        settle();
        return;
      }

      // Between-round pills happen with everyone in their winner slots, before the move.
      await runActionPhase();
      if (token.cancelled) return;

      // Migrate the survivors into the next round with the normal between-column move;
      // the standings bar stays out of frame until the final is decided.
      if (!skipRef.current) {
        const rcX = rl.matches[0].focus.x;
        const ccX = layout.rounds[cc]?.matches[0]?.focus.x ?? rcX;
        setCamera({ cx: (rcX + ccX) / 2, cy: layout.height / 2, scale: overviewScale, ms: 560 });
        await wait(380);
        if (token.cancelled) return;
        setMigrated(true);
        playSfx('Fly');
        await wait(780);
        if (token.cancelled) return;
      } else {
        setMigrated(true);
      }
      settle();
    };
    // Soft-lock repair: burst any unresolved match and snap to a settled state, independent of
    // the async run() above (which may have died). Guarded so it no-ops once the round has
    // settled. Bursting every match makes the store produce the next round; settle() clears
    // the resolving state so the player can act again.
    repairRef.current = () => {
      if (resolvingRoundRef.current === null) return;
      abortWaitRef.current?.();
      actionResolveRef.current?.({ pill: 'recover' });
      for (let m = 0; m < count; m++) {
        if (!resolvedSet.has(m)) applyResolution(computeResolution(m));
      }
      setMatchStates(round.matches.map(() => 'resolved'));
      setMigrated(true);
      settle();
    };

    // Land any unresolved matches if the bracket unmounts mid-cascade.
    dispatchRemainingRef.current = () => {
      for (let m = 0; m < count; m++) {
        if (resolvedSet.has(m)) continue;
        applyResolution(computeResolution(m));
      }
    };

    void run();
  }, [
    awaitingPlayback,
    vp.w,
    vp.h,
    previousRounds.length,
    previousRounds,
    allLiveRounds,
    layout,
    barLayout,
    currentCol,
    focusScale,
    overviewScale,
    dispatch,
    onPlaybackActiveChange,
    playSfx,
    setMatchState,
    setCamera,
  ]);

  useEffect(() => () => onPlaybackActiveChange(false), [onPlaybackActiveChange]);

  // Cancel any running cascade on unmount so its timers never setState afterwards, and
  // unblock a pending pill tray so the async run can bail out.
  useEffect(
    () => () => {
      tokenRef.current.cancelled = true;
      abortWaitRef.current?.();
      actionResolveRef.current?.({ pill: 'recover' });
      if (watchdogRef.current) clearTimeout(watchdogRef.current);
      // Land any unresolved matches so the tournament slice stays consistent.
      dispatchRemainingRef.current?.();
      dispatchRemainingRef.current = null;
    },
    [],
  );

  return {
    resolvingRound,
    matchStates,
    matchCrafts,
    resolvingKind,
    migrated,
    activeMatch,
    finishToSteady,
    actionPrompt,
    resolvePlayerAction,
  };
}
