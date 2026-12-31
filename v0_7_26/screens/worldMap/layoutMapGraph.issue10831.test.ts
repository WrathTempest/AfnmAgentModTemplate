import { demonicStronghold } from '../../data/locations/pillarCreation/demonicStronghold';
import { evalExp } from '../../util/evalExpNoFloor';
// Regression test for issue #10831: frequent world-map crashes when
// locationData.current is not present in the unlocked-location network.
//
// `layoutMapGraph` builds `mapNetwork` only from unlocked locations and their
// direct links. If the player's current location has somehow fallen out of the
// unlocked set (e.g. a save that predates a content change, a mod removed the
// location, or a teleport by event step landed somewhere unreachable), reading
// `mapNetwork[locationData.current].find(...)` throws "Cannot read properties
// of undefined". The world-map effect catches the throw but logs an analytics
// error on every render, which the player experiences as a broken screen and
// repeated error spam, the "frequent crashes" reported in the bug.
import { describe, expect, it } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import type { Edge, Node } from 'reactflow';

import { rootReducer } from '../../store';
import { layoutMapGraph, MapNetwork } from './layoutMapGraph';
import { nineMountainSectName } from '../../data/locations/locationNames';
import { locationMap } from '../../data/locations/locations';
import type { BreakthroughState } from '../../types/breakthrough';
import type { PlayerEntity } from '../../types/entity';
import type { QuestProgressState } from '../../types/quest';
import type { CalendarEvent } from '../../types/calendar';
import type {
  Character,
  CharacterRelationship,
} from '../../types';

const makeStore = () =>
  configureStore({
    reducer: rootReducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ serializableCheck: false, immutableCheck: false }),
  });

const player = {
  forename: 'Test',
  surname: 'Player',
  realm: 'mundane',
} as unknown as PlayerEntity;

const emptyBreakthrough = {} as BreakthroughState;

describe('layoutMapGraph - world map does not crash on missing current location (issue #10831)', () => {
  it('renders without throwing when locationData.current is not in the unlocked network', () => {
    const store = makeStore();

    // Pick any real location as the unlocked anchor so the per-location loop
    // body runs and the dangerous `mapNetwork[locationData.current]` access is
    // exercised.
    const anchorName = locationMap[nineMountainSectName]!.name;
    const anchorLocation = locationMap[anchorName]!;

    // The unlocked set includes the anchor (so the body of the per-location
    // loop runs for it) but `locationData.current` is pointed at a name that
    // is not in either unlocked set, matching the post-save state where the
    // player's location is no longer reachable from the current unlock
    // graph. The crash only happens when `unlockedLocations.has(name)` is
    // true for the iterated location so the loop body actually reaches the
    // dangerous lookup.
    const unlockedLocations = new Set<string>([anchorName]);
    const staleCurrent = 'Location That No Longer Exists';

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const network: MapNetwork = {};

    expect(() =>
      layoutMapGraph(
        player,
        emptyBreakthrough,
        unlockedLocations,
        {
          ...store.getState().location,
          current: staleCurrent,
        },
        store.dispatch,
        [anchorLocation],
        (next) => {
          for (const key of Object.keys(network)) delete network[key];
          Object.assign(network, next);
        },
        {},
        { locations: {} },
        () => [] as QuestProgressState[],
        () => [] as CalendarEvent[],
        () => [] as QuestProgressState[],
        [],
        undefined,
        () => {},
        () => [] as { character: Character; relationship: CharacterRelationship }[],
        store.getState().characters,
        (next) => {
          nodes.length = 0;
          for (const node of next as Node[]) nodes.push(node);
        },
        (next) => {
          edges.length = 0;
          for (const edge of next as Edge[]) edges.push(edge);
        },
        store.getState().fallenStar,
        store.getState().research,
        undefined,
      ),
    ).not.toThrow();
  });
});

it('evaluates the occupied estate condition throughout the Defiler quest transition', () => {
  const building = demonicStronghold.buildings?.find((entry) => entry.kind === 'custom' && entry.name === 'Occupied Estate');
  if (!building?.condition) throw new Error('Missing occupied estate condition');
  expect(evalExp(building.condition, { demonicStrongholdCaptured: 0, strongholdBranchEstablished: 0 })).toBe(0);
  expect(evalExp(building.condition, { demonicStrongholdCaptured: 1, strongholdBranchEstablished: 0 })).toBe(1);
  expect(evalExp(building.condition, { demonicStrongholdCaptured: 1, strongholdBranchEstablished: 1 })).toBe(0);
});
