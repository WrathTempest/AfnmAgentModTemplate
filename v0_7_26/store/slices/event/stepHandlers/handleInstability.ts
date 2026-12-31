import { RootState } from '../../..';
import { HistoryItem } from '../../../../types/reduxState';
import { t } from '../../../../util/translation';

export const handleInstability = (state: RootState) => {
  const addEntry: HistoryItem = {
    text: '',
    sfx: 'Buff',
  };

  const current = state.expedition.instability;
  const instabilityToAdd = 7;
  let oldInstability = state.expedition.instability;
  state.expedition.instability = current + instabilityToAdd;
  if (oldInstability < 100 && state.expedition.instability > 100) {
    let diff = 100 - oldInstability;
    state.expedition.instability = 100;
    addEntry.text += t(
      `The region's instability has grown to <num>{amount}%</num>. Increased by <num>{increase}%</num>.`,
      {
        amount: state.expedition.instability,
        increase: diff,
      },
    );
    state.gameEvent.textHistory.push(addEntry);
  } else if (state.expedition.instability > 100) {
    state.expedition.instability = 100;
    addEntry.text += t(`The region's instability can grow no further.`);
    state.gameEvent.textHistory.push(addEntry);
  } else {
    addEntry.text += t(
      `The region's instability has grown to <num>{amount}%</num>. Increased by <num>{increase}%</num>.`,
      {
        amount: state.expedition.instability,
        increase: instabilityToAdd > 0 ? instabilityToAdd : 1,
      },
    );
    state.gameEvent.textHistory.push(addEntry);
  }
  return false;
};
