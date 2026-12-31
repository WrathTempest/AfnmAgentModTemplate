import {
  handleAttunementGemActions,
  handleEquipmentGemActions,
} from './actions/attunementGemActions';
import { modHooksRegistry } from '../../../mod/modHooks';
import { handleRelicActions } from './actions/relicActions';
import { handleCombinationActions } from './actions/combinationActions';
import { handleAttachedItemActions } from './actions/attachedItemActions';
import type { ItemKind } from '../../../types/item';

import { handleAffinityFruitActions, handleLifespanFruitActions } from './actions/fruitActions';
import {
  handleAppearancePillActions,
  handleRedistributionPillActions,
  handleConsumablePillActions,
  handleChoicePillActions,
} from './actions/pillActions';
import {
  handleClothingActions,
  handleCauldronActions,
  handleFlameActions,
  handleMountActions,
  handleArtefactActions,
  handleTalismanActions,
} from './actions/equipmentActions';
import { handleRecipeActions } from './actions/recipeActions';
import { handleElixirActions } from './actions/elixirActions';
import { handleTechniqueItemActions } from './actions/techniqueActions';
import { handleManualActions } from './actions/manualActions';
import {
  handleActionItemActions,
  handleTransportSealActions,
  handleEnchantmentActions,
} from './actions/miscActions';
import type { ItemActionContext, ItemActionHandler } from './itemAction';

const useHandlers: Partial<Record<ItemKind, ItemActionHandler[]>> = {
  misc: [handleRelicActions, handleCombinationActions],
  attunement_gem: [handleAttunementGemActions],
  fruit: [handleAffinityFruitActions, handleLifespanFruitActions],
  pill: [
    handleAppearancePillActions,
    handleRedistributionPillActions,
    handleConsumablePillActions,
    handleChoicePillActions,
  ],
  recipe: [handleRecipeActions],
  elixir: [handleElixirActions],
  technique: [handleTechniqueItemActions],
  manual: [handleManualActions],
  action: [handleActionItemActions],
  transport_seal: [handleTransportSealActions],
};

export function getInventoryUseGroups(context: ItemActionContext) {
  const groups = (useHandlers[context.item.kind] ?? []).flatMap(
    (handler) => handler(context).groups,
  );
  return groups.concat(handleAttachedItemActions(context).groups);
}

export const equipmentHandlers: Partial<Record<ItemKind, ItemActionHandler>> = {
  clothing: handleClothingActions,
  cauldron: handleCauldronActions,
  flame: handleFlameActions,
  mount: handleMountActions,
  artefact: handleArtefactActions,
  talisman: handleTalismanActions,
  enchantment: handleEnchantmentActions,
};

export const hasInventoryHandler = (kind: ItemKind) =>
  Boolean(useHandlers[kind] || equipmentHandlers[kind]);

export function getInventoryItemActions(context: ItemActionContext) {
  const equipmentGroups = [
    ...(equipmentHandlers[context.item.kind]?.(context).groups ?? []),
    ...handleEquipmentGemActions(context).groups,
  ];
  // Equipping and socketing an item do not put it in the Usable tab. A new
  // group supplied by a mod counts as a use action just like an attached action.
  const equipmentIds = new Set(equipmentGroups.map((group) => group.id));
  const groups = modHooksRegistry.applyItemActions(context.item, [
    ...equipmentGroups,
    ...getInventoryUseGroups(context),
  ]);
  return {
    groups,
    usageRestricted: context.usageRestricted,
    hasUseAction: groups.some((group) => !equipmentIds.has(group.id) && group.buttons.length > 0),
  };
}

export const hasInventoryUseAction = (context: ItemActionContext) =>
  modHooksRegistry.hasItemActionHooks(context.item.kind)
    ? getInventoryItemActions(context).hasUseAction
    : getInventoryUseGroups(context).some((group) => group.buttons.length > 0);
