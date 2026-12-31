import { RootState } from '../../..';
import { craftingTechniqueMap } from '../../../../data/crafting/allActions';
import { UnlockCraftingTechniqueStep } from '../../../../types/event';
import { getCraftingLoadoutLength } from '../../../../util/getCraftingLoadoutLength';
import { t } from '../../../../util/translation';

export const handleUnlockCraftingTechnique = (
  state: RootState,
  nextEvent: UnlockCraftingTechniqueStep,
): boolean => {
  if (
    state.player.player.craftingTechniques.some((e) => e.technique === nextEvent.craftingTechnique)
  ) {
    return true;
  }

  state.player.player = { ...state.player.player };
  state.player.player.craftingTechniques = [
    ...state.player.player.craftingTechniques,
    { technique: nextEvent.craftingTechnique },
  ];
  if (
    state.player.player.craftingLoadout.length <
    getCraftingLoadoutLength(state.player.player.realm, state.player.player.socialStats.craftskill)
  ) {
    state.player.player.craftingLoadout = [
      ...state.player.player.craftingLoadout,
      nextEvent.craftingTechnique,
    ];
  }
  state.gameEvent.textHistory.push({
    text: t('You learn <gold>{craftingTechnique}</gold>.', {
      craftingTechnique:
        craftingTechniqueMap[nextEvent.craftingTechnique]?.displayName ??
        craftingTechniqueMap[nextEvent.craftingTechnique]?.name ??
        nextEvent.craftingTechnique,
    }),
    craftingTechnique: nextEvent.craftingTechnique,
    sfx: 'Destiny',
  });

  return false;
};
