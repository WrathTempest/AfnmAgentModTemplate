import { Character, CharacterRelationshipDefinition, CharacterState } from '../types/character';
import { CharactersState } from '../types/reduxState';

/**
 * Returns the active relationship array for a character, accounting for
 * relationship path branching. Accepts either the full CharactersState
 * (looks up CharacterState internally) or a single CharacterState directly.
 */
export function getRelationshipArray(
  character: Character,
  stateOrCharactersState: CharactersState | CharacterState,
): CharacterRelationshipDefinition[] {
  const data: CharacterState | undefined =
    'characterData' in stateOrCharactersState
      ? stateOrCharactersState.characterData[character.name]
      : stateOrCharactersState;

  const path = data?.relationshipPath;
  if (path && character.relationshipPaths?.[path]) {
    return character.relationshipPaths[path];
  }
  return character.relationship ?? [];
}

/**
 * Returns the current relationship definition for a character based on their
 * relationship index and path. Works with either CharactersState or a single
 * CharacterState.
 */
export function getCurrentRelDef(
  character: Character,
  stateOrCharactersState: CharactersState | CharacterState,
): CharacterRelationshipDefinition | undefined {
  const data: CharacterState | undefined =
    'characterData' in stateOrCharactersState
      ? stateOrCharactersState.characterData[character.name]
      : stateOrCharactersState;

  if (!data) return undefined;

  const array = getRelationshipArray(character, data);
  return array[data.relationshipIndex ?? 0];
}

/** Returns whether the current relationship tier has a progression event available. */
export function hasRelationshipProgression(
  character: Character,
  data: CharacterState,
  relDef: CharacterRelationshipDefinition,
): boolean {
  const relationshipArray = getRelationshipArray(character, data);
  const hasUnselectedPaths = character.relationshipPaths !== undefined && !data.relationshipPath;

  return (
    !!relDef.progressionEvent?.event.length &&
    (relationshipArray[relationshipArray.length - 1] !== relDef || hasUnselectedPaths)
  );
}
