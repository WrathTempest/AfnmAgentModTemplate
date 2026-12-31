import React, { ReactNode } from 'react';
import { Character, CharacterRelationship } from '../../../types/character';

export interface LocationCharacterListProps {
  location: string;
  characters: { character: Character; relationship: CharacterRelationship }[];
  flags: Record<string, number>;
  canClick: boolean;
  isArc?: boolean;
}

export interface CharacterInteraction {
  name: string;
  icon: React.ElementType;
  onClick: () => void;
  disabled: boolean;
  tooltip: ReactNode;
  notify: boolean;
}
