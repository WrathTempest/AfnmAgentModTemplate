import { craftingTechniques } from '../../crafting/allActions';
import { buffActions } from '../../crafting/buffActions';

export const lingxiGianCraftingActions = [...buffActions];
export const lingxiGianKnownActions = new Set([
  ...lingxiGianCraftingActions,
  ...craftingTechniques
    .filter((e) => e.realm === 'bodyForging' || e.realm === 'meridianOpening')
    .map((e) => e.name),
]);
