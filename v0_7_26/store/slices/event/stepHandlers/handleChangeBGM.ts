import { RootState } from '../../..';
import { MusicName } from '../../../../types';

export const handleChangeBGM = (state: RootState, bgm: MusicName) => {
  state.gameEvent.musicOverride = bgm;
};
