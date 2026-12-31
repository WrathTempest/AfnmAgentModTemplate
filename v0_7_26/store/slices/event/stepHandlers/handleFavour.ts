import { RootState } from '../../..';
import { ChangeFavourStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { formatNumber } from '../../../../util/formatNumber';
import { t } from '../../../../util/translation';
import { applyManifestationRewardBonus } from '../../../../util/manifestationBonuses';

export const handleFavour = (
  state: RootState,
  nextEvent: ChangeFavourStep,
  flags: Record<string, number>,
) => {
  const raw = evalExpWithCatch(nextEvent.amount, flags, 1);
  const { total, bonus, name } = applyManifestationRewardBonus(state, raw);
  const favourChange = raw > 0 ? total : raw;
  state.inventory.favour += favourChange;
  if (state.inventory.favour < 0) {
    state.inventory.favour = 0;
  }

  if (favourChange < 0) {
    state.gameEvent.textHistory.push({
      text: t('You lose <num>{amount}</num> Sect Favour.', { amount: formatNumber(favourChange) }),
      sfx: 'Favour',
      favour: favourChange,
      isRemove: true,
    });
  } else if (favourChange > 0) {
    const suffix =
      bonus > 0
        ? t(' (+<num>{bonus}</num> from {name})', { bonus: formatNumber(bonus), name })
        : '';
    state.gameEvent.textHistory.push({
      text:
        t('You gain <num>{amount}</num> Sect Favour.', { amount: formatNumber(favourChange) }) +
        suffix,
      sfx: 'Favour',
      favour: favourChange,
    });
    state.month.sectFavour += favourChange;
  }
};
