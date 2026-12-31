/**
 * Regression test for issue #8616: the "Hearts United" progression event for
 * Zi Liang's Partner tier was activatable anywhere on the map. It must be
 * gated to Liang Tiao Village, mirroring how Pi Lip's location-restricted
 * progression events (e.g. DaoPartner, TrueSibling) use `locationOverride`.
 *
 * The test drives the real `addRelationshipProgressionInteraction` function
 * against the real production `Partner` definition (imported from the
 * relationship file) and asserts that the button is disabled outside Liang
 * Tiao Village and enabled inside it.
 */

import { describe, expect, it } from 'vitest';
import type {
  Character,
  CharacterRelationshipDefinition,
  CharacterState,
} from '../../../types/character';
import type { PlayerEntity } from '../../../types/entity';
import type { CharactersState } from '../../../types/reduxState';
import type { Sexuality } from '../../../types/mod';

import { addRelationshipProgressionInteraction } from './addRelationshipProgressionInteraction';
import type { CharacterInteraction } from './types';

import { partner } from '../../../data/characters/ziLiang/relationship/partners';
import { ziLiangName } from '../../../data/characters/ziLiang/ziLiangFlags';
import { closeFriends } from '../../../data/characters/jiaohuaLin/relationship/closeFriends';
import { partner as jiaohuaPartner } from '../../../data/characters/jiaohuaLin/relationship/partner';
import {
  jiaohuaLinDomEncounters,
  jiaohuaLinFriendsUnlocked,
  jiaohuaLinName,
} from '../../../data/characters/jiaohuaLin/jiaohuaLinFlags';
import { jiaohuaEncounters } from '../../../data/characters/jiaohuaLin/encounters/jiaohuaEncounters';
import { getRelTierFlag } from '../../../util/getRelTierFlag';

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

const liangTiaoVillageName = 'Liang Tiao Village';

const makeCharacterData = (overrides: Partial<CharacterState> = {}): CharacterState => ({
  defIndex: 0,
  locationCycleIndex: 0,
  locationCountdown: 0,
  didEncounter: false,
  beaten: false,
  doneBreakthroughEncounter: false,
  doneBreakthroughInteraction: false,
  encounterCooldowns: {},
  sparCooldown: 0,
  approval: 5, // Partner requires approval 5
  relationshipIndex: 0, // sitting on Partner tier (lovers[0])
  relationshipPath: 'lovers',
  seenRelationshipProgressEvent: false,
  giftedKeys: [],
  challengeCooldown: 0,
  patrolCooldown: 0,
  tradeCooldown: 0,
  followCooldown: 0,
  aidBreakthroughCooldown: 0,
  dualCultivationCooldown: 0,
  customCooldowns: {},
  ...overrides,
});

