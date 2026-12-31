import { RootState } from '../../..';
import { t } from '../../../../util/translation';

export const handleCompressCore = (state: RootState) => {
  state.breakthrough.coreFormation = {
    ...(state.breakthrough.coreFormation ?? {}),
  };
  state.breakthrough.coreFormation.compressions =
    (state.breakthrough.coreFormation.compressions ?? 0) + 1;

  // House-room altars are tracked by house name so building one in every house
  // grants a separate breakthrough bonus; world altars are tracked by location.
  const altarKey = state.house.activeAltarHouse ?? state.location.current;
  const beaten = state.breakthrough.coreFormation.beatenAltars ?? [];
  if (altarKey && !beaten.includes(altarKey)) {
    state.breakthrough.coreFormation.beatenAltars = [...beaten, altarKey];
  } else {
    state.breakthrough.coreFormation.beatenAltars = beaten;
  }

  state.gameEvent.textHistory.push({
    text: t(`<i><gold>Core compressed</gold></i>`),
    sfx: 'Qi',
  });
};
