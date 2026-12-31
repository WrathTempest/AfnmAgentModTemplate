import { TournamentConfig } from '../../../types/event';
import { ARENA_CROWD_CHATTER } from '../tournamentCrowdChatter';
import { tournamentBloodIII } from '../../monsters/tournament/bloodIII/tournamentBloodIII';
import { tournamentBlossomIII } from '../../monsters/tournament/blossomIII/tournamentBlossomIII';
import { tournamentCelestialIII } from '../../monsters/tournament/celestialIII/celestialIII';
import { tournamentCloudIII } from '../../monsters/tournament/cloudIII/cloudIII';
import { tournamentFistIII } from '../../monsters/tournament/fistIII/fistIII';
import { tournamentWeaponIII } from '../../monsters/tournament/weaponIII/weaponIII';

/**
 * Brackets that exist only behind the debug menu, for exercising the round kinds a card can
 * be contested in without waiting on a festival.
 *
 * Deliberately kept out of `tournamentConfigs`. That list is the game's declared card, and
 * the content tests hold every entry in it to being reachable from an event; these are
 * reachable only from the debug menu. They are still resolvable by id, so a bracket spawned
 * from there runs exactly like any other.
 *
 * The real mixed and crafting tournaments are authored separately. Nothing here is content.
 */

/** The open qi condensation field, which both debug brackets draw from. */
const debugRoster = () => [
  ...tournamentBloodIII,
  ...tournamentBlossomIII,
  ...tournamentCelestialIII,
  ...tournamentCloudIII,
  ...tournamentFistIII,
  ...tournamentWeaponIII,
];

/** Two of six rounds worked at a bench, and the crown still settled with fists. */
export const debugMixedBracket: TournamentConfig = {
  id: 'debug-mixed-bracket',
  title: 'Mixed Bracket (Debug)',
  realm: 'qiCondensation',
  roundKinds: ['combat', 'combat', 'crafting', 'combat', 'crafting', 'combat'],
  crowdChatter: ARENA_CROWD_CHATTER,
  participantBuffs: [],
  roster: debugRoster,
};

/** Every round worked at a bench, so nobody in the field throws a single blow. */
export const debugCraftingBracket: TournamentConfig = {
  id: 'debug-crafting-bracket',
  title: 'Crafting Bracket (Debug)',
  realm: 'qiCondensation',
  roundKinds: 'crafting',
  crowdChatter: ARENA_CROWD_CHATTER,
  participantBuffs: [],
  roster: debugRoster,
};