const makeCharactersState = (
  characterData: CharactersState['characterData'] = {},
): CharactersState => ({
  characterData,
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

const player = {
  forename: 'Test',
  surname: 'Player',
  injured: false,
  stances: [],
  sex: 'female',
} as unknown as PlayerEntity;

const noopDispatch = (() => {}) as unknown as Parameters<
  typeof addRelationshipProgressionInteraction
>[7];

const noopPlaySfx = (() => {}) as unknown as Parameters<
  typeof addRelationshipProgressionInteraction
>[8];

// The real production Partner relDef is reused here. Importing it keeps the
// test honest: any change to the production `progressionEvent` flows into
// the test, so a regression that removes `locationOverride` will be caught.
const runBuilder = (
  relDef: CharacterRelationshipDefinition,
  characterData: CharacterState,
  selected: Character,
  charactersState: CharactersState,
  location: string,
  flags: Record<string, number> = {},
): CharacterInteraction[] => {
  const interactions: CharacterInteraction[] = [];
  addRelationshipProgressionInteraction(
    relDef,
    characterData,
    interactions,
    selected,
    location,
    flags,
    player,
    noopDispatch,
    noopPlaySfx,
    charactersState,
    'straight' as Sexuality,
  );
  return interactions;
};

// A minimal Character shape for the test. The lovers path mirrors the
// production ordering: [Partner, DaoPartner, HeartBound]. Sitting on
// Partner (index 0) with the rest of the path filled in keeps the builder's
// "current tier is not the last tier" guard satisfied.
const otherLoversTier = (name: string): CharacterRelationshipDefinition => ({
  relationshipCategory: 'Intimate',
  requiredApproval: 5,
  name,
  tooltip: name,
});
const ziLiang = {
  name: ziLiangName,
  allegiance: undefined,
  condition: '1',
  definitions: [],
  portrait: '',
  image: '',
  gender: 'male',
  relationship: [],
  relationshipPaths: {
    lovers: [partner, otherLoversTier('Dao Partner'), otherLoversTier('Heart Bound')],
    sworn: [],
  },
} as unknown as Character;

const jiaohuaLin: Character = {
  ...ziLiang,
  name: jiaohuaLinName,
  gender: 'female',
  relationship: [
    otherLoversTier('Acquaintance'),
    otherLoversTier('Friends'),
    closeFriends,
    otherLoversTier('Confidant'),
    otherLoversTier('Partner'),
  ],
  relationshipPaths: { dom: [jiaohuaPartner, otherLoversTier('Companion')] },
};

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------

describe('addRelationshipProgressionInteraction, Hearts United location gating', () => {
  it('disables the button when the player is not in Liang Tiao Village', () => {
    const characterData = makeCharacterData();

    const interactions = runBuilder(
      partner,
      characterData,
      ziLiang,
      makeCharactersState({ [ziLiangName]: characterData }),
      'Some Other Place',
    );

    const heartsUnited = interactions.find((i) => i.name === 'Hearts United');
    expect(heartsUnited, 'Hearts United button should still be offered').toBeDefined();
    expect(
      heartsUnited?.disabled,
      'Hearts United must be disabled outside Liang Tiao Village',
    ).toBe(true);
  });

  it('enables the button when the player is in Liang Tiao Village', () => {
    const characterData = makeCharacterData();

    const interactions = runBuilder(
      partner,
      characterData,
      ziLiang,
      makeCharactersState({ [ziLiangName]: characterData }),
      liangTiaoVillageName,
    );

    const heartsUnited = interactions.find((i) => i.name === 'Hearts United');
    expect(heartsUnited, 'Hearts United button should be offered').toBeDefined();
    expect(heartsUnited?.disabled, 'Hearts United must be enabled in Liang Tiao Village').toBe(
      false,
    );
  });

  it('production Partner progressionEvent has locationOverride set to Liang Tiao Village', () => {
    // Direct data-shape assertion: this is a structural guarantee that backs
    // the behavioural tests above. If someone deletes the locationOverride
    // line from partners.ts in the future, the behavioural tests would also
    // fail, but this assertion makes the regression intent crystal-clear.
    expect(partner.progressionEvent?.locationOverride).toBe(liangTiaoVillageName);
  });
});

describe('Jiaohua relationship encounter buttons', () => {
  it('offers the rival encounter in Shen Henda and keeps it out of the random pool', () => {
    const data = makeCharacterData({
      relationshipPath: undefined,
      relationshipIndex: 2,
      approval: 16,
    });
    const flags = { [jiaohuaLinFriendsUnlocked]: 1 };
    const state = makeCharactersState({ [jiaohuaLin.name]: data });

    const city = runBuilder(closeFriends, data, jiaohuaLin, state, 'Shen Henda City', flags);
    const tomb = runBuilder(closeFriends, data, jiaohuaLin, state, 'Tomb of Lu Bu Lin', flags);

    expect(
      city.find((interaction) => interaction.name === 'Spend time with Jiaohua Lin')?.disabled,
    ).toBe(false);
    expect(
      tomb.find((interaction) => interaction.name === 'Spend time with Jiaohua Lin')?.disabled,
    ).toBe(true);
    expect(jiaohuaEncounters.some((encounter) => encounter.id === 'jiaohuaLinRivalOffer')).toBe(
      false,
    );
  });

  it('offers partner encounters in either location, then respects the monthly cooldown', () => {
    const data = makeCharacterData({ relationshipPath: 'dom', relationshipIndex: 0, approval: 10 });
    const flags = {
      [getRelTierFlag(jiaohuaLin.name, 'Partner')]: 1,
      [jiaohuaLinDomEncounters]: 0,
    };
    const state = makeCharactersState({ [jiaohuaLin.name]: data });
    const name = 'Spend time with Jiaohua Lin';

    expect(
      runBuilder(jiaohuaPartner, data, jiaohuaLin, state, 'Shen Henda City', flags).find(
        (i) => i.name === name,
      )?.disabled,
    ).toBe(false);
    expect(
      runBuilder(jiaohuaPartner, data, jiaohuaLin, state, 'Tomb of Lu Bu Lin', flags).find(
        (i) => i.name === name,
      )?.disabled,
    ).toBe(false);

    const laterFlags = { ...flags, [jiaohuaLinDomEncounters]: 2 };
    expect(
      runBuilder(jiaohuaPartner, data, jiaohuaLin, state, 'Shen Henda City', laterFlags).find(
        (i) => i.name === name,
      )?.disabled,
    ).toBe(false);
    expect(
      runBuilder(jiaohuaPartner, data, jiaohuaLin, state, 'Tomb of Lu Bu Lin', laterFlags).find(
        (i) => i.name === name,
      )?.disabled,
    ).toBe(false);

    const finishedFlags = { ...flags, [jiaohuaLinDomEncounters]: 4 };
    expect(
      runBuilder(jiaohuaPartner, data, jiaohuaLin, state, 'Shen Henda City', finishedFlags).find(
        (i) => i.name === 'The Shape of Us',
      )?.disabled,
    ).toBe(false);

    const coolingDown = makeCharacterData({ ...data, customCooldowns: { 'The Shape of Us': 1 } });
    expect(
      runBuilder(
        jiaohuaPartner,
        coolingDown,
        jiaohuaLin,
        makeCharactersState({ [jiaohuaLin.name]: coolingDown }),
        'Shen Henda City',
        flags,
      ).find((i) => i.name === name)?.disabled,
    ).toBe(true);
    expect(jiaohuaEncounters.some((encounter) => encounter.id === 'jiaohuaLinDirection')).toBe(
      false,
    );
  });
});
