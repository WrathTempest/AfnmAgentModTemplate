import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import type { Character, CharacterState } from '../types/character';
import type { CharactersState } from '../types/reduxState';
import type { BattleRosterUnit } from '../types/battle';
import type { BattleStep } from '../types/event';
import { characterMap } from '../data/characters/characters';
import { ziLiang } from '../data/characters/ziLiang/ziLiang';
import { aeiMa } from '../data/characters/aeiMa/aeiMa';
import { suLianhua } from '../data/characters/roamingSeniors/suLianhua';
import { theDefilersPath } from '../data/quests/theDefilersPath';
import { sectCharacterMemberId } from '../data/sect/sectAuthoredMembers';
import { createInitialSectPopulation } from '../data/sect/sectPopulation';
import { rootReducer } from '../store';
import { initEvent, advanceEvent } from '../store/slices/event/eventSlice';
import { updateCharacters } from '../store/slices/charactersSlice';
import { setFlags } from '../store/slices/gameDataSlice';
import { updateBattleState } from '../store/slices/battleSlice';
import { forEachEventStep } from '../util/forEachEventStep';
import { meridianOpeningRelieveThePlateauGarrison } from '../data/quests/sectBattles/meridianOpening/relieveThePlateauGarrison';
import { beastWaveLiangTiaoVillage } from '../data/calendar/beastWaveLiangTiaoVillage';
import { findQuestBattle } from '../data/quests/sectBattleQuests';
import { getFlags } from '../util/getFlags';
import { battlePartyLocation, getNearbyBattleRoster } from './characterRoster';
import { assignedSectRaidRoster, eligibleSectRaidRoster, sectRaidContent } from './sectRaids';
import { autoBuildBattleFormation, battleSlots } from './content';
import { compatiblePlayerArt, getPlayerBattleUnit } from './playerProgression';
import { beginSectRaidBattle } from './progressionCommands';
import { battleInstructionComplete } from './progressionFlags';
import { createBattleStart, replayBattle } from './replay';
import { groupBattleRoster, battleBuildName } from './formationRoster';

const characterState = (changes: Partial<CharacterState> = {}): CharacterState => ({
  defIndex: 0,
  locationCycleIndex: 0,
  locationCountdown: 0,
  didEncounter: true,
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
  ...changes,
});
const emptySect = { authoredMembers: [], disciples: [] };
const stars = { activeSites: {}, starCooldowns: {} };
const companionName = 'Nearby Test Companion';
const companion: Character = {
  ...ziLiang,
  name: companionName,
  condition: '1',
  definitions: [
    {
      kind: 'companion',
      condition: '1',
      realm: 'bodyForging',
      realmProgress: 'Late',
      locations: [{ kind: 'static', condition: '1', location: 'Battle Field' }],
      encounters: [],
      stats: [],
    },
  ],
};
const characters = (): CharactersState => ({
  characterData: { [companionName]: characterState() },
  characterNotifications: [],
  globalEncounterCooldown: 0,
});

