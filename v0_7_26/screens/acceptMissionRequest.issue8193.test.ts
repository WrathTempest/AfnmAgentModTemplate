/**
 * Reproduces the bug from issue #8193:
 *   "Would be nice if Ctrl+Click actually accepts the Mission"
 *
 * MissionHallScreen renders a `MissionCard` for each available sect mission.
 * A normal left-click on the card opens the mission detail dialog, where the
 * player clicks an "Accept" button to accept the mission. The bug is that
 * Ctrl+Click does nothing the player would expect: the dialog still opens,
 * the mission is not accepted.
 *
 * The reference behavior the player cites is the market's "Buy" button, where
 * Ctrl+Click (or right-click) on a multi-stack item instantly moves the full
 * stack to the shopping list without any quantity prompt.
 *
 * The fix is to detect Ctrl+Click on the mission card and accept the mission
 * directly, without opening the detail dialog. The accepting logic is
 * extracted into a pure helper (`acceptMissionRequest`) that this test
 * covers.
 *
 * Before the fix, this test file would fail to import `acceptMissionRequest`
 * because the helper does not exist yet. After the fix the helper exists and
 * dispatches the same actions as the existing "Accept" button in the detail
 * dialog, so a Ctrl+Click on a mission card in `MissionHallScreen.tsx` can
 * reuse it to accept the mission directly.
 *
 * Review follow-up: while the mission-hall tutorial is on the
 * "click the mission card" step (`ratascarMission`) or the "click the Accept
 * button" step (`acceptMissionButton`), the Ctrl+Click shortcut must be
 * disabled so the player follows the tutorial flow and does not softlock
 * themselves by skipping the dialog. The guard is `isMissionAcceptTutorialStep`
 * in `acceptMissionRequest.ts` and is covered by the second describe block
 * below.
 */

import { describe, it, expect, vi, beforeEach } from 'vitest';
import type { SectMission, MissionBuildingState } from '../types/location';
import type { Quest } from '../types/quest';
import type { TutorialState } from '../types/reduxState';
import type { Tutorial, TutorialStep } from '../types/tutorial';

// Mock the redux slice actions so the test does not need a real store. Each
// mock returns a tagged action object that the test can assert against.
vi.mock('../store/slices/questSlice', () => ({
  addQuest: vi.fn((name: string, options?: { deadlineMonths?: number }) => ({
    type: 'addQuest',
    payload: { name, deadlineMonths: options?.deadlineMonths },
  })),
}));

vi.mock('../store/slices/locationSlice', () => ({
  updateBuildingState: vi.fn((payload: { location: string; building: string; state: MissionBuildingState }) => ({
    type: 'updateBuildingState',
    payload,
  })),
}));

import { acceptMissionRequest, isMissionAcceptTutorialStep } from './acceptMissionRequest';
import { addQuest } from '../store/slices/questSlice';
import { updateBuildingState } from '../store/slices/locationSlice';

const mockedAddQuest = vi.mocked(addQuest);
const mockedUpdateBuildingState = vi.mocked(updateBuildingState);

const makeMission = (): SectMission => ({
  realm: 'bodyForging',
  rarity: 'mundane',
  quest: 'Test Quest',
  condition: '1',
});

const makeQuest = (): Quest =>
  ({
    name: 'Test Quest',
    displayName: 'Test Quest Display',
    description: 'desc',
    category: 'missionHall',
    rewards: [{ kind: 'favour', amount: 100 }],
    steps: [],
  }) as unknown as Quest;

const makeLocationBuilding = (accepted: SectMission[] = []): MissionBuildingState => ({
  kind: 'mission',
  missions: [makeMission()],
  accepted,
});

