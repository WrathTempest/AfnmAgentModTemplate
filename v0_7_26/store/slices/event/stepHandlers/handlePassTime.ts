import { RootState } from '../../..';
import { PassTimeStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

export const handlePassTime = (
  state: RootState,
  nextEvent: PassTimeStep,
  flags: Record<string, number>,
) => {
  const days = Math.floor(evalExpWithCatch(nextEvent.days, flags, 1));

  state.calendar.day = state.calendar.day + days;

  state.gameEvent.textHistory.push({
    text: t('{days} [[{days} | 1 : day | days]] pass.', { days: `<num>${days}</num>` }),
    sfx: 'Location',
  });
};
