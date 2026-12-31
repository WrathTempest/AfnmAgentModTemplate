import { RootState } from '../../..';
import { AddManualStep, ManualItem } from '../../../../types';
import { t } from '../../../../util/translation';
import { getFullItem } from '../../../../util/getFullItem';
import { manualsMap } from '../../../../data/manuals/manuals';

export const handleAddManual = (state: RootState, nextEvent: AddManualStep) => {
  state.player = { ...state.player };
  state.player.knownManuals = [...state.player.knownManuals];
  state.player.player = { ...state.player.player };
  state.player.player.knownTechniques = [...state.player.player.knownTechniques];
  const newManual = nextEvent.manual;
  const actualManual = getFullItem({ name: newManual }) as ManualItem;
  const existing = state.player.knownManuals.find((e) => e.name === newManual);
  if (existing) {
    return true;
  } else {
    state.player.knownManuals = [...state.player.knownManuals, { name: newManual }];

    const stances = actualManual.style.stances;
    const techniques: string[] = [];

    for (const stance of stances) {
      const techniquesToAdd = stance.stance;
      for (const technique of techniquesToAdd) {
        if (!techniques.includes(technique)) {
          techniques.push(technique);
        }
      }
    }

    for (const technique of techniques) {
      if (state.player.player.knownTechniques.find((e) => e.name === technique)) {
        continue;
      }
      state.player.player.knownTechniques = [
        ...state.player.player.knownTechniques,
        {
          name: technique,
        },
      ];
    }

    state.gameEvent.textHistory.push({
      text: t('You acquired <gold>{manual}</gold>.', {
        manual:
          manualsMap[nextEvent.manual]?.displayName ??
          manualsMap[nextEvent.manual]?.name ??
          nextEvent.manual,
      }),
      manual: nextEvent.manual,
      sfx: 'Learn',
    });
    return false;
  }
};