describe('acceptMissionRequest (issue #8193)', () => {
  beforeEach(() => {
    mockedAddQuest.mockClear();
    mockedUpdateBuildingState.mockClear();
  });

  it('dispatches addQuest with the quest name when accepting a mission', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();

    acceptMissionRequest({
      dispatch,
      mission: makeMission(),
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: makeLocationBuilding(),
      playSfx,
    });

    expect(mockedAddQuest).toHaveBeenCalledTimes(1);
    expect(mockedAddQuest).toHaveBeenCalledWith('Test Quest', { deadlineMonths: undefined });
  });

  it('appends the mission to the accepted list and dispatches updateBuildingState', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const mission = makeMission();
    const building = makeLocationBuilding();

    acceptMissionRequest({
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
    expect(payload.state.accepted).toEqual([mission]);
  });

  it('preserves any previously accepted missions when appending the new one', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();
    const existing: SectMission = {
      realm: 'qiCondensation',
      rarity: 'qitouched',
      quest: 'Already Accepted',
      condition: '1',
    };
    const building = makeLocationBuilding([existing]);
    const mission = makeMission();

    acceptMissionRequest({
      dispatch,
      mission,
      quest: makeQuest(),
      locationName: 'nineMountainSect',
      locationBuilding: building,
      playSfx,
    });

    const payload = mockedUpdateBuildingState.mock.calls[0][0] as {
      location: string;
      building: string;
      state: MissionBuildingState;
    };
    expect(payload.state.accepted).toEqual([existing, mission]);
  });

  it('plays the Confirm sfx after accepting', () => {
    const dispatch = vi.fn();
    const playSfx = vi.fn();

    acceptMissionRequest({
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

    acceptMissionRequest({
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

/**
 * Covers the tutorial-aware guard that prevents the Ctrl+Click shortcut from
 * accepting a mission while the mission-hall tutorial is on the
 * `ratascarMission` or `acceptMissionButton` step. Disabling the shortcut
 * here is what stops the player from bypassing the dialog and softlocking
 * the tutorial (the dialog never opens, so the "click the Accept button"
 * tutorial pointer has nothing to land on).
 */
describe('isMissionAcceptTutorialStep (review follow-up to issue #8193)', () => {
  const makeTutorial = (
    steps: TutorialStep[],
    currentStep: number,
  ): TutorialState => {
    const tutorial: Tutorial = {
      name: 'missionHallTutorial',
      steps,
    };
    return {
      currentTutorial: tutorial,
      currentStep,
    };
  };

  it('returns false when no tutorial is active', () => {
    const state: TutorialState = { currentStep: 0 };
    expect(isMissionAcceptTutorialStep(state)).toBe(false);
  });

  it('returns false when the current tutorial has no currentTutorial set', () => {
    const state: TutorialState = { currentStep: 0, currentTutorial: undefined };
    expect(isMissionAcceptTutorialStep(state)).toBe(false);
  });

  it('returns true when the current step targets the ratascar mission card', () => {
    const state = makeTutorial(
      [
        { kind: 'click', elementId: 'someOtherStep' },
        { kind: 'click', elementId: 'ratascarMission' },
        { kind: 'click', elementId: 'acceptMissionButton' },
      ],
      1,
    );
    expect(isMissionAcceptTutorialStep(state)).toBe(true);
  });

  it('returns true when the current step targets the Accept button', () => {
    const state = makeTutorial(
      [
        { kind: 'click', elementId: 'someOtherStep' },
        { kind: 'click', elementId: 'ratascarMission' },
        { kind: 'click', elementId: 'acceptMissionButton' },
      ],
      2,
    );
    expect(isMissionAcceptTutorialStep(state)).toBe(true);
  });

  it('returns false for a tutorial step that does not involve accepting a mission', () => {
    const state = makeTutorial(
      [
        { kind: 'click', elementId: 'unrelatedElementA' },
        { kind: 'general', description: 'just a description' },
        { kind: 'click', elementId: 'unrelatedElementB' },
      ],
      0,
    );
    expect(isMissionAcceptTutorialStep(state)).toBe(false);
  });

  it('returns false when the current step is past the mission-accept flow', () => {
    const state = makeTutorial(
      [
        { kind: 'click', elementId: 'ratascarMission' },
        { kind: 'click', elementId: 'acceptMissionButton' },
        { kind: 'click', elementId: 'questButton' },
      ],
      2,
    );
    expect(isMissionAcceptTutorialStep(state)).toBe(false);
  });

  it('returns false for describe / general / wait steps even on the same elementIds', () => {
    // The guard should only block on the actual interactive click step. If
    // a future tutorial places a 'describe' or 'wait' step with one of
    // these elementIds, the Ctrl+Click shortcut is still safe to use.
    const describeState = makeTutorial(
      [{ kind: 'describe', elementId: 'ratascarMission', description: 'desc' }],
      0,
    );
    expect(isMissionAcceptTutorialStep(describeState)).toBe(false);

    const waitState = makeTutorial(
      [{ kind: 'wait', elementId: 'acceptMissionButton' }],
      0,
    );
    expect(isMissionAcceptTutorialStep(waitState)).toBe(false);
  });

  it('returns false when the current step index is out of range', () => {
    const state = makeTutorial(
      [{ kind: 'click', elementId: 'ratascarMission' }],
      5,
    );
    expect(isMissionAcceptTutorialStep(state)).toBe(false);
  });
});
