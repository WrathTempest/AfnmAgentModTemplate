import {
  CharacterDefinition,
  CharacterRelationship,
  CharacterRelationshipDefinition,
} from '../types/character';

export const getCharacterRelationship = (
  def: CharacterDefinition,
  relDef: CharacterRelationshipDefinition | undefined,
): CharacterRelationship => {
  if (def.kind === 'enemy') {
    return 'Hostile';
  } else if (def.kind === 'neutral') {
    return 'Neutral';
  }

  if (relDef) {
    return relDef.relationshipCategory;
  }

  return 'Friendly';
};
