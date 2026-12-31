/**
 * Reproduces the bug from issue #8816:
 *   "Control clicking doesnt auto accept the quest as in the patch notes"
 *
 * CraftingMissionCards renders a `CraftingMissionCard` for each available crafting
 * mission. A normal left-click on the card opens the mission detail dialog,
 * where the player clicks an "Accept" button to accept the mission. The bug
 * is that Ctrl+Click does nothing the player would expect: the dialog opens
 * (just like a regular click) and the mission is not accepted.
 *
 * The reference behaviour the player cites is the Mission Hall's Ctrl+Click
 * accept (issue #8193), where Ctrl+Click on a mission card accepts the
 * mission directly without opening the detail dialog. The crafting tab
 * should mirror that pattern.
 *
 * The fix is to detect Ctrl+Click on the crafting mission card and accept the
 * mission directly, without opening the detail dialog. The accepting logic
 * is extracted into a pure helper (`acceptCraftingRequest`) that this test
 * covers.
 *
 * Before the fix, this test file would fail to import `acceptCraftingRequest`
 * because the helper does not exist yet. After the fix the helper exists and
 * dispatches the same actions as the existing "Accept" button in the detail
 * dialog, so a Ctrl+Click on a crafting card in `CraftingMissionCards.tsx`
 * can reuse it to accept the mission directly.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { CraftingMission, MissionBuildingState } from '../types/location';
import type { Quest } from '../types/quest';

// Mock the redux slice actions so the test does not need a real store. Each
// mock returns a tagged action object that the test can assert against.
vi.mock('../store/slices/questSlice', () => ({
  addQuest: vi.fn((name: string) => ({ type: 'addQuest', payload: name })),
}));

vi.mock('../store/slices/locationSlice', () => ({
  updateBuildingState: vi.fn(
    (payload: { location: string; building: string; state: MissionBuildingState }) => ({
      type: 'updateBuildingState',
      payload,
    }),
  ),
}));

vi.mock('../store/slices/inventorySlice', () => ({
  removeMoney: vi.fn((amount: number) => ({ type: 'removeMoney', payload: amount })),
}));

import { acceptCraftingRequest } from './acceptCraftingRequest';
import { addQuest } from '../store/slices/questSlice';
import { updateBuildingState } from '../store/slices/locationSlice';
import { removeMoney } from '../store/slices/inventorySlice';

const mockedAddQuest = vi.mocked(addQuest);
const mockedUpdateBuildingState = vi.mocked(updateBuildingState);
const mockedRemoveMoney = vi.mocked(removeMoney);

const makeMission = (): CraftingMission => ({
  realm: 'bodyForging',
  rarity: 'mundane',
  quest: 'Test Crafting Quest',
  condition: '1',
});

const makeQuest = (overrides: Partial<Quest> = {}): Quest =>
  ({
    name: 'Test Crafting Quest',
    displayName: 'Test Crafting Quest Display',
    description: 'desc',
    category: 'craftingMission',
    rewards: [{ kind: 'favour', amount: 100 }],
    steps: [],
    ...overrides,
  }) as unknown as Quest;

const makeLocationBuilding = (accepted: CraftingMission[] = []): MissionBuildingState => ({
  kind: 'mission',
  missions: [],
  accepted: [],
  craftingMissions: [makeMission()],
  craftingAccepted: accepted,
});

describe('acceptCraftingRequest (issue #8816)', () => {
  beforeEach(() => {
    mockedAddQuest.mockClear();
    mockedUpdateBuildingState.mockClear();
    mockedRemoveMoney.mockClear();
  });

  it('dispatches addQuest with the quest name when accepting a crafting mission', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();

    acceptCraftingRequest({
      dispatch,
      mission: makeMission(),
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: makeLocationBuilding(),
      playSfx,
    });

    expect(mockedAddQuest).toHaveBeenCalledTimes(1);
    expect(mockedAddQuest).toHaveBeenCalledWith('Test Crafting Quest');
  });

  it('appends the mission to the accepted list and dispatches updateBuildingState', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const mission = makeMission();
    const building = makeLocationBuilding();

    acceptCraftingRequest({
      dispatch,
      mission,
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: building,
      playSfx,
    });

    expect(mockedUpdateBuildingState).toHaveBeenCalledTimes(1);
    const payload = mockedUpdateBuildingState.mock.calls[0][0] as {
      location: string;
      building: string;
      state: MissionBuildingState;
    };
    expect(payload.location).toBe('nineMountainSect');
    expect(payload.building).toBe('mission');
    expect(payload.state.kind).toBe('mission');
    expect(payload.state.craftingAccepted).toEqual([mission]);
  });

  it('preserves any previously accepted missions when appending the new one', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const existing: CraftingMission = {
      realm: 'qiCondensation',
      rarity: 'qitouched',
      quest: 'Already Accepted',
      condition: '1',
    };
    const building = makeLocationBuilding([existing]);
    const mission = makeMission();

    acceptCraftingRequest({
      dispatch,
      mission,
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: building,
      playSfx,
    });

    const payload = mockedUpdateBuildingState.mock.calls[0][0] as {
      state: MissionBuildingState;
    };
    expect(payload.state.craftingAccepted).toEqual([existing, mission]);
  });

  it('removes spirit stones when the quest has a cost', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const quest = makeQuest({ cost: 250 });

    acceptCraftingRequest({
      dispatch,
      mission: makeMission(),
      quest,
      locationName: 'nineMountainSect',
      locationBuilding: makeLocationBuilding(),
      playSfx,
    });

    expect(mockedRemoveMoney).toHaveBeenCalledTimes(1);
    expect(mockedRemoveMoney).toHaveBeenCalledWith(250);
  });

  it('does not remove spirit stones when the quest has no cost', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();

    acceptCraftingRequest({
      dispatch,
      mission: makeMission(),
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: makeLocationBuilding(),
      playSfx,
    });

    expect(mockedRemoveMoney).not.toHaveBeenCalled();
  });

  it('plays the Confirm sfx after accepting', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();

    acceptCraftingRequest({
      dispatch,
      mission: makeMission(),
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: makeLocationBuilding(),
      playSfx,
    });

    expect(playSfx).toHaveBeenCalledWith('Confirm');
  });

  it('does not mutate the original locationBuilding state object', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const building = makeLocationBuilding();
    const snapshot = JSON.parse(JSON.stringify(building));

    acceptCraftingRequest({
      dispatch,
      mission: makeMission(),
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: building,
      playSfx,
    });

    expect(building).toEqual(snapshot);
  });
});
