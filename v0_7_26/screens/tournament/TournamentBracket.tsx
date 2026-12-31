import React, { useCallback, useEffect, useMemo } from 'react';
import { Box } from '@mui/material';
import { useSelector, useDispatch } from 'react-redux';
import type { AppDispatch, RootState } from '../../store';
import type { TournamentMatch, TournamentRound } from '../../types/tournament';
import type { TournamentActionChoice, TournamentPillStacks } from '../../types/tournament';
import { getActivePlayerPosePack } from '../../util/getPlayerImages';
import { useGameFlags } from '../../components/hooks/useGameFlags';
import { usePlaySfx } from '../../components/audio/usePlaySfx';
import { applyTournamentActions } from '../../store/slices/tournamentSlice';
import { updatePlayer } from '../../store/slices/playerSlice';
import { getOutOfCombatMaxHp } from '../../util/resetPlayerHp';
import { HEAL_FRACTION, combatPillStacks } from '../../data/tournament/tournamentPills';
import { roundCountOf, roundKindFor } from '../../data/tournament/tournamentRoundKinds';
import { TournamentActionOverlay } from './TournamentActionOverlay';
import { CraftClash } from './CraftClash';
import { computeBracketLayout, computeMatchCounts, type Vec2 } from './bracketLayout';
import type { FighterRef, Side } from './bracketTypes';
import { enemyToFighterRef } from './bracketHelpers';
import { entrant } from '../../data/tournament/tournamentEntrants';
import { useTournamentConfig, useTournamentEntrants } from './useTournament';
import { computeBarLayout, computePlacements } from './bracketPlacements';
import { computeChips } from './bracketChips';
import { BRACKET_CSS } from './bracketCss';
import { useBracketCamera } from './useBracketCamera';
import { useBracketPlayback } from './useBracketPlayback';
import { Pedestal } from './Pedestal';
import { BracketLines } from './BracketLines';
import { RoundPanels } from './RoundPanels';
import { StandingsBar } from './StandingsBar';
import { Chip } from './Chip';
import { TournamentCrowd } from './TournamentCrowd';
import { TournamentAnnouncer } from './TournamentAnnouncer';
import { useTournamentCommentary } from './useTournamentCommentary';
import { t } from '../../util/translation';
import {
  CROWD_CHATTER_SEMI,
  CROWD_CHATTER_FINAL,
  CROWD_CHATTER_CHAMPION,
  CROWD_CHATTER_CRAFT_FIGHTER,
  CROWD_CHATTER_CRAFT_GENERIC,
  CROWD_CHATTER_CRAFT_HYPE,
  withChatterExtras,
} from '../../data/tournament/tournamentCrowdChatter';
import { evalExpWithCatch } from '../../util/evalExpNoFloor';
import type { TournamentIntroEntry } from '../../types/event';

interface TournamentBracketProps {
  /** Notifies the parent while the resolution cascade is playing, so it can gate the Fight button. */
  onPlaybackActiveChange: (active: boolean) => void;
  /** Reports the current Skip action (or null when not skippable) so the parent can show it
   *  in the fight-button slot while the sim runs. */
  onSkipChange: (skip: (() => void) | null) => void;
}

