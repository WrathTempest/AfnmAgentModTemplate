import { RootState } from '../../..';
import { socialStatToName } from '../../../../types';
import { ChangeSocialStatStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';

export const handleChangeSocialStat = (
  state: RootState,
  nextEvent: ChangeSocialStatStep,
  flags: Record<string, number>,
) => {
  const amount = Math.floor(evalExpWithCatch(nextEvent.amount, flags, 1));
  state.player.player = { ...state.player.player };
  state.player.player.socialStats = { ...state.player.player.socialStats };
  state.player.player.socialStats[nextEvent.stat] += amount;

  state.gameEvent.textHistory.push({
    text: t('{conditional_value}{amount} {socialStatToName_nextEvent_stat}.', {
      conditional_value: amount > 0 ? '+' : '',
      amount: `<num>${amount}</num>`,
      socialStatToName_nextEvent_stat: t(socialStatToName[nextEvent.stat], {}, 'socialStat'),
    }),
    sfx: 'Destiny',
  });
};
