import { addQuest } from '../store/slices/questSlice';
import { updateBuildingState } from '../store/slices/locationSlice';
import { removeMoney } from '../store/slices/inventorySlice';
import type { SoundEffectName } from '../types/audio';
import type { MissionBuildingState, CraftingMission } from '../types/location';
import type { Quest } from '../types/quest';
import type { AppDispatch } from '../store';

export interface AcceptCraftingRequestArgs {
  dispatch: AppDispatch;
  mission: CraftingMission;
  quest: Quest;
  locationName: string;
  locationBuilding: MissionBuildingState;
  playSfx: (sfx: SoundEffectName) => void;
}

/**
 * Accept a sect crafting mission directly, without going through the crafting
 * detail dialog. Used by `CraftingMissionCards.CraftingMissionCard` to implement
 * Ctrl+Click accept (mirroring the mission-hall's Ctrl+Click accept behaviour
 * from issue #8193 and the market's Ctrl+Click "Buy" behaviour), and shared
 * with the dialog's "Accept" button so both paths dispatch the same actions.
 */
export const acceptCraftingRequest = (args: AcceptCraftingRequestArgs): void => {
  const { dispatch, mission, quest, locationName, locationBuilding, playSfx } = args;

  if (quest.cost) {
    dispatch(removeMoney(quest.cost));
  }

  dispatch(addQuest(quest.name));

  const newState: MissionBuildingState = {
    ...locationBuilding,
    craftingAccepted: [...(locationBuilding.craftingAccepted ?? []), mission],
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
