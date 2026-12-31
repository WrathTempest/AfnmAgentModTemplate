import type { BattleRosterUnit } from '../types/battle';
import type { CharactersState } from '../types/reduxState';
import type { SectState } from '../types/sect';
import { characterMap } from '../data/characters/characters';
import { sectDiscipleVisuals } from '../data/sect/sectDiscipleVisuals';
import { getCharacterStats } from '../util/getCharacterStats';
import { getSectBattleBuild, sectBattleLoadout, sectBattleSlots } from './sectBuilds';

/** Live sect identities own deployment. Name and school alone determine generated builds. */
export function getSectBattleRoster(
  sect: Pick<SectState, 'disciples' | 'authoredMembers'>,
  characters: CharactersState,
  flags: Record<string, number>,
): BattleRosterUnit[] {
  const generated = sect.disciples.map((disciple): BattleRosterUnit => {
    const name = `${disciple.surname} ${disciple.forename}`;
    const build = getSectBattleBuild(disciple.school, name);
    const visuals = sectDiscipleVisuals[disciple.visualId];
    const arts = sectBattleLoadout(build, disciple.rank, disciple.id);
    return {
      id: disciple.id,
      source: 'sectMember',
      sourceId: disciple.id,
      unit: {
        name,
        realm: disciple.realm,
        primarySchool: disciple.school,
        image: { idle: visuals.image, hit: visuals.hitImage, aggressive: visuals.aggressiveImage },
        arts,
      },
      knownArts: Object.values(arts).map((art) => art.name),
      unlockedSlots: sectBattleSlots(disciple.rank, disciple.id),
      availability: 'available',
    };
  });
  const named = sect.authoredMembers.flatMap((member): BattleRosterUnit[] => {
    if (member.memberType !== 'character' || member.status !== 'active' || !member.rank) return [];
    const character = characterMap[member.characterName];
    const loadout = character?.battleLoadout;
    if (
      !character ||
      !loadout ||
      !character.definitions[characters.characterData[character.name]?.defIndex ?? 0]
    )
      return [];
    const stats = getCharacterStats(character, characters, flags);
    const arts = sectBattleLoadout({ arts: loadout }, member.rank, character.name);
    return [
      {
        id: member.id,
        source: 'sectMember',
        sourceId: character.name,
        unit: {
          name: character.name,
          displayName: character.displayName,
          realm: stats.realm,
          primarySchool: loadout.martial.school,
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
        knownArts: Object.values(arts).map((art) => art.name),
        unlockedSlots: sectBattleSlots(member.rank, character.name),
        availability: 'available',
      },
    ];
  });
  return [...named, ...generated];
}
