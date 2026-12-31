import { describe, expect, it } from 'vitest';
import {
  getCraftingMissions,
  getMissionHallQuests,
  getRequestBoardQuests,
  getSlipMissionHallQuests,
  updateBuildingState,
} from './locationSlice';
import locationReducer from './locationSlice';
import type {
  CalendarState,
  GameDataState,
  LocationContentsState,
  LocationState,
  QuestState,
} from '../../types/reduxState';
import type {
  HouseBuildingState,
  LocationBuildingState,
  MissionBuildingState,
} from '../../types/location';
import { questMap } from '../../data/quests/quests';
import { tutorialComplete } from '../../data/quests/questFlags';
import { battleInstructionComplete } from '../../battle/progressionFlags';
import { jadeSerpentSect } from '../../data/locations/jadeForest/jadeSerpentSect';
import type { RequestBoardBuilding } from '../../types/location';

const hallFlags = { [tutorialComplete]: 1 };

describe('vault mission offers', () => {
  const calendar: CalendarState = {
    year: 100,
    month: 1,
    day: 1,
    events: [],
    resetFlags: [],
  };

  it('shows combat and crafting missions for the current and previous realms', () => {
    const offers = getSlipMissionHallQuests(hallFlags, calendar, 'meridianOpening');

    expect(offers.map(({ realm, missionType }) => [realm, missionType])).toEqual([
      ['meridianOpening', 'slipCombat'],
      ['meridianOpening', 'slipCrafting'],
      ['bodyForging', 'slipCombat'],
      ['bodyForging', 'slipCrafting'],
    ]);
  });

  it('shows only the first realm when there is no lower vault mission realm', () => {
    const offers = getSlipMissionHallQuests(hallFlags, calendar, 'bodyForging');

    expect(offers).toHaveLength(2);
    expect(offers.every((mission) => mission.realm === 'bodyForging')).toBe(true);
  });

  it('offers Core Formation vault missions at Core Formation, not Qi Condensation', () => {
    const qiCondensationOffers = getSlipMissionHallQuests(
      hallFlags,
      calendar,
      'qiCondensation',
      undefined,
      'Third Mountain',
    );
    const coreFormationOffers = getSlipMissionHallQuests(
      hallFlags,
      calendar,
      'coreFormation',
      undefined,
      'Third Mountain',
    );

    expect(qiCondensationOffers.some((mission) => mission.realm === 'coreFormation')).toBe(false);
    expect(coreFormationOffers.some((mission) => mission.realm === 'coreFormation')).toBe(true);
  });

  it('updates an older two-offer cache during the same quarter', () => {
    const previousOffers = getSlipMissionHallQuests(hallFlags, calendar, 'bodyForging');
    const existingState: MissionBuildingState = {
      kind: 'mission',
      missions: previousOffers,
      accepted: [],
      slipMissions: previousOffers,
      slipMissionRefreshKey: Math.floor((calendar.year * 12 + calendar.month - 1) / 3),
    };

    const offers = getSlipMissionHallQuests(hallFlags, calendar, 'meridianOpening', existingState);

    expect(offers).toHaveLength(4);
    expect(
      getSlipMissionHallQuests(hallFlags, calendar, 'meridianOpening', {
        ...existingState,
        slipMissions: offers,
      }),
    ).toBe(offers);
  });

  it.each(['slipCombat', 'slipCrafting', 'slipBattle'] as const)(
    'replaces a missing cached %s quest without rerolling valid offers',
    (missionType) => {
      const flags = { ...hallFlags, [battleInstructionComplete]: 1, sectRank: 1 };
      const current = getSlipMissionHallQuests(flags, calendar, 'meridianOpening');
      const cached = current.map((mission) =>
        mission.missionType === missionType
          ? { ...mission, quest: `Removed ${mission.quest}` }
          : mission,
      );
      const existingState: MissionBuildingState = {
        kind: 'mission',
        missions: cached,
        accepted: [],
        slipMissions: cached,
        slipMissionRefreshKey: Math.floor((calendar.year * 12 + calendar.month - 1) / 3),
      };

      const offers = getSlipMissionHallQuests(flags, calendar, 'meridianOpening', existingState);

      expect(cached.some((mission) => !questMap[mission.quest])).toBe(true);
      expect(offers).toHaveLength(current.length);
      expect(offers.every((mission) => questMap[mission.quest])).toBe(true);
      for (const mission of cached.filter((entry) => entry.missionType !== missionType)) {
        expect(offers).toContain(mission);
      }
      expect(
        getSlipMissionHallQuests(flags, calendar, 'meridianOpening', {
          ...existingState,
          slipMissions: offers,
        }),
      ).toBe(offers);
    },
  );
});