export const TournamentBracket: React.FC<TournamentBracketProps> = ({
  onPlaybackActiveChange,
  onSkipChange,
}) => {
  const player = useSelector((state: RootState) => state.player);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const characters = useSelector((state: RootState) => state.characters);
  const tournament = useSelector((state: RootState) => state.tournament);
  const dispatch = useDispatch<AppDispatch>();
  const playSfx = usePlaySfx();
  const { flags } = useGameFlags();

  const config = useTournamentConfig();
  const entrants = useTournamentEntrants();
  const previousRounds = tournament.previousRounds ?? [];
  const currentRound = tournament.currentRound;
  const awaitingPlayback = tournament.awaitingPlayback ?? false;
  const fighterHealth = tournament.fighterHealth ?? {};
  const tournamentBuffs = tournament.tournamentBuffs ?? {};
  const pendingPlayerResult = tournament.pendingPlayerResult;
  const pendingPlayerCraft = tournament.pendingPlayerCraft;
  const guaranteedWinner = config?.guaranteedWinner;
  const seed = tournament.seed;
  // The realm the card is run at, which sets what a pill taken between rounds is worth.
  const craftRealm = config?.realm ?? player.player.realm;
  // Fixed the moment the field is drawn, so every reader (pill tray, announcer, the round's
  // own expectations) agrees on how much card there is left.
  const totalRounds = roundCountOf(previousRounds, currentRound);

  const pose = useMemo(
    () =>
      getActivePlayerPosePack(
        player.player.sex,
        player.player.imageIndex,
        player.player.customImagePath,
        player.player.customImages,
        flags,
        undefined,
        player.player.imageId,
      ),
    [
      player.player.sex,
      player.player.imageIndex,
      player.player.imageId,
      player.player.customImagePath,
      player.player.customImages,
      flags,
    ],
  );

  const playerRef = useMemo<FighterRef>(
    () => ({
      key: 'player',
      idle: pose.idle,
      hit: pose.hit,
      name: `${player.player.forename} ${player.player.surname}`,
    }),
    [pose, player.player.forename, player.player.surname],
  );

  const sideFighter = useCallback(
    (match: TournamentMatch, side: Side): FighterRef | null => {
      if (side === 'first' && match.isPlayer) return playerRef;
      const fighter = entrant(entrants, side === 'first' ? match.firstKey : match.secondKey);
      return fighter ? enemyToFighterRef(fighter) : null;
    },
    [playerRef, entrants],
  );

  // A fighter's current health as a 0-100 percentage for their node's HP bar. Fighters
  // with no recorded damage yet read as full, so round-one nodes show full bars.
  const hpPctFor = useCallback(
    (fighter: FighterRef | null): number | undefined => {
      if (!fighter) return undefined;
      const h = fighterHealth[fighter.key];
      if (!h || h.maxHp <= 0) return 100;
      return Math.max(0, Math.min(100, (h.hp / h.maxHp) * 100));
    },
    [fighterHealth],
  );

  // An enemy fighter's accumulated pills, for the row of bottles under their node. Only shown
  // for enemies; the player's own pills appear in the fight bar.
  const pillsFor = useCallback(
    (fighter: FighterRef | null): TournamentPillStacks | undefined =>
      fighter && fighter.key !== 'player' ? tournamentBuffs[fighter.key] : undefined,
    [tournamentBuffs],
  );

  const allLiveRounds = useMemo<TournamentRound[]>(() => {
    const rs: TournamentRound[] = [...previousRounds];
    if (currentRound) rs.push(currentRound);
    return rs;
  }, [previousRounds, currentRound]);

  const currentCol = previousRounds.length;

  const firstCount = allLiveRounds[0]?.matches.length ?? currentRound?.matches.length ?? 1;
  const layout = useMemo(() => computeBracketLayout(computeMatchCounts(firstCount)), [firstCount]);

  // Final-standings geometry, computed up front so the playback cascade can frame it.
  const finalRoundIdx = layout.rounds.length - 1;
  const barLayout = useMemo(() => computeBarLayout(layout, finalRoundIdx), [layout, finalRoundIdx]);

  // ---- Camera + playback (transform-camera mechanics, resolution cascade) ----
  const {
    camera,
    setCamera,
    vp,
    containerRef,
    focusScale,
    overviewScale,
    tx,
    ty,
    dragging,
    onPointerDown,
    onPointerMove,
    onPointerUp,
  } = useBracketCamera(layout.width, layout.height);

  const {
    resolvingRound,
    matchStates,
    matchCrafts,
    resolvingKind,
    migrated,
    activeMatch,
    finishToSteady,
    actionPrompt,
    resolvePlayerAction,
  } = useBracketPlayback({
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
    flags,
    entrants,
    fighterHealth,
    tournamentBuffs,
    pendingPlayerResult,
    pendingPlayerCraft,
    config,
    seed,
    totalRounds,
    guaranteedWinner,
  });

  // Surface the Skip action to the parent so it can occupy the fight-button slot while the
  // sim runs. Skip is available during the clash cascade, but not while the player is being
  // prompted for a between-rounds action.
  useEffect(() => {
    onSkipChange(resolvingRound !== null && !actionPrompt ? finishToSteady : null);
  }, [resolvingRound, actionPrompt, finishToSteady, onSkipChange]);

  // Apply the player's between-rounds pick: heal restores health in both the bracket HP
  // bar (tournament slice) and the player slice the next fight starts from; a boost adds
  // a stack. Resolving unblocks the paused cascade.
  const handlePlayerAction = useCallback(
    (choice: TournamentActionChoice) => {
      dispatch(
        applyTournamentActions([
          {
            fighterKey: 'player',
            choice,
            stacks: combatPillStacks(craftRealm),
          },
        ]),
      );
      if (choice.pill === 'recover') {
        const maxHp = getOutOfCombatMaxHp(player.player, characters, breakthrough);
        const healed = Math.min(maxHp, player.player.hp + maxHp * HEAL_FRACTION);
        dispatch(updatePlayer({ ...player.player, hp: healed, injured: false }));
      }
      playSfx('Confirm');
      resolvePlayerAction(choice);
    },
    [dispatch, craftRealm, player.player, characters, breakthrough, playSfx, resolvePlayerAction],
  );

  // ---- Derived render data --------------------------------------------------
  // Between returning from combat and the playback effect kicking in, awaitingPlayback
  // is set but resolvingRound is not yet. Treat that window as "about to resolve the
  // last round" so chips/pedestals render at their start positions instead of the
  // steady (next-round) positions and then sliding in.
  const preRoll = resolvingRound === null && awaitingPlayback && previousRounds.length > 0;
  const effResolving = resolvingRound ?? (preRoll ? previousRounds.length - 1 : null);

  const currentVisible = effResolving === null || migrated;

  const currentHome = useMemo(() => {
    const map = new Map<string, Vec2>();
    const rl = layout.rounds[currentCol];
    if (!currentRound || !rl) return map;
    currentRound.matches.forEach((match, mi) => {
      const f1 = sideFighter(match, 'first');
      if (f1) map.set(f1.key, rl.matches[mi].left);
      const f2 = sideFighter(match, 'second');
      if (f2) map.set(f2.key, rl.matches[mi].right);
    });
    return map;
  }, [currentRound, layout, currentCol, sideFighter]);

  // ---- Endgame: champion + top-8 placements bar ----------------------------
  const placements = useMemo(
    () =>
      computePlacements(
        allLiveRounds,
        finalRoundIdx,
        sideFighter,
        tournament.thirdPlaceRound,
        config?.randomThirdPlace,
      ),
    [
      allLiveRounds,
      finalRoundIdx,
      sideFighter,
      tournament.thirdPlaceRound,
      config?.randomThirdPlace,
    ],
  );

  const placementByKey = useMemo(() => {
    const map = new Map<string, number>();
    placements.forEach((ref, i) => {
      if (ref) map.set(ref.key, i);
    });
    return map;
  }, [placements]);

  // Only the live round is highlighted; once the final resolves it dims like the rest.
  const highlightRound = effResolving;

  // Crowd energy: the stands run hot while a round resolves and roar each time a
  // match lands (resolvedCount climbs as clashes finish, resets between rounds;
  // the crowd only reacts to increases). This ties the rendered crowd to the sim.
  const resolvedCount = useMemo(
    () => matchStates.filter((s) => s === 'resolved').length,
    [matchStates],
  );
  const crowdIntensity = resolvingRound !== null ? 0.55 : 0.18;

  // Announcer commentary: accurate play-by-play per match plus an end-of-round wrap-up,
  // driven off the real victors + residual HP as they land in the round data.
  // The announcer's opening credential for the player, from their real festival record. Only
  // at the very start (before any round is fought), so it greets them once as they step up.
  const playerIntro = useMemo(() => {
    if (previousRounds.length !== 0) return [];
    const intro = config?.announcerIntro;
    if (!intro) return [];
    const name = t(playerRef.name);
    const fill = (entry: TournamentIntroEntry): string => {
      const line = entry.lines[Math.floor(Math.random() * entry.lines.length)] ?? '';
      return t(line, {
        ...intro.openingVariables,
        player: name,
        n: entry.countFlag ? (flags[entry.countFlag] ?? 0) : 0,
      });
    };
    const lines: string[] = [];
    // The strongest matching credential, then a flavour line about the player's realm.
    const cred = intro.credentials.find((e) => evalExpWithCatch(e.condition, flags, 0));
    if (cred) lines.push(fill(cred));
    const flav = intro.flavour?.find((e) => evalExpWithCatch(e.condition, flags, 0));
    if (flav) lines.push(fill(flav));
    return lines;
  }, [previousRounds.length, config, flags, playerRef.name]);

  const playerUpsetLines = useMemo(() => {
    const entry = config?.announcerIntro?.upset?.find((candidate) =>
      evalExpWithCatch(candidate.condition, flags, 0),
    );
    return entry?.lines ?? [];
  }, [config, flags]);

  const commentaryLine = useTournamentCommentary({
    resolvingRound,
    allLiveRounds,
    fighterHealth,
    guaranteedWinner,
    sideFighter,
    playerName: playerRef.name,
    playerIntro,
    playerUpsetLines,
    config,
    seed,
    currentRoundIndex: currentCol,
    totalRounds,
  });

  // Live fighter display names, so the crowd's idle chatter can name real competitors.
  const fighterNames = useMemo(() => {
    const set = new Set<string>();
    allLiveRounds.forEach((r) =>
      r.matches.forEach((m) => {
        const a = sideFighter(m, 'first');
        if (a) set.add(t(a.name));
        const b = sideFighter(m, 'second');
        if (b) set.add(t(b.name));
      }),
    );
    return [...set];
  }, [allLiveRounds, sideFighter]);

  // How the round the stands are watching is being contested, so the crowd talks about
  // cauldrons when there are cauldrons on the sand and fists when there are not.
  const liveKind = roundKindFor(config, resolvingRound ?? currentCol);

  // Stage-aware idle chatter for the crowd: celebrate the champion at the standings, hype the
  // final and semifinal (naming the fighters actually left), and defer to the general
  // fighter/gossip pools for the earlier rounds by returning null. A crafting round names its
  // competitors from the bench pool instead, at every stage.
  const tournamentChatter = useCallback((): string | null => {
    const fromPool = (pool: string[]) => pool[Math.floor(Math.random() * pool.length)] ?? '';
    const extra = config?.crowdChatter;
    const champion = placements[7];
    if (champion) {
      return t(
        fromPool(withChatterExtras(CROWD_CHATTER_CHAMPION, extra?.champion, extra?.replaceShared)),
        { champion: t(champion.name) },
      );
    }
    const size = currentRound?.matches.length ?? 0;
    const live = (currentRound?.matches ?? []).flatMap((m) =>
      [sideFighter(m, 'first'), sideFighter(m, 'second')]
        .filter((f): f is FighterRef => !!f)
        .map((f) => t(f.name)),
    );
    const names = live.length ? live : fighterNames;
    const withFighter = (line: string) =>
      t(line, {
        fighter: names.length ? names[Math.floor(Math.random() * names.length)] : t('that one'),
      });

    if (liveKind === 'crafting') {
      // Same split the general pools use: most of the stands are gossiping about the bench
      // itself, some are shouting about a competitor they came to see.
      return names.length > 0 && Math.random() < 0.55
        ? withFighter(
            fromPool(
              withChatterExtras(
                CROWD_CHATTER_CRAFT_FIGHTER,
                extra?.craftFighter,
                extra?.replaceShared,
              ),
            ),
          )
        : t(
            fromPool(
              withChatterExtras(
                CROWD_CHATTER_CRAFT_GENERIC,
                extra?.craftGeneric,
                extra?.replaceShared,
              ),
            ),
          );
    }

    if (size !== 1 && size !== 2) return null; // earlier rounds use the general pools
    return withFighter(
      fromPool(
        size === 1
          ? withChatterExtras(CROWD_CHATTER_FINAL, extra?.final, extra?.replaceShared)
          : withChatterExtras(CROWD_CHATTER_SEMI, extra?.semi, extra?.replaceShared),
      ),
    );
  }, [placements, currentRound, sideFighter, fighterNames, config, liveKind]);

  const chips = useMemo(
    () =>
      computeChips({
        effResolving,
        matchStates,
        migrated,
        currentRound,
        allLiveRounds,
        layout,
        currentCol,
        currentHome,
        sideFighter,
        placements,
        placementByKey,
        barLayout,
      }),
    [
      effResolving,
      matchStates,
      migrated,
      currentRound,
      allLiveRounds,
      layout,
      currentCol,
      currentHome,
      sideFighter,
      placements,
      placementByKey,
      barLayout,
    ],
  );

  const matchRevealed = useCallback(
    (r: number, mi: number, match: TournamentMatch): boolean => {
      if (r === effResolving) return (matchStates[mi] ?? 'unresolved') === 'resolved';
      return match.victor != null;
    },
    [effResolving, matchStates],
  );

  return (
    <Box
      ref={containerRef}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      sx={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        userSelect: 'none',
        touchAction: 'none',
      }}
      style={{
        cursor: dragging ? 'grabbing' : 'grab',
      }}
    >
      <style>{BRACKET_CSS}</style>

      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: layout.width,
          height: layout.height,
          transform: `translate(${tx}px, ${ty}px) scale(${camera.scale})`,
          transformOrigin: '0 0',
          transition: `transform ${camera.ms}ms cubic-bezier(.5,0,.2,1)`,
        }}
      >
        {/* Golden round panels (bounds + contained atmosphere) behind everything */}
        <RoundPanels
          layout={layout}
          currentCol={currentCol}
          resolvingRound={highlightRound}
          config={config}
          seed={seed}
        />

        {/* Top-8 standings shelf, below the quarter/semi/final columns */}
        {barLayout && (
          <StandingsBar
            barLayout={barLayout}
            placements={placements}
            finalRoundIdx={finalRoundIdx}
            effResolving={effResolving}
          />
        )}

        {/* Connection lines behind everything */}
        <svg
          width={layout.width}
          height={layout.height}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            overflow: 'visible',
            pointerEvents: 'none',
          }}
        >
          {layout.rounds.flatMap((rl) =>
            rl.matches.map((lay) => {
              const live = allLiveRounds[rl.roundIndex];
              const match = live?.matches[lay.matchIndex];
              const bright = match ? matchRevealed(rl.roundIndex, lay.matchIndex, match) : false;
              return (
                <BracketLines
                  key={`ln-${rl.roundIndex}-${lay.matchIndex}`}
                  lay={lay}
                  bright={bright}
                />
              );
            }),
          )}
        </svg>

        {/* Pedestals (persistent portrait record) */}
        {layout.rounds.flatMap((rl) =>
          rl.matches.flatMap((lay) => {
            const live = allLiveRounds[rl.roundIndex];
            const match = live?.matches[lay.matchIndex];
            const gated = rl.roundIndex === currentCol && !currentVisible;
            const usable = match && !gated ? match : undefined;
            const revealed = usable ? matchRevealed(rl.roundIndex, lay.matchIndex, usable) : false;

            const first = usable ? sideFighter(usable, 'first') : null;
            const second = usable ? sideFighter(usable, 'second') : null;
            const winner =
              usable && revealed && usable.victor ? sideFighter(usable, usable.victor) : null;

            const isActive = rl.roundIndex === resolvingRound && lay.matchIndex === activeMatch;
            const craftRound = roundKindFor(config, rl.roundIndex) === 'crafting';

            return [
              <Pedestal
                key={`p-${rl.roundIndex}-${lay.matchIndex}-l`}
                pos={lay.left}
                fighter={first}
                crossed={revealed && usable?.victor === 'second'}
                active={isActive}
                hpPct={hpPctFor(first)}
                pills={pillsFor(first)}
                craft={usable?.craft?.first}
                craftRound={craftRound}
              />,
              <Pedestal
                key={`p-${rl.roundIndex}-${lay.matchIndex}-r`}
                pos={lay.right}
                fighter={second}
                crossed={revealed && usable?.victor === 'first'}
                active={isActive}
                hpPct={hpPctFor(second)}
                pills={pillsFor(second)}
                craft={usable?.craft?.second}
                craftRound={craftRound}
              />,
              <Pedestal
                key={`p-${rl.roundIndex}-${lay.matchIndex}-w`}
                pos={lay.winner}
                fighter={winner}
                crossed={false}
                active={false}
                winnerSlot
              />,
            ];
          }),
        )}

        {/* What lands between the two competitors as their match is decided: a strike for a
            bout, a worked cauldron for a craft. */}
        {resolvingRound !== null &&
          allLiveRounds[resolvingRound]?.matches.map((match, mi) => {
            const state = matchStates[mi] ?? 'unresolved';
            if (state === 'unresolved') return null;
            const lay = layout.rounds[resolvingRound].matches[mi];
            const fx = lay.left.x;
            const fy = (lay.left.y + lay.right.y) / 2;

            if (resolvingKind === 'crafting') {
              const craft = matchCrafts[mi];
              if (!craft) return null;
              return (
                <CraftClash
                  key={`cf-${resolvingRound}-${mi}`}
                  pos={{ x: fx, y: fy }}
                  craft={craft}
                  victor={state === 'resolved' ? match.victor : undefined}
                />
              );
            }

            return (
              <div
                key={`fl-${resolvingRound}-${mi}`}
                className="bkt-flash"
                style={{
                  position: 'absolute',
                  left: fx,
                  top: fy,
                }}
              />
            );
          })}

        {/* Standing chips */}
        {chips.map((c) => (
          <Chip key={c.key} chip={c} />
        ))}
      </div>

      {/* Screen-space crowd frame: sits OUTSIDE the camera transform above, so it
          stays put while the camera pans the bracket floor (the "arena" idea). */}
      <TournamentCrowd
        intensity={crowdIntensity}
        roarKey={resolvedCount}
        announcerKey={commentaryLine?.id ?? 0}
        fighterNames={fighterNames}
        getIdleChatter={tournamentChatter}
        hypeLines={liveKind === 'crafting' ? CROWD_CHATTER_CRAFT_HYPE : undefined}
      />

      {/* Announcer cut-in commenting on each fight and each round, accurate to state. */}
      <TournamentAnnouncer line={commentaryLine} characterName={config?.announcerCharacter} />

      {actionPrompt && (
        <TournamentActionOverlay prompt={actionPrompt} onPick={handlePlayerAction} />
      )}
    </Box>
  );
};
