import { promotionCraftBonus } from '../data/tournament/promotionPerformance';
import { Box } from '@mui/material';
import React, { useCallback, useMemo, useState } from 'react';
import PlayerComponent from '../components/game/PlayerComponent';
import { GameDialog } from '../components/game/GameDialog';
import { useSelector, useDispatch } from 'react-redux';
import BackgroundImage from '../components/mui/BackgroundImage';
import { locationMap } from '../data/locations/locations';
import type { AppDispatch, RootState } from '../store';
import { GameButton } from '../components/mui/GameButton';
import {
  cleanupTournament,
  markPrizesShown,
  watchNextRound,
  randomizePendingThirdPlace,
} from '../store/slices/tournamentSlice';
import { initCombat } from '../store/slices/combatSlice';
import { createEnemyCombatEntity } from '../util/createEnemyCombatEntity';
import { createPlayerCombatEntity } from '../util/createPlayerCombatEntity';
import { completeTournament } from '../store/slices/event/eventSlice';
import { usePlaySfx } from '../components/audio/usePlaySfx';
import { useGameFlags } from '../components/hooks/useGameFlags';
import { t } from '../util/translation';
import { useDiscordPresence } from '../components/hooks/useDiscordPresence';
import { entrant } from '../data/tournament/tournamentEntrants';
import { useTournamentConfig, useTournamentEntrants } from './tournament/useTournament';
import { TournamentBracket } from './tournament/TournamentBracket';
import { TournamentFightBar } from './tournament/TournamentFightBar';
import { TournamentBoostRow } from './tournament/TournamentBoostRow';
import { TournamentRank } from './tournament/TournamentRank';
import { TournamentCurrentRewards } from './tournament/TournamentCurrentRewards';
import { TournamentRewardsDialog } from './tournament/TournamentRewardsDialog';
import { getRankBand, getTournamentFinalStandings } from '../data/tournament/tournamentStanding';
import { getSectPromotionRuleByTournamentId } from '../data/sect/sectPromotionSchedule';
import {
  availablePills,
  buildTournamentCraftPillBuffs,
  buildTournamentPillBuffs,
  craftPillStackTotal,
} from '../data/tournament/tournamentPills';
import {
  futureRoundKinds,
  roundCountOf,
  roundKindFor,
} from '../data/tournament/tournamentRoundKinds';
import {
  maxCraftQuality,
  rollCrafterSide,
  starsToBeat,
} from '../data/tournament/tournamentCraftRound';
import {
  buildTournamentCraftRecipe,
  playerBenchComplexity,
} from '../data/tournament/tournamentCraftRecipe';
import { beginCraftChallenge, markCraftRoundResolved } from '../store/slices/tournamentSlice';
import { initCrafting } from '../store/slices/crafting/craftingSlice';
import { createPlayerCraftingEntity } from '../util/createPlayerCraftingEntity';
import { TournamentCraftChallengeDialog } from './tournament/TournamentCraftChallengeDialog';
import type { RecipeHarmonyType } from '../types/crafting';
import type { TournamentPillId } from '../types/tournament';
import { safeUrlEncode } from '../util/safeUrlEncode';