describe('request board offers from the previous realm', () => {
  it('includes a Pillar Creation posting on the Life Flourishing Jade Serpent board', () => {
    const board = jadeSerpentSect.buildings?.find(
      (building): building is RequestBoardBuilding => building.kind === 'requestBoard',
    );
    if (!board) throw new Error('Jade Serpent Sect has no request board');

    const result = getRequestBoardQuests(
      jadeSerpentSect.name,
      hallFlags,
      { quests: [] },
      { year: 100, month: 1, day: 1, events: [], resetFlags: [] },
      'lifeFlourishing',
      board,
      {
        current: jadeSerpentSect.name,
        locations: {},
        visited: [],
        currentLocationLastEvent: undefined,
        currentLocationLastEventCount: 0,
      },
    );

    const previousRealmQuestNames = new Set(
      board.requests.pillarCreation.map(({ quest }) => quest),
    );
    const servingRealmQuestNames = new Set(
      board.requests.lifeFlourishing.map(({ quest }) => quest),
    );
    expect(result.requests).toHaveLength(3);
    expect(result.requests.filter(({ quest }) => previousRealmQuestNames.has(quest))).toHaveLength(
      1,
    );
    expect(result.requests.filter(({ quest }) => servingRealmQuestNames.has(quest))).toHaveLength(
      2,
    );
  });
});

/**
 * Regression test for issue #6554: tasks from the Nine Mountains sect stop
 * updating once the player is above the highest realm with hall content.
 *
 * The Nine Mountains sect has regular missions through lifeFlourishing and
 * crafting missions through pillarCreation. Players above those tiers must
 * fall back to the highest realm with content so their mission halls stay
 * populated.
 *
 * Before the fix, the hall state was generated with `missions: []` for these
 * players, so accepted tasks could no longer progress in the mission hall UI.
 */
describe('locationSlice - hall fallback above the highest content realm (issue #6554)', () => {
  const gameData: GameDataState = { flags: {}, mapExploration: {} };
  const quests: QuestState = { quests: [] };

  it('offers the Life Flourishing contribution mission to a lifeFlourishing Late-progress player', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'lifeFlourishing',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((mission) => mission.quest === 'Vault Contribution VI')).toBe(true);
    expect(result.every((mission) => mission.realm === 'lifeFlourishing')).toBe(true);
  });

  it('returns pillarCreation crafting missions for a lifeFlourishing Late-progress player', () => {
    const result = getCraftingMissions(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'lifeFlourishing',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((m) => m.realm === 'pillarCreation')).toBe(true);
  });

  it('returns Life Flourishing missions for a worldShaping Late-progress player', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'worldShaping',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((mission) => mission.realm === 'lifeFlourishing')).toBe(true);
  });

  it('still returns bodyForging missions for a mundane Late-progress player', () => {
    // Regression guard for the previous fix (c6a40a640): the downward
    // fallback must not pull pillarCreation content into a mundane player's
    // hall.
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'mundane',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((m) => m.realm === 'bodyForging')).toBe(true);
  });
});

