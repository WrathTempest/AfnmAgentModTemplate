import { RootState } from '../../..';
import { locationMap } from '../../../../data/locations/locations';
import { UnlockLocationStep } from '../../../../types/event';
import { t } from '../../../../util/translation';

export const handleUnlockLocation = (state: RootState, nextEvent: UnlockLocationStep) => {
  const locationName = locationMap[nextEvent.location]?.displayName ?? nextEvent.location;
  state.gameEvent.textHistory.push({
    text: t('You discover the <loc>{locationName}</loc>.', { locationName }),
    sfx: 'Location',
  });
};
