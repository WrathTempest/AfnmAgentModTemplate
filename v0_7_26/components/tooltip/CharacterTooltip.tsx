import React from 'react';
import { GameTooltipBox } from './GameTooltipBox';
import { CharacterComponent } from './CharacterComponent';
import type { CharacterTooltipProps } from '../../types/components';

export const CharacterTooltip: React.FC<CharacterTooltipProps> = ({
  character,
  charactersData,
  location,
  nameOverride,
}) => {
  return (
    <GameTooltipBox removeWidthLimit>
      <CharacterComponent
        character={character}
        charactersData={charactersData}
        location={location}
        nameOverride={nameOverride}
      />
    </GameTooltipBox>
  );
};
