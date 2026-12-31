import { RootState } from '../../..';

export const handleClearChangeBGM = (state: RootState) => {
  state.gameEvent.musicOverride = undefined;
};
