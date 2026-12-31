import { RootState } from '../../..';
import { ChangeMoneyStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { formatNumber } from '../../../../util/formatNumber';
import { t } from '../../../../util/translation';
import { applyManifestationRewardBonus } from '../../../../util/manifestationBonuses';

export const handleMoney = (
  state: RootState,
  nextEvent: ChangeMoneyStep,
  flags: Record<string, number>,
) => {
  const raw = evalExpWithCatch(nextEvent.amount, flags, 1);
  const { total, bonus, name } = applyManifestationRewardBonus(state, raw);
  const moneyChange = raw > 0 ? total : raw;
  state.inventory.money += moneyChange;
  if (state.inventory.money < 0) {
    state.inventory.money = 0;
  }

  if (moneyChange < 0) {
    state.gameEvent.textHistory.push({
      text: t('You lose <num>{amount}</num> Spirit Stones.', { amount: formatNumber(moneyChange) }),
      sfx: 'Money',
      money: moneyChange,
      isRemove: true,
    });
  } else if (moneyChange > 0) {
    const suffix =
      bonus > 0
        ? t(' (+<num>{bonus}</num> from {name})', { bonus: formatNumber(bonus), name })
        : '';
    state.gameEvent.textHistory.push({
      text:
        t('You gain <num>{amount}</num> Spirit Stones.', { amount: formatNumber(moneyChange) }) +
        suffix,
      sfx: 'Money',
      money: moneyChange,
    });
    state.month.spiritStones += moneyChange;
  }
};
