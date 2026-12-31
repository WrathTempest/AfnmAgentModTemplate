import { RootState } from '../../..';
import { physicalStatToName } from '../../../../types';
import { ChangePhysicalStatStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

export const handleChangePhysicalStat = (
  state: RootState,
  nextEvent: ChangePhysicalStatStep,
  flags: Record<string, number>,
) => {
  const amount = Math.floor(evalExpWithCatch(nextEvent.amount, flags, 1));
  state.player.player = { ...state.player.player };
  state.player.player.physicalStats = { ...state.player.player.physicalStats };
  state.player.player.physicalStats[nextEvent.stat] += amount;

  state.gameEvent.textHistory.push({
    text: t('{conditional_value}{amount} {physicalStatToName_nextEvent_stat}.', {
      conditional_value: amount > 0 ? '+' : '',
      amount: `<num>${amount}</num>`,
      physicalStatToName_nextEvent_stat: t(physicalStatToName[nextEvent.stat], {}, 'physicalStat'),
    }),
    sfx: 'Destiny',
  });
};
