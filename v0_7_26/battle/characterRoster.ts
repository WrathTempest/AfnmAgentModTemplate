import type { BattleRosterUnit } from '../types/battle';
import type { BattlesState } from '../types/battleSimulation';
import type { CharactersState, FallenStarState } from '../types/reduxState';
import type { SectState } from '../types/sect';
import { realms, type Realm } from '../types/realm';
import { characterMap } from '../data/characters/characters';
import { getSectMemberRank, sectCharacterMemberId } from '../data/sect/sectAuthoredMembers';
import { getCharacterLocation } from '../util/getCharacterLocation';
import { getCharacterStats } from '../util/getCharacterStats';
import { evalExp } from '../util/evalExpNoFloor';
import { isCharacterInParty } from '../util/isCharacterInParty';
import { battleSlots } from './content';
import { sectBattleLoadout } from './sectBuilds';

export const battlePartyLocation = (battles: BattlesState, currentLocation: string): string =>
  battles.eventStateSnapshot?.locationOverride ??
  battles.eventStateSnapshot?.gameEvent?.location ??
  currentLocation;

/** Nearby named characters join the player's choices using their own live definition. */
export function getNearbyBattleRoster(
  characters: CharactersState,
  flags: Record<string, number>,
  location: string,
  fallenStar: FallenStarState,
  sect: Pick<SectState, 'authoredMembers' | 'disciples'>,
  battleRealm: Realm,
  playerRealm: Realm = battleRealm,
): BattleRosterUnit[] {
  if (!location) return [];
  return Object.values(characterMap).flatMap((character): BattleRosterUnit[] => {
    const loadout = character.battleLoadout;
    const data = characters.characterData[character.name];
    if (!loadout || !data || data.beaten) return [];
    const definition = character.definitions[data.defIndex];
    if (!definition || definition.kind === 'enemy') return [];
    const following = isCharacterInParty(character.name, characters);
    if (!following && !evalExp(character.condition, flags)) return [];
    if (getCharacterLocation(character, data, flags, following, location, fallenStar) !== location)
      return [];
    const stats = getCharacterStats(character, characters, flags);
    if (!following && realms.indexOf(stats.realm) > realms.indexOf(battleRealm)) return [];
    const rosterRealm =
      following && character.followInteraction?.realmFollowsPlayer ? playerRealm : stats.realm;
    const member = sect.authoredMembers.find(
      (entry) => entry.memberType === 'character' && entry.characterName === character.name,
    );
    if (member?.status === 'dead') return [];
    const rank =
      getSectMemberRank(sect, character.name) ??
      (realms.indexOf(rosterRealm) >= realms.indexOf('coreFormation')
        ? 'coreDisciple'
        : 'outerDisciple');
    const arts = sectBattleLoadout({ arts: loadout }, rank, character.name);
    return [
      {
        id: sectCharacterMemberId(character.name),
        source: 'character',
        sourceId: character.name,
        availability: 'available',
        knownArts: Object.values(arts).map((art) => art.name),
        unlockedSlots: battleSlots.filter((slot) => !!arts[slot]),
        unit: {
          name: character.name,
          displayName: character.displayName,
          realm: rosterRealm,
          primarySchool: arts.martial.school,
          scale: character.imageScale,
          image: {
            idle: stats.image,
            hit: stats.hitImage?.image,
            hitScale: stats.hitImage?.scale,
            offensive: stats.offensiveImage?.image,
            offensiveScale: stats.offensiveImage?.scale,
            aggressive: stats.aggressiveImage?.image,
            aggressiveScale: stats.aggressiveImage?.scale,
            support: stats.supportImage?.image,
            supportScale: stats.supportImage?.scale,
            defensive: stats.defensiveImage?.image,
            defensiveScale: stats.defensiveImage?.scale,
            utility: stats.utilityImage?.image,
            utilityScale: stats.utilityImage?.scale,
          },
          arts,
        },
      },
    ];
  });
}
