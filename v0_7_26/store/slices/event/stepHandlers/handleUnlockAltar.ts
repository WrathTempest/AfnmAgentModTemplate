import { RootState } from '../../..';
import { t } from '../../../../util/translation';

export const handleUnlockAltar = (state: RootState) => {
  state.gameEvent.textHistory.push({
    text: t('You discover a <loc>Compression Altar</loc>.'),
    sfx: 'Location',
  });
};
