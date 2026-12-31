import { playerKnownBattleArts } from '../../../battle/playerProgression';
import type { RootState } from '../../../store';

export const selectInventoryUsageRestricted = (state: RootState) =>
  state.gameEvent.gameEvent !== undefined ||
  state.auction.auction !== undefined ||
  state.mysticalRegion.key !== undefined ||
  state.expedition.name !== undefined ||
  state.tournament.currentRound !== undefined;

export const selectInventoryActionState = (state: RootState) => ({
  player: state.player.player,
  inventory: state.inventory,
  breakthrough: state.breakthrough,
  characters: state.characters,
  knownManuals: state.player.knownManuals,
  battles: state.battles,
  usageRestricted: selectInventoryUsageRestricted(state),
});

export const resolveInventoryActionState = (
  { battles, ...state }: ReturnType<typeof selectInventoryActionState>,
  flags: Record<string, number>,
) => ({ ...state, flags, knownBattleArts: playerKnownBattleArts(battles, flags) });
