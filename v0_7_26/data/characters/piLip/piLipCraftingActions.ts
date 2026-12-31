import { tentativeFusion } from '../../crafting/completionActions';
import { conditionActions } from '../../crafting/conditionActions';
import { focusActions } from '../../crafting/focusActions';
import { forgelordActions } from '../../crafting/forgelordActions';
import { newGameActions } from '../../crafting/newGameActions';
import { waitAction } from '../../crafting/waitAction';

export const piLipCraftingActions = [...conditionActions, ...focusActions, tentativeFusion];
export const piLipKnownActions = new Set([
  ...piLipCraftingActions.map((e) => e.name),
  ...newGameActions.map((e) => e.name),
  ...forgelordActions.map((e) => e.name),
  waitAction.name,
]);