/**
 * Regression test for issue #6725: sect missions disappear for a player who
 * has accepted every mission available at their realm. The Vault
 * Contribution missions are repeatable favour-for-stone exchanges whose
 * realm is now tracked alongside the quest object so the resolver can
 * match it. The resolver previously returned empty for a pillar player who
 * accepted every sectMissionsV entry, because the fallbacks only triggered
 * when the source pool was empty, not when all of its entries had been
 * accepted. Life Flourishing now has its own repeatable contribution offer.
 *
 * The fix picks the serving realm up front by checking for at least one
 * unaccepted mission at the player's realm, then walking downward (and as
 * a last resort upward) to the closest realm that has one. The chosen
 * loop therefore always renders entries as long as any unaccepted
 * mission exists in the hall's data.
 */
describe('locationSlice - hall stays populated when every current-realm mission is accepted (issue #6725)', () => {
  const gameData: GameDataState = { flags: {}, mapExploration: {} };
  const calendar = { year: 100, month: 1, day: 1 } as any;

  const pillarDeliveryNames = Object.values(questMap)
    .filter(
      (q) =>
        q.category === 'missionHall' &&
        (q.name === 'Delivery: Aegis Distillation' ||
          q.name === 'Delivery: Fury Distillation' ||
          q.name === 'Delivery: Fleshweaving Distillation'),
    )
    .map((q) => q.name);

  const allPillarAccepted: QuestState = {
    quests: pillarDeliveryNames.map((name) => ({
      name,
      seenUpTo: 0,
      completed: [],
      killTally: {},
      raidsComplete: 0,
    })),
  };

  it('pillarCreation Late player still sees the Vault Contribution V repeatable once all three delivery quests are accepted', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      allPillarAccepted,
      calendar,
      'pillarCreation',
      'Late',
    );
    expect(result.some((m) => m.quest === 'Vault Contribution V')).toBe(true);
  });

  it('lifeFlourishing Late player sees Vault Contribution VI when pillarCreation deliveries are accepted', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      allPillarAccepted,
      calendar,
      'lifeFlourishing',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((mission) => mission.quest === 'Vault Contribution VI')).toBe(true);
    expect(result.every((mission) => mission.realm === 'lifeFlourishing')).toBe(true);
  });

  it('every Vault Contribution mission is tagged with its origin realm in the sect mission list', () => {
    // Direct data assertion: each tier's Vault Contribution must carry the
    // matching realm in thirdMountain's mission list, otherwise the
    // resolver's `m.realm === playerRealm` filter would silently drop it
    // again the moment a player advances past that tier.
    const sectPath = '../../data/locations/sect/thirdMountain';
    return import(/* @vite-ignore */ sectPath).then(({ thirdMountain }) => {
      const sections = thirdMountain.missions ?? [];
      const vaultMissions = sections.filter((m) => m.quest.startsWith('Vault Contribution '));
      expect(vaultMissions).toEqual(
        expect.arrayContaining([
          expect.objectContaining({ quest: 'Vault Contribution I', realm: 'bodyForging' }),
          expect.objectContaining({ quest: 'Vault Contribution II', realm: 'meridianOpening' }),
          expect.objectContaining({ quest: 'Vault Contribution III', realm: 'qiCondensation' }),
          expect.objectContaining({ quest: 'Vault Contribution IV', realm: 'coreFormation' }),
          expect.objectContaining({ quest: 'Vault Contribution V', realm: 'pillarCreation' }),
          expect.objectContaining({ quest: 'Vault Contribution VI', realm: 'lifeFlourishing' }),
        ]),
      );
    });
  });
});

/**
 * Regression test for issue #6673: "Cannot read properties of undefined
 * (reading 'buildingState')" crash on the recipe screen.
 *
 * The persisted `LocationState.locations[location]` entry can exist without
 * a `buildingState` field (e.g. an older save, a shallow-copied entry from
 * another slice, or any code path that wrote the location key without the
 * field). When `updateBuildingState` then ran
 * `locationState.buildingState = { ...locationState.buildingState }`, the
 * spread on the undefined field crashed.
 *
 * The reducer must seed the required defaults from any partial entry
 * instead of copying the undefined `buildingState` straight through.
 */
