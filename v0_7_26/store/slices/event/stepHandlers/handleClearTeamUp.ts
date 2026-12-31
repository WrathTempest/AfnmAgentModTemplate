import { RootState } from '../../..';

export const handleClearTeamUp = (state: RootState): boolean => {
  state.gameEvent.teamUpOverride = undefined;
  return true;
};
