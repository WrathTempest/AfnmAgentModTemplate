import { useSelector } from 'react-redux';

import type { RootState } from '../../store';
import type { TournamentConfig } from '../../types/event';
import type { EnemyEntity } from '../../types/entity';
import { tournamentConfig } from '../../data/tournament/configs';
import { tournamentEntrants } from '../../data/tournament/tournamentEntrants';

/**
 * The running tournament's configuration, or undefined when the player is not in
 * one. The slice stores only the id; everything the screens display (title, entry
 * fee, prize ladder, participant buffs, crowd lines, the announcer's intro) is read
 * from the config, so none of it is carried in state or written to the save.
 */
export function useTournamentConfig(): TournamentConfig | undefined {
  const id = useSelector((state: RootState) => state.tournament.tournamentId);
  return id === undefined ? undefined : tournamentConfig(id);
}

/**
 * The tournament's entrants: the fighters its bracket is drawn from. Derived from the
 * stored seed rather than held in state, and memoised on it, so this returns the
 * same array across renders and every reader sees the same fighter objects.
 */
export function useTournamentEntrants(): EnemyEntity[] {
  const tournament = useSelector((state: RootState) => state.tournament);
  return tournamentEntrants(tournament);
}
