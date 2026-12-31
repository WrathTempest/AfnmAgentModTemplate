import type { RootState } from '../../..';
import type { IncreasePillarSlotsStep } from '../../../../types/event';
import { evalExpWithCatch } from '../../../../util/evalExpNoFloor';
import { t } from '../../../../util/translation';
import { formatNumber } from '../../../../util/formatNumber';
import { getPillarBonusTileCount, MAX_PILLAR_BONUS_TILES } from '../../../../util/pillarTileLimits';

const PILLAR_SLOTS_FLAG = 'bonusTiles';

/**
 * Grants additional pillar tile slots and pushes the reward line into the
 * dialog. Returns void (NOT true) so the dialog stays on this step until the
 * player clicks Continue. Returning true here causes doSingleAdvance's
 * look-ahead to pull the trailing text step forward, so the gold line goes to
 * textHistory but never reaches the dialog window (issue #7364).
 */
export const handleIncreasePillarSlots = (
  state: RootState,
  _nextEvent: IncreasePillarSlotsStep,
  flags: Record<string, number>,
): void => {
  const raw = evalExpWithCatch(_nextEvent.amount, flags, 1);
  const current = state.gameData.flags[PILLAR_SLOTS_FLAG] ?? 0;
  state.gameData.flags = { ...state.gameData.flags };
  if (current >= MAX_PILLAR_BONUS_TILES) {
    state.gameData.flags[PILLAR_SLOTS_FLAG] = current;

    state.gameEvent.textHistory.push({
      text: t('<gold>The maximum size of your pillar can grow no further.</gold>'),
      sfx: 'Text',
    });
  } else if (current + raw > MAX_PILLAR_BONUS_TILES) {
    const addAmount = MAX_PILLAR_BONUS_TILES - current;
    state.gameData.flags[PILLAR_SLOTS_FLAG] = MAX_PILLAR_BONUS_TILES;

    state.gameEvent.textHistory.push({
      text: t('<gold>The maximum size of your pillar has grown by {amount}.</gold>', {
        amount: addAmount,
      }),
      sfx: 'Text',
    });
  } else {
    state.gameData.flags[PILLAR_SLOTS_FLAG] = current + raw;

    state.gameEvent.textHistory.push({
      text: t('<gold>The maximum size of your pillar has grown by {amount}.</gold>', {
        amount: raw,
      }),
      sfx: 'Text',
    });
  }

  state.gameEvent.textHistory.push({
    text: t('Bonus pillar tiles: {current} / {max}', {
      current: `<num>${formatNumber(getPillarBonusTileCount(state.gameData.flags))}</num>`,
      max: `<num>${formatNumber(MAX_PILLAR_BONUS_TILES)}</num>`,
    }),
    sfx: 'Text',
  });
};