describe('locationSlice - updateBuildingState tolerates partial persisted entries (issue #6673)', () => {
  const houseState: HouseBuildingState = {
    kind: 'house',
    houseData: { rooms: [], densityFormation: undefined },
  };

  const buildInitialState = (entry: Partial<LocationContentsState> | undefined): LocationState => ({
    current: 'foo',
    locations: entry ? { foo: entry as LocationContentsState } : {},
    visited: ['foo'],
    currentLocationLastEvent: undefined,
    currentLocationLastEventCount: 0,
  });

  it('does not throw when the location entry is missing entirely', () => {
    const state: LocationState = buildInitialState(undefined);
    const payload = {
      location: 'foo',
      building: 'house',
      state: houseState as LocationBuildingState,
    };

    let result: LocationState | undefined;
    expect(() => {
      result = locationReducer(state, updateBuildingState(payload));
    }).not.toThrow();
    expect(result?.locations.foo?.buildingState?.house).toEqual(houseState);
  });

  it('does not throw when the location entry exists but is missing buildingState', () => {
    // A real shape the persisted slice can produce: a save whose location
    // was visited before a new building kind was registered and never
    // re-initialised, or any code path that shallow-copied the entry
    // without the field. Cast through Partial<LocationContentsState> to
    // mirror the runtime shape the reducer actually sees on load.
    const partialEntry: Partial<LocationContentsState> = {
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    };
    const state: LocationState = buildInitialState(partialEntry);

    const payload = {
      location: 'foo',
      building: 'house',
      state: houseState as LocationBuildingState,
    };

    let result: LocationState | undefined;
    expect(() => {
      result = locationReducer(state, updateBuildingState(payload));
    }).not.toThrow();
    expect(result?.locations.foo?.buildingState?.house).toEqual(houseState);
  });

  it('preserves an existing buildingState when present and adds the new entry', () => {
    const existingEntry: Partial<LocationContentsState> = {
      buildingState: {
        house: {
          kind: 'house',
          houseData: { rooms: [{ name: 'forge' } as any], densityFormation: undefined },
        },
      },
      currentMapEventName: undefined,
      currentMapEventDuration: 0,
      mapEventCooldown: {},
    };
    const state: LocationState = buildInitialState(existingEntry);

    const newRumoursState = {
      kind: 'rumours',
      purchased: ['a'],
    } as unknown as LocationBuildingState;
    const payload = {
      location: 'foo',
      building: 'rumours',
      state: newRumoursState,
    };

    const result = locationReducer(state, updateBuildingState(payload));

    expect(result?.locations.foo?.buildingState?.house).toEqual(existingEntry.buildingState?.house);
    expect(result?.locations.foo?.buildingState?.rumours).toEqual(newRumoursState);
  });
});

/**
 * Regression test for issue #6683: mission and crafting hall are empty
 * when the player has 8+ active mission or crafting quests in their
 * quest log. Previously, the chosen-missions loop was bounded by
 * `8 - acceptedQuests.length`, which goes negative once the player has
 * more than 8 accepted quests, dropping the halls to zero entries until
 * enough quests are completed to fall back below the threshold. The
 * chosen loop now always pulls up to 8 missions from the weighted pool;
 * the hall screen already filters accepted ones out of the Accept button
 * list, so a full set is rendered as available even when many are active.
 */
