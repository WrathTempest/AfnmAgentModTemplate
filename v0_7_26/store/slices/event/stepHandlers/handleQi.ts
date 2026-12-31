import { RootState } from '../../..';
import { QiStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { formatNumber } from '../../../../util/formatNumber';
import { t } from '../../../../util/translation';
import { attemptAddQi } from '../../../../util/getMaxQi';
import { getQiAbsorptionMultiplier } from '../../../../util/getQiAbsorptionMultiplier';

export const handleQi = (state: RootState, nextEvent: QiStep, flags: Record<string, number>) => {
  const rawQiChange = evalExpWithCatch(nextEvent.amount, flags, 1);
  const qiChange =
    rawQiChange > 0
      ? Math.floor(rawQiChange * getQiAbsorptionMultiplier(state.player.player, state.breakthrough))
      : rawQiChange;
  state.player.player = { ...state.player.player };

  if (qiChange > 0) {
    const qiChangeResult = attemptAddQi(qiChange, state.player.player);

    state.month.qi += qiChangeResult.added;
    if (qiChangeResult.lost > 0) {
      state.month.eventQiOverflow = (state.month.eventQiOverflow ?? 0) + qiChangeResult.lost;
    }

    state.gameEvent.textHistory.push({
      text:
        qiChangeResult.lost > 0
          ? t('You absorb <num>{amount}</num> qi ({lost} overflowed).', {
              amount: formatNumber(qiChangeResult.added),
              lost: formatNumber(qiChangeResult.lost),
            })
          : t('You absorb <num>{amount}</num> qi.', {
              amount: formatNumber(qiChangeResult.added),
            }),
      sfx: 'Qi',
      qi: qiChangeResult.added,
    });
  } else {
    state.player.player.qi = Math.max(0, state.player.player.qi + qiChange);

    state.gameEvent.textHistory.push({
      text: t('You lose <num>{amount}</num> qi.', { amount: formatNumber(qiChange) }),
      sfx: 'Qi',
      qi: qiChange,
      isRemove: true,
    });
  }
};
