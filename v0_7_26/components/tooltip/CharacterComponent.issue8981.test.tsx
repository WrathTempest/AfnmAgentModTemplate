// @vitest-environment jsdom
/**
 * Regression test for issue #8981:
 *   "Available interactions UI on hover falsely shows options off cooldown
 *    even if not selectable yet"
 *
 * The character hover tooltip at `CharacterComponent.tsx` listed every
 * `sparInteraction`/`challengeInteraction`/`patrolInteraction` declared on the
 * character, regardless of the `condition` or `locations` gate that the
 * dialog uses in `addSparInteraction`/`addChallengeInteraction`/
 * `addPatrolInteraction`. A character whose spar interaction is gated
 * to a single location (or behind a flag) would still show "Spar -
 * Available" in the tooltip when the player was elsewhere in the world,
 * promising an option they could not actually pick.
 *
 * Lyeeedar's instruction in the issue: "If its not available, the
 * interaction shouldnt appear in the tooltip."
 *
 * The fix routes the tooltip through the same gating helper the dialog
 * uses, with `location` now a required prop (the dialog's gating cannot
 * be evaluated without it). This test renders the real
 * `CharacterComponent` with a synthetic companion whose spar interaction
 * has a condition that is false at the current location, and asserts
 * that "Spar" is NOT rendered in the tooltip. The matching positive case
 * (same definition, condition true AND at the allowed location) confirms
 * Spar IS shown when the dialog would actually offer it.
 */

import { describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import { Provider } from 'react-redux';
import { rootReducer } from '../../store';
import { renderToStaticMarkup } from 'react-dom/server';

import { CharacterComponent } from './CharacterComponent';
import { GameFlagsContext } from '../contexts/gameFlags/createGameFlagsContext';
import {
  Character,
  CharacterState,
  CompanionCharacterDefinition,
  SparCharacterInteraction,
} from '../../types/character';
import { CharactersState } from '../../types/reduxState';

// useGameFlags reads from GameFlagsContext; we let the real hook run and
// supply the flags via the Provider below rather than mocking the hook
// with a hardcoded empty object. A hardcoded mock would blind the gating
// computation to the flags we drive here.

const SPAR_CONDITION_FALSE = 'issue8981_sparGate == 1';
const ALLOWED_LOCATION = 'Some Other Location';
const DISALLOWED_LOCATION = 'Where The Player Is';

const buildSparInteraction = (): SparCharacterInteraction => ({
  condition: SPAR_CONDITION_FALSE,
  introSteps: [],
  victorySteps: [],
  defeatSteps: [],
  cooldown: 3,
  // Restrict to a single location so the location check is also exercised.
  locations: [ALLOWED_LOCATION],
});

const buildDefinition = (): CompanionCharacterDefinition => ({
  kind: 'companion',
  condition: '1',
  realm: 'bodyForging',
  realmProgress: 'Early',
  stats: [{ condition: '1', stats: {} as never }],
  locations: [],
  encounters: [],
  sparInteraction: [buildSparInteraction()],
});

const buildCharacter = (): Character =>
  ({
    name: 'Issue 8981 Companion',
    condition: '1',
    definitions: [buildDefinition()],
    portrait: '',
    image: '',
    gender: 'male',
    relationship: [],
    relationshipPaths: { lovers: [], sworn: [] },
  }) as unknown as Character;

const buildState = (def: CompanionCharacterDefinition): CharacterState => ({
  defIndex: 0,
  locationCycleIndex: 0,
  locationCountdown: 0,
  didEncounter: false,
  beaten: false,
  doneBreakthroughEncounter: false,
  doneBreakthroughInteraction: false,
  encounterCooldowns: {},
  sparCooldown: 0,
  approval: 0,
  relationshipIndex: 0,
  seenRelationshipProgressEvent: false,
  giftedKeys: [],
  challengeCooldown: 0,
  patrolCooldown: 0,
  tradeCooldown: 0,
  followCooldown: 0,
  aidBreakthroughCooldown: 0,
  dualCultivationCooldown: 0,
  customCooldowns: {},
});

const buildCharactersData = (def: CompanionCharacterDefinition): CharactersState => ({
  characterData: { 'Issue 8981 Companion': buildState(def) },
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

const renderTooltip = (flags: Record<string, number>, location: string): string => {
  const character = buildCharacter();
  return renderToStaticMarkup(
    <Provider store={configureStore({ reducer: rootReducer })}>
      <GameFlagsContext.Provider value={{ get: () => ({ flags, flagsJSON: '' }) }}>
        <CharacterComponent
          character={character}
          charactersData={buildCharactersData(character.definitions[0] as CompanionCharacterDefinition)}
          location={location}
        />
      </GameFlagsContext.Provider>
    </Provider>,
  );
};

describe('CharacterComponent hover tooltip, interaction gating (issue #8981)', () => {
  it('does NOT advertise Spar when the interaction condition fails', () => {
    // SPAR_CONDITION_FALSE is `issue8981_sparGate == 1`; with the flag absent
    // it evaluates to false, so the dialog would not add Spar. The tooltip
    // must not show it either.
    const markup = renderTooltip({}, ALLOWED_LOCATION);
    expect(markup).not.toContain('Spar');
  });

  it('does NOT advertise Spar when the location is excluded by the interaction definition', () => {
    // The synthetic spar interaction is restricted to ALLOWED_LOCATION.
    // At any other location the dialog filters Spar out, so the tooltip
    // must match.
    const markup = renderTooltip({ issue8981_sparGate: 1 }, DISALLOWED_LOCATION);
    expect(markup).not.toContain('Spar');
  });

  it('DOES advertise Spar when both the condition and the location match', () => {
    // Positive control: same synthetic definition, but the player is at the
    // allowed location AND the condition is true. The dialog would add
    // Spar, so the tooltip must surface it. Without this case, the negative
    // assertions above could pass simply by suppressing Spar
    // unconditionally.
    const markup = renderTooltip({ issue8981_sparGate: 1 }, ALLOWED_LOCATION);
    expect(markup).toContain('Spar');
  });
});