describe('locationSlice - hall remains populated with 8+ accepted quests (issue #6683)', () => {
  const gameData: GameDataState = { flags: {}, mapExploration: {} };

  // Pull real missionHall quests from the quest map so the test exercises the
  // actual data shape accepted by the chosen loop.
  const missionHallQuests = Object.values(questMap).filter((q) => q.category === 'missionHall');
  const craftingMissions = Object.values(questMap).filter((q) => q.category === 'craftingMission');

  it('mission hall still shows entries when 10 missionHall quests are accepted', () => {
    // Take the first 10 unique quest names so the player's log looks like a
    // long-running playthrough that has piled up missionHall quests.
    const acceptedNames = missionHallQuests.slice(0, 10).map((q) => q.name);
    const quests: QuestState = {
      quests: acceptedNames.map((name) => ({
        name,
        seenUpTo: 0,
        completed: [],
        killTally: {},
        raidsComplete: 0,
      })),
    };
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'lifeFlourishing',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
  });

  it('crafting tab still shows entries when 10 crafting missions are accepted', () => {
    const acceptedNames = craftingMissions.slice(0, 10).map((q) => q.name);
    const quests: QuestState = {
      quests: acceptedNames.map((name) => ({
        name,
        seenUpTo: 0,
        completed: [],
        killTally: {},
        raidsComplete: 0,
      })),
    };
    const result = getCraftingMissions(
      gameData,
      hallFlags,
      quests,
      { year: 100, month: 1, day: 1 } as any,
      'lifeFlourishing',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
  });
});

/** Regression test for issue #11069: higher-realm missions must not leak into a lower-realm hall. The walk-up/down checks whether missions are *defined* at the tier, not whether any are unaccepted, so accepting every bodyForging mission no longer pulls meridianOpening content into the bodyForging hall. */
describe('locationSlice - hall never falls up to a higher realm (issue #11069)', () => {
  const gameData: GameDataState = { flags: {}, mapExploration: {} };
  const calendar = { year: 100, month: 1, day: 1 } as any;

  const acceptEvery = (): QuestState => {
    const names = Object.values(questMap)
      .filter((q) => q.category === 'missionHall')
      .map((q) => q.name);
    return {
      quests: names.map((name) => ({
        name,
        seenUpTo: 0,
        completed: [],
        killTally: {},
        raidsComplete: 0,
      })),
    };
  };

  it('bodyForging Late-progress player never receives meridianOpening missions even with every bodyForging mission accepted', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      acceptEvery(),
      calendar,
      'bodyForging',
      'Late',
    );
    expect(result.every((m) => m.realm !== 'meridianOpening')).toBe(true);
    expect(result.every((m) => m.realm !== 'qiCondensation')).toBe(true);
    expect(result.every((m) => m.realm !== 'coreFormation')).toBe(true);
  });

  it('bodyForging Late-progress player gets an empty hall (no walk-up) when every bodyForging mission is accepted', () => {
    // The walk-up only fires when nothing is defined at the player's tier.
    // Since bodyForging missions ARE defined, the resolver stays at BF, and
    // the chosen-pool filter strips the accepted ones. Hall renders empty.
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      acceptEvery(),
      calendar,
      'bodyForging',
      'Late',
    );
    expect(result).toHaveLength(0);
  });

  it('meridianOpening Late-progress player never receives qiCondensation missions even with every meridianOpening mission accepted', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      acceptEvery(),
      calendar,
      'meridianOpening',
      'Late',
    );
    expect(result.every((m) => m.realm !== 'qiCondensation')).toBe(true);
    expect(result.every((m) => m.realm !== 'coreFormation')).toBe(true);
  });

  it('mundane Late-progress player still falls upward to bodyForging content (preserved behaviour)', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      { quests: [] },
      calendar,
      'mundane',
      'Late',
    );
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((m) => m.realm === 'bodyForging')).toBe(true);
  });

  it('lifeFlourishing Late-progress player does not fall back when its current mission is accepted', () => {
    const result = getMissionHallQuests(
      gameData,
      hallFlags,
      acceptEvery(),
      calendar,
      'lifeFlourishing',
      'Late',
    );
    expect(result).toHaveLength(0);
  });
});