export const TournamentScreen: React.FC = () => {
  const playSfx = usePlaySfx();

  const locationData = useSelector((state: RootState) => state.location);
  const breakthrough = useSelector((state: RootState) => state.breakthrough);
  const player = useSelector((state: RootState) => state.player);
  const characters = useSelector((state: RootState) => state.characters);
  const gameEvent = useSelector((state: RootState) => state.gameEvent);
  const tournament = useSelector((state: RootState) => state.tournament);
  const dispatch = useDispatch<AppDispatch>();
  const { flags } = useGameFlags();

  React.useEffect(() => {
    const thirdPlaceMatch = tournament.thirdPlaceRound?.matches[0];
    if (thirdPlaceMatch && !thirdPlaceMatch.victor) {
      dispatch(randomizePendingThirdPlace());
    }
  }, [dispatch, tournament.thirdPlaceRound]);

  const [playbackActive, setPlaybackActive] = useState(false);
  const [leavingTournament, setLeavingTournament] = useState(false);
  // The prizes-at-stake dialog, shown once as the player enters and never again for this
  // run. The seen flag lives on the tournament slice because this screen unmounts for every
  // bout and remounts after it, which would reopen a screen-state dialog after each fight.
  const config = useTournamentConfig();
  const entrants = useTournamentEntrants();
  const showRewards = !tournament.prizesShown;
  // The Skip action, surfaced by the bracket while the sim runs so it can take the fight
  // button's place. Stored via a functional update so React doesn't invoke it as a setter.
  const [skip, setSkip] = useState<(() => void) | null>(null);
  const handleSkipChange = useCallback((fn: (() => void) | null) => setSkip(() => fn), []);

  useDiscordPresence(t('Attending a tournament'));

  const tournamentExitedRef = React.useRef(false);

  const location = locationMap[locationData.current];

  const currentRound = tournament.currentRound;
  const roundResolutionPending =
    tournament.previousRounds?.at(-1)?.matches.some((match) => !match.victor) ?? false;

  const promotionRule = getSectPromotionRuleByTournamentId(tournament.tournamentId ?? '');
  const finalStandings = getTournamentFinalStandings(
    tournament.previousRounds,
    tournament.thirdPlaceRound,
  );
  const leaveTournament = useCallback(() => {
    if (tournamentExitedRef.current) return;

    const band = getRankBand(tournament.previousRounds, tournament.currentRound);
    const exactPlacement = finalStandings.indexOf('player') + 1;
    const placement = promotionRule ? exactPlacement : (band?.start ?? 1);
    if (promotionRule && (placement <= 0 || tournament.currentRound)) return;

    tournamentExitedRef.current = true;
    dispatch(
      completeTournament(placement === 1 ? 'victory' : placement === 2 ? 'second' : 'defeat', {
        placement,
      }),
    );
    dispatch(cleanupTournament());
    playSfx('Select');
  }, [
    dispatch,
    finalStandings,
    playSfx,
    promotionRule,
    tournament.currentRound,
    tournament.previousRounds,
  ]);

  // Promotion awards need the NPC standings. Resolve them silently on departure,
  // then complete the same Leave action without asking the player to click again.
  React.useEffect(() => {
    if (!leavingTournament) return;
    if (playbackActive && skip) {
      skip();
    } else if (!playbackActive && currentRound && !currentRound.matches[0].isPlayer) {
      dispatch(watchNextRound());
    } else if (
      !playbackActive &&
      !currentRound &&
      !tournament.awaitingPlayback &&
      !roundResolutionPending
    ) {
      leaveTournament();
    }
  }, [
    leavingTournament,
    skip,
    playbackActive,
    currentRound,
    tournament.awaitingPlayback,
    roundResolutionPending,
    dispatch,
    leaveTournament,
  ]);

  const prevRounds = tournament.previousRounds ?? [];
  const allRounds = currentRound ? [...prevRounds, currentRound] : prevRounds;

  // Which round the player is standing in, and how it is contested. Everything the
  // crafting path needs (the board, the pills on offer, what the opponent scored) is
  // derived from these plus the draw seed, so none of it is stored.
  const roundIndex = prevRounds.length;
  const totalRounds = roundCountOf(prevRounds, currentRound);
  const roundKind = roundKindFor(config, roundIndex);
  const realm = config?.realm ?? player.player.realm;
  // The ceiling every craft in this contest is measured against, set by the card alone.
  const craftCeiling = maxCraftQuality(realm);
  const seed = tournament.seed ?? 0;
  const [craftChallengeOpen, setCraftChallengeOpen] = useState(false);

  const playerMatch = currentRound?.matches[0];
  const craftOpponent = playerMatch?.isPlayer
    ? entrant(entrants, playerMatch.secondKey)
    : undefined;

  // The opponent works their pot first, so their score is on the board before the player
  // chooses anything. Rolled from the seed, so it is the same number the cascade later
  // scores the match with.
  const opponentSide = useMemo(
    () =>
      craftOpponent && roundKind === 'crafting'
        ? rollCrafterSide(
            seed,
            roundIndex,
            craftOpponent.name,
            config?.rosterOnly ? maxCraftQuality(realm, craftOpponent.realm) : craftCeiling,
            totalRounds,
            craftPillStackTotal(tournament.tournamentBuffs?.[craftOpponent.name]),
            realm,
            promotionRule ? promotionCraftBonus(craftOpponent, realm) : 0,
          )
        : undefined,
    [
      craftOpponent,
      promotionRule,
      roundKind,
      seed,
      roundIndex,
      craftCeiling,
      config?.rosterOnly,
      realm,
      totalRounds,
      tournament.tournamentBuffs,
    ],
  );

  const beginTournamentCraft = (harmony: RecipeHarmonyType, pill: TournamentPillId) => {
    if (!craftOpponent || !opponentSide) return;

    dispatch(
      beginCraftChallenge({
        roundIndex,
        harmony,
        pill,
        opponentKey: craftOpponent.name,
        opponent: opponentSide,
      }),
    );

    const craftingEntity = createPlayerCraftingEntity(
      player.player,
      breakthrough,
      characters,
      // Crafting tournaments are solo only. The player stands at their own
      // bench against a single opponent, so the companions who follow the
      // player everywhere else cannot join the craft (issue #8524).
      { noCompanionBuff: true },
      flags,
    );
    // Crafting pills the player has already made in this card carry into the bench.
    craftingEntity.buffs.push(
      ...buildTournamentCraftPillBuffs(tournament.tournamentBuffs?.['player']),
    );

    dispatch(
      initCrafting({
        player: craftingEntity,
        recipe: buildTournamentCraftRecipe(
          pill,
          harmony,
          realm,
          playerBenchComplexity(seed, roundIndex, flags)[harmony],
          starsToBeat(opponentSide),
        ),
        gameFlags: flags,
        recipeStatsOverride: { harmonyType: harmony },
      }),
    );

    setCraftChallengeOpen(false);
    playSfx('Gong');
  };

  /** Gives the round up without working a pot: no piece, no score, no pill. */
  const concedeTournamentCraft = () => {
    if (!craftOpponent || !opponentSide) return;
    dispatch(
      markCraftRoundResolved({
        playerWon: false,
        player: { harmony: opponentSide.harmony, quality: 0 },
        opponent: opponentSide,
        pill: 'recover',
        pillStacks: 0,
      }),
    );
    setCraftChallengeOpen(false);
    playSfx('Select');
  };

  const renderButton = () => {
    const lastRound = allRounds[allRounds.length - 1];
    if (!lastRound) return null;

    if (currentRound && lastRound.matches[0].isPlayer && roundKind === 'crafting') {
      return (
        <GameButton
          autoFocus
          keybinding="Enter"
          fancyBorder
          sx={{ px: 4, fontSize: '200%', fontFamily: 'fancyFont' }}
          onClick={() => {
            playSfx('Select');
            setCraftChallengeOpen(true);
          }}
        >
          <Box>{t('Craft')}</Box>
        </GameButton>
      );
    }

    if (currentRound && lastRound.matches[0].isPlayer) {
      return (
        <GameButton
          autoFocus
          keybinding="Enter"
          fancyBorder
          sx={{
            px: 4,
            fontSize: '200%',
            fontFamily: 'fancyFont',
          }}
          onClick={() => {
            const match = currentRound.matches[0];
            const opponent = entrant(entrants, match.secondKey);
            if (!opponent) return;

            const combatPlayer = createPlayerCombatEntity(player.player, breakthrough);
            combatPlayer.buffs.push(...gameEvent!.eventBuffs);
            combatPlayer.buffs.push(...(config?.participantBuffs ?? []));
            // The player's accumulated between-round boosts.
            combatPlayer.buffs.push(
              ...buildTournamentPillBuffs(tournament.tournamentBuffs?.['player']),
            );

            const enemy = { ...opponent };
            enemy.spawnCondition = {
              ...(enemy.spawnCondition ?? { hpMult: 1, buffs: [] }),
              buffs: [
                ...(enemy.spawnCondition?.buffs ?? []),
                ...(config?.participantBuffs ?? []),
                // The opponent's own accumulated between-round boosts.
                ...buildTournamentPillBuffs(tournament.tournamentBuffs?.[opponent.name]),
              ],
            };

            // Carry the opponent's health forward from their earlier simulated matches,
            // so a fighter the player faces in a later round arrives already wounded.
            const enemyState = createEnemyCombatEntity(enemy, flags);
            const carried = tournament.fighterHealth?.[opponent.name];
            if (carried && carried.hp < enemyState.stats.maxhp) {
              enemyState.stats.hp = Math.max(1, Math.min(carried.hp, enemyState.stats.maxhp));
            }

            dispatch(
              initCombat({
                player: player.player,
                playerState: combatPlayer,
                breakthrough,
                enemies: [enemy],
                enemyState,
                background: location.image,
                screenEffect: location.screenEffect,
              }),
              flags,
            );

            // The gong opens the bout, the same way it closes the tournament.
            playSfx('Gong');
          }}
        >
          <Box>{t('Fight')}</Box>
        </GameButton>
      );
    } else {
      return (
        <GameButton
          autoFocus
          keybinding="Enter"
          fancyBorder
          sx={{
            px: 4,
            fontSize: '200%',
            fontFamily: 'fancyFont',
          }}
          disabled={leavingTournament}
          onClick={() => {
            if (promotionRule && currentRound) {
              setLeavingTournament(true);
            } else {
              leaveTournament();
            }
          }}
        >
          <Box>{t('Leave')}</Box>
        </GameButton>
      );
    }
  };

  return (
    <Box
      sx={{
        position: 'relative',
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <BackgroundImage image={location.image} screenEffect={location.screenEffect} />
      <GameDialog id="tournament" title={config?.title ?? 'Tournament'} removePad>
        <Box
          sx={{
            flexGrow: 1,
            display: 'flex',
            flexDirection: 'column',
            position: 'relative',
          }}
        >
          {/* Darkened location image filling the whole dialog */}
          <Box
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 0,
              backgroundImage: `linear-gradient(rgba(10,8,5,0.76), rgba(6,4,2,0.86)), url(${safeUrlEncode(location.image)})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
            }}
          />
          <Box
            sx={{
              flexGrow: 1,
              position: 'relative',
              zIndex: 1,
              visibility: leavingTournament ? 'hidden' : 'visible',
            }}
          >
            <TournamentBracket
              onPlaybackActiveChange={setPlaybackActive}
              onSkipChange={handleSkipChange}
            />
          </Box>
          <TournamentFightBar
            left={<TournamentBoostRow />}
            right={
              <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 3 }}>
                <TournamentCurrentRewards />
                <TournamentRank />
              </Box>
            }
          >
            {leavingTournament ? null : skip ? (
              <GameButton
                autoFocus
                keybinding="Enter"
                fancyBorder
                sx={{ px: 4, fontSize: '200%', fontFamily: 'fancyFont' }}
                onClick={() => {
                  playSfx('Confirm');
                  skip();
                }}
              >
                <Box>{t('Skip')}</Box>
              </GameButton>
            ) : !playbackActive ? (
              renderButton()
            ) : null}
          </TournamentFightBar>
          {showRewards && (config?.rewards?.length ?? 0) > 0 && (
            <TournamentRewardsDialog onClose={() => dispatch(markPrizesShown())} />
          )}
          {craftChallengeOpen && opponentSide && craftOpponent && (
            <TournamentCraftChallengeDialog
              complexity={playerBenchComplexity(seed, roundIndex, flags)}
              opponent={opponentSide}
              opponentName={t(craftOpponent.displayName ?? craftOpponent.name)}
              // What comes off this fire is carried into the rounds after this one, so the
              // final round has nothing to offer and its tray comes back empty.
              offered={availablePills(futureRoundKinds(config, roundIndex + 1, totalRounds))}
              held={tournament.tournamentBuffs?.['player'] ?? {}}
              onBegin={beginTournamentCraft}
              onConcede={concedeTournamentCraft}
              onCancel={() => setCraftChallengeOpen(false)}
            />
          )}
        </Box>
      </GameDialog>
      <Box
        sx={{
          position: 'absolute',
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          pointerEvents: 'none',
        }}
      >
        <Box
          sx={{
            flexGrow: 1,
          }}
        />
        <Box
          sx={{
            display: 'flex',
          }}
        >
          <PlayerComponent />
        </Box>
      </Box>
    </Box>
  );
};
