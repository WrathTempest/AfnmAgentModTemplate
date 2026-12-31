// @vitest-environment jsdom
import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store';
import { renderToStaticMarkup } from 'react-dom/server';

import { CharacterComponent } from './CharacterComponent';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';
import { Character } from '../../types/character';
import { CharactersState } from '../../types/reduxState';

const NAME_OVERRIDE = 'Liang Yue';

const buildCharacter = (): Character =>
  ({
    name: 'Woman7',
    displayName: 'Young Woman',
    condition: '0',
    definitions: [],
    portrait: '',
    image: '',
    gender: 'female',
    relationship: [],
    relationshipPaths: { lovers: [], sworn: [] },
  }) as unknown as Character;

const buildCharactersData = (): CharactersState => ({
  characterData: {},
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

const renderTooltip = (nameOverride?: string): string => {
  const character = buildCharacter();
  return renderToStaticMarkup(
    <Provider store={configureStore({ reducer: rootReducer })}>
      <GameFlagsContext.Provider value={{ get: () => ({ flags: {}, flagsJSON: '' }) }}>
        <CharacterComponent
          character={character}
          charactersData={buildCharactersData()}
          location="Any Location"
          nameOverride={nameOverride}
        />
      </GameFlagsContext.Provider>
    </Provider>,
  );
};

describe('CharacterComponent portrait hover tooltip, nameOverride (issue #9800)', () => {
  it('shows character.displayName when no nameOverride is provided', () => {
    const markup = renderTooltip(undefined);
    expect(markup).toContain('Young Woman');
  });

  it('uses the nameOverride instead of character.displayName when provided', () => {
    const markup = renderTooltip(NAME_OVERRIDE);
    expect(markup).toContain('Liang Yue');
    expect(markup).not.toContain('Young Woman');
  });
});