describe('nearby character battle roster', () => {
  beforeEach(() => {
    characterMap[companionName] = companion;
  });
  afterEach(() => {
    delete characterMap[companionName];
  });

  it('defines a usable loadout on every companion, including relationship and event followers', () => {
    const companions = Object.values(characterMap).filter(
      (character) =>
        character.followInteraction ||
        character.definitions.some((definition) => definition.kind === 'companion') ||
        [
          ...(character.relationship ?? []),
          ...Object.values(character.relationshipPaths ?? {}).flat(),
        ].some((relationship) => relationship.followCharacter),
    );
    expect(
      companions.filter((character) => !character.battleLoadout).map((character) => character.name),
    ).toEqual([]);
    for (const character of companions) {
      const loadout = character.battleLoadout;
      if (!loadout) throw new Error(`Missing loadout for ${character.name}`);
      for (const slot of battleSlots)
        expect(loadout[slot]?.type, `${character.name}: ${slot}`).toBe(slot);
      if (loadout.special)
        expect(compatiblePlayerArt(loadout.special, loadout.martial), character.name).toBe(true);
    }
  });

  it('includes present named characters and uses the character-owned arts and live realm', () => {
    const roster = getNearbyBattleRoster(
      characters(),
      {},
      'Battle Field',
      stars,
      emptySect,
      'bodyForging',
    );
    expect(roster).toHaveLength(1);
    expect(roster[0].id).toBe(sectCharacterMemberId(companionName));
    expect(roster[0].unit.realm).toBe('bodyForging');
    expect(roster[0].unit.arts.martial).toBe(companion.battleLoadout?.martial);
    expect(roster[0].unlockedSlots).toEqual(['martial', 'special', 'utility']);
    expect(battleBuildName(roster[0])).toBe(companionName);
    expect(
      getNearbyBattleRoster(characters(), {}, 'Elsewhere', stars, emptySect, 'bodyForging'),
    ).toEqual([]);
  });

  it('excludes named characters above the battle realm unless they are following the player', () => {
    characterMap[companionName] = {
      ...companion,
      definitions: [
        { ...companion.definitions[0], kind: 'neutral', realm: 'coreFormation' },
      ],
    };

    expect(
      getNearbyBattleRoster(characters(), {}, 'Battle Field', stars, emptySect, 'meridianOpening'),
    ).toEqual([]);
    expect(
      getNearbyBattleRoster(characters(), {}, 'Battle Field', stars, emptySect, 'coreFormation'),
    ).toHaveLength(1);
    expect(
      getNearbyBattleRoster(
        { ...characters(), followingCharacter: companionName },
        {},
        'Battle Field',
        stars,
        emptySect,
        'meridianOpening',
      ),
    ).toHaveLength(1);
  });

  it('follows the player even when an event-only companion has no world location or spawn condition', () => {
    characterMap[companionName] = {
      ...companion,
      condition: '0',
      definitions: [{ ...companion.definitions[0], locations: [] }],
    };
    const state = {
      ...characters(),
      additionalFollowingCharacters: [{ character: companionName, remainingMonths: 3 }],
    };
    expect(
      getNearbyBattleRoster(state, {}, 'Elsewhere', stars, emptySect, 'bodyForging'),
    ).toHaveLength(1);
    expect(
      getNearbyBattleRoster(characters(), {}, 'Battle Field', stars, emptySect, 'bodyForging'),
    ).toEqual([]);
  });

  it('excludes beaten, hidden, uninitialised and hostile characters', () => {
    const beaten = characters();
    beaten.characterData[companionName].beaten = true;
    expect(
      getNearbyBattleRoster(beaten, {}, 'Battle Field', stars, emptySect, 'bodyForging'),
    ).toEqual([]);
    characterMap[companionName] = { ...companion, condition: '0' };
    expect(
      getNearbyBattleRoster(characters(), {}, 'Battle Field', stars, emptySect, 'bodyForging'),
    ).toEqual([]);
    characterMap[companionName] = companion;
    expect(
      getNearbyBattleRoster(
        { ...characters(), characterData: {} },
        {},
        'Battle Field',
        stars,
        emptySect,
        'bodyForging',
      ),
    ).toEqual([]);
    characterMap[companionName] = {
      ...companion,
      definitions: [{ ...companion.definitions[0], kind: 'enemy', attackEvent: [] }],
    };
    expect(
      getNearbyBattleRoster(characters(), {}, 'Battle Field', stars, emptySect, 'bodyForging'),
    ).toEqual([]);
  });

  it('deduplicates nearby sect members, preserves their realm in fixed missions, and keeps named groups separate', () => {
    const nearby = getNearbyBattleRoster(
      characters(),
      {},
      'Battle Field',
      stars,
      emptySect,
      'bodyForging',
    )[0];
    const player: BattleRosterUnit = {
      ...nearby,
      id: 'player',
      source: 'player',
      sourceId: 'player',
    };
    const remote: BattleRosterUnit = {
      ...nearby,
      source: 'sectMember',
      unit: { ...nearby.unit, realm: 'coreFormation' },
    };
    const roster = assignedSectRaidRoster([player, remote, nearby], {
      id: 'vault',
      realm: 'qiCondensation',
      realmMode: 'fixed',
      rosterIds: [nearby.id],
    });
    expect(roster.map((entry) => entry.id)).toEqual(['player', nearby.id]);
    expect(roster[1].unit.realm).toBe('bodyForging');
    expect(roster[1].source).toBe('character');
    const second = { ...nearby, id: 'second', unit: { ...nearby.unit, name: aeiMa.name } };
    expect(
      groupBattleRoster([nearby, second], { name: '', units: [], treasures: [] }),
    ).toHaveLength(2);
  });
});

