import { Character } from '../types/character';
import { EnemyEntity } from '../types/entity';
import { CharactersState } from '../types/reduxState';
import { evalExp } from './evalExpNoFloor';
import { getCharacterCombatVisuals } from './getCharacterVisuals';

export const getCharacterStats = (
  character: Character,
  characterData: CharactersState,
  flags: Record<string, number>,
): EnemyEntity => {
  const characterToTalkData = characterData.characterData[character.name];
  const def = character.definitions[characterToTalkData?.defIndex ?? 0];

  // Companion characters who do not fight (for example Fei Na Li) declare an
  // empty `stats` array so they have no EnemyEntity combat data. `findLast`
  // returns undefined in that case. Fall back to a minimal EnemyEntity
  // skeleton (no difficulty/stances/drops/etc.) so callers that only need
  // realm/realmProgress or visuals (like `getCompanionRaidBuff`) still
  // receive a usable result instead of throwing on `chosen.stats`.
  const chosen = def.stats.findLast((e) => evalExp(e.condition, flags));
  const visuals = getCharacterCombatVisuals(character, flags);
  return {
    ...(chosen?.stats ?? {
      difficulty: 'medium',
      battleLength: 'medium',
      stances: [],
      stanceRotation: [],
      rotationOverrides: [],
      drops: [],
      isCharacter: true,
    }),
    realm: def.realm,
    realmProgress: def.realmProgress,
    isCharacter: true,
    name: character.name,
    displayName: character.displayName ?? character.name,
    image: visuals.image,
    imageScale: character.imageScale ?? 1,
    supportImage: visuals.supportImage,
    defensiveImage: visuals.defensiveImage,
    utilityImage: visuals.utilityImage,
    aggressiveImage: visuals.aggressiveImage,
    offensiveImage: visuals.offensiveImage,
    hitImage: visuals.hitImage,
  };
};
