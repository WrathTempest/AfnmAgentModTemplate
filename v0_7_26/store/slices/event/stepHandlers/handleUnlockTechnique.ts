import { RootState } from '../../..';
import { techniqueMap } from '../../../../data/techniques/techniques';
import { UnlockTechniqueStep } from '../../../../types/event';
import { t } from '../../../../util/translation';

export const handleUnlockTechnique = (
  state: RootState,
  nextEvent: UnlockTechniqueStep,
): boolean => {
  if (state.player.player.knownTechniques.find((e) => e.name === nextEvent.technique)) {
    return true;
  }

  state.player.player = { ...state.player.player };
  state.player.player.knownTechniques = [
    ...state.player.player.knownTechniques,
    {
      name: nextEvent.technique,
    },
  ];
  state.gameEvent.textHistory.push({
    text: t('You learn <gold>{technique}</gold>.', {
      technique:
        techniqueMap[nextEvent.technique]?.displayName ??
        techniqueMap[nextEvent.technique]?.name ??
        nextEvent.technique,
    }),
    technique: nextEvent.technique,
    sfx: 'Destiny',
  });

  return false;
};