describe('nearby companions in mission deployments', () => {
  const vaultBattles: BattleStep[] = [];
  for (const step of meridianOpeningRelieveThePlateauGarrison.steps) {
    if (step.kind === 'event')
      forEachEventStep(step.event.steps, (event) => {
        if (event.kind === 'battle') vaultBattles.push(event);
      });
  }
  const beastBattles: BattleStep[] = [];
  forEachEventStep(beastWaveLiangTiaoVillage.event?.steps ?? [], (step) => {
    if (step.kind === 'battle') beastBattles.push(step);
  });
  const strongholdBattles: BattleStep[] = [];
  for (const step of theDefilersPath.steps) {
    if (step.kind === 'event')
      forEachEventStep(step.event.steps, (event) => {
        if (event.kind === 'battle' && event.encounter === 'demonicStronghold:sanctuary')
          strongholdBattles.push(event);
      });
  }

  it.each([
    ['Vault mission', vaultBattles[0], ziLiang, false],
    ['beast wave', beastBattles[0], ziLiang, false],
    ['stronghold with primary Su Lianhua', strongholdBattles[0], suLianhua, false],
    ['stronghold with additional Su Lianhua', strongholdBattles[0], suLianhua, true],
  ] satisfies [string, BattleStep, Character, boolean][])(
    'deploys a travelling companion with the player in a %s, and rejects them after departure',
    (_label, step, follower, additional) => {
      const initialState = rootReducer(undefined, { type: 'init' });
      const store = configureStore({
        reducer: rootReducer,
        preloadedState: {
          ...initialState,
          sect: {
            ...initialState.sect,
            rank: 'innerDisciple',
            disciples: createInitialSectPopulation(),
          },
        },
        middleware: (getDefaultMiddleware) =>
          getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
      });
      store.dispatch(setFlags({ [battleInstructionComplete]: 1 }));
      const party: CharactersState = {
        ...store.getState().characters,
        characterData: { [follower.name]: characterState() },
        followingCharacter: additional ? undefined : follower.name,
        additionalFollowingCharacters: additional
          ? [{ character: follower.name, remainingMonths: 1 }]
          : [],
      };
      store.dispatch(updateCharacters(party));
      store.dispatch(
        initEvent({
          player: store.getState().player.player,
          gameEvent: { location: step.setup.location ?? 'Battle Field', steps: [step] },
        }),
      );
      store.dispatch(advanceEvent());
      const playerArts = ziLiang.battleLoadout;
      if (!playerArts?.special) throw new Error('Missing player fixture arts');
      store.dispatch(
        updateBattleState({
          ...store.getState().battles,
          learnedPlayerArts: [playerArts.martial.name, playerArts.special.name],
          playerArts: { martial: playerArts.martial.name, special: playerArts.special.name },
        }),
      );
      const state = store.getState();
      const assignment = state.battles.raid;
      if (!assignment) throw new Error('Missing mission');
      const flags = getFlags(state, {});
      const nearby = getNearbyBattleRoster(
        state.characters,
        flags,
        battlePartyLocation(state.battles, state.location.current),
        state.fallenStar,
        state.sect,
        assignment.realm,
      );
      const ally = nearby.find((entry) => entry.sourceId === follower.name);
      if (!ally) throw new Error('Missing travelling companion');
      const roster = assignedSectRaidRoster(
        [
          getPlayerBattleUnit(state.player.player, state.battles, flags),
          ...eligibleSectRaidRoster(state.sect, state.characters, flags),
          ...nearby,
        ],
        assignment,
        state.characters,
      );
      expect(roster).toContain(ally);
      if (assignment.definition?.discipleDeployment) {
        expect(
          assignedSectRaidRoster([ally], assignment, {
            ...party,
            followingCharacter: undefined,
            additionalFollowingCharacters: [],
          }),
        ).toEqual([]);
      }
      const raid = assignment.definition ?? findQuestBattle(assignment.id, assignment.realm);
      if (!raid) throw new Error('Missing mission definition');
      const { catalogue, encounters } = sectRaidContent(raid, assignment.realm, roster.length);
      const formation = autoBuildBattleFormation(
        encounters[0],
        {
          name: '',
          treasures: [],
          units: [
            { rosterUnitId: 'player', position: { x: 2, y: 2 } },
            { rosterUnitId: ally.id, position: { x: 2, y: 4 } },
          ],
        },
        roster,
      );
      expect(formation.units).toHaveLength(encounters[0].capacity);
      const start = createBattleStart(catalogue, encounters[0], roster, formation, 5);
      expect(
        replayBattle(catalogue, start)
          .snapshot()
          .roster.find((entry) => entry.id === ally.id)?.unit.realm,
      ).toBe(follower.definitions[0].realm);
      store.dispatch(
        updateCharacters({
          ...party,
          followingCharacter: undefined,
          additionalFollowingCharacters: [],
        }),
      );
      expect(store.dispatch(beginSectRaidBattle('departed', start))).toBe(false);
      store.dispatch(updateCharacters(party));
      expect(store.dispatch(beginSectRaidBattle('with-companion', start))).toBe(true);
    },
  );
});
