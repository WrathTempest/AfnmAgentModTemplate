import type { RootState } from '../store';
import { ScreenType } from '../types/GameScreen';

export const determineCurrentScreen = (rootState: RootState): ScreenType => {
  const isEvent = rootState.gameEvent.gameEvent !== undefined;
  const isCombat = rootState.combat.playerState !== undefined;
  const isCrafting =
    rootState.crafting.recipe !== undefined &&
    rootState.crafting.player !== undefined &&
    rootState.crafting.progressState !== undefined;
  const isAuction = rootState.auction.auction !== undefined;
  const isGuild = rootState.guild?.selectedGuild !== undefined;
  const isMysticalRegion =
    rootState.mysticalRegion?.key !== undefined && !rootState.mysticalRegion.exiting;
  const isExpedtion = rootState.expedition?.name !== undefined;
  const isTournament = rootState.tournament?.tournamentId !== undefined;
  const isDualCultivation = rootState.dualCultivation?.progressState !== undefined;
  const isStoneCutting = rootState.stoneCutting?.isCutting;
  const isSoulShardDelve = !!rootState.soulShardDelve?.delveKey;
  const isFormationPuzzle = rootState.formationPuzzle?.active !== undefined;

  const newGame = rootState.newGame;
  const screen = rootState.screen.screen;
  const inHouse = rootState.house.inHouse;

  // The soul world (pillarGrid/lifeScreen) must take priority over state-derived
  // screens like expedition/guild, otherwise the expedition keeps rendering while
  // screen.screen points at the soul world, desyncing the two and stranding the
  // player on a stale screen when the expedition later clears.
  const inSoulWorld = screen === 'pillarGrid' || screen === 'lifeScreen' || screen === 'worldShaping';

  if (!newGame.characterCreated) {
    return 'newgame';
  }

  if (isCombat) {
    return 'combat';
  }

  if (isCrafting) {
    return 'crafting';
  }

  if (isAuction) {
    return 'auction';
  }

  if (isTournament) {
    return 'tournament';
  }

  if (isDualCultivation) {
    return 'dualCultivation';
  }

  if (isStoneCutting) {
    return 'stoneCutting';
  }

  if (isFormationPuzzle) {
    return 'formationPuzzle';
  }

  if (isEvent) {
    if (rootState.battles?.eventStateSnapshot && rootState.battles.raid) return 'battles';
    return 'event';
  }

  if (inSoulWorld) {
    return screen;
  }

  if (isGuild) {
    return 'guild';
  }

  if (isSoulShardDelve) {
    return 'soulShardDelve';
  }

  if (isMysticalRegion) {
    return 'mysticalRegion';
  }

  if (isExpedtion) {
    return 'expedition';
  }

  if (inHouse && screen === 'location') {
    return 'house';
  }

  return screen;
};
