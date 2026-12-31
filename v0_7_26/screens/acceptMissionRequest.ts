import { addQuest } from '../store/slices/questSlice';
import { updateBuildingState } from '../store/slices/locationSlice';
import { setFlag } from '../store/slices/gameDataSlice';
import { eighthMountainUnlocked } from '../data/flags/unlockFlags';
import type { SoundEffectName } from '../types/audio';
import type { MissionBuildingState, SectMission } from '../types/location';
import type { Quest } from '../types/quest';
import type { AppDispatch } from '../store';
import type { TutorialState } from '../types/reduxState';
import { acceptMissionButton, ratascarMission } from '../data/tutorial/tutorialIds';
import { acceptGuidanceQuest } from './discipleGuidance/guidanceMission';

export interface AcceptMissionRequestArgs {
  dispatch: AppDispatch;
  mission: SectMission;
  quest: Quest;
  locationName: string;
  locationBuilding: MissionBuildingState;
  deadlineMonths?: number;
  playSfx: (sfx: SoundEffectName) => void;
}

/**
 * Accept a sect mission directly, without going through the mission detail
 * dialog. Used by `MissionHallScreen.MissionCard` to implement Ctrl+Click
 * accept (mirroring the market's Ctrl+Click "Buy" behavior), and shared with
 * the dialog's "Accept" button so both paths dispatch the same actions.
 */
export const acceptMissionRequest = (args: AcceptMissionRequestArgs): void => {
  const { dispatch, mission, quest, locationName, locationBuilding, deadlineMonths, playSfx } =
    args;

  if (mission.missionType === 'slipGuidance') {
    if (!dispatch(acceptGuidanceQuest(mission, deadlineMonths ?? 3))) return;
  } else {
    dispatch(addQuest(quest.name, { deadlineMonths }));
  }

  if (mission.missionType === 'slipCombat') {
    dispatch(setFlag({ flag: eighthMountainUnlocked, value: 1 }));
  }

  const newState: MissionBuildingState = {
    ...locationBuilding,
    accepted: [...locationBuilding.accepted, mission],
  };
  dispatch(
    updateBuildingState({
      location: locationName,
      building: 'mission',
      state: newState,
    }),
  );

  playSfx('Confirm');
};

/**
 * Returns true when the current tutorial step is one of the mission-accept
 * flow steps (the "click the mission card" or "click the Accept button"
 * step in `missionHallTutorial`). While this is true the Ctrl+Click shortcut
 * on a mission card must be disabled, otherwise the shortcut would accept
 * the mission without opening the detail dialog and advance the tutorial
 * past the "click the Accept button" step the player has not actually
 * performed, leaving them without a tutorial pointer and effectively
 * softlocked.
 */
export const isMissionAcceptTutorialStep = (tutorial: TutorialState | undefined): boolean => {
  if (!tutorial?.currentTutorial) return false;
  const step = tutorial.currentTutorial.steps[tutorial.currentStep];
  if (!step || step.kind !== 'click') return false;
  return step.elementId === ratascarMission || step.elementId === acceptMissionButton;
};
