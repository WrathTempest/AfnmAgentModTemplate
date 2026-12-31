import { CraftingTechniqueItem } from '../../../types/item';
import { craftingTechniques } from '../../crafting/allActions';
import { tr } from '../../../util/translation';

export const craftingTechniqueItems: CraftingTechniqueItem[] = craftingTechniques.map((e) => ({
  technique: e.name,
  kind: 'action',
  name: e.name,
  // Carry the technique's displayName through to the item so the visible
  // name (when one is set, e.g. "Strive for Completion" for "False Fusion")
  // is what shows up in the inventory and gets registered for translation.
  displayName: e.displayName,
  description: tr("The knowledge of how to perform the '{e_name}' crafting action.", {
    e_name: e.displayName ?? e.name,
  }),
  icon: e.icon,
  stacks: 1,
  rarity: 'mundane',
  realm: e.realm,
}));

export const craftingTechniqueItemsMap: Record<string, CraftingTechniqueItem> =
  craftingTechniqueItems.reduce((map, e) => {
    map[e.name] = e;
    return map;
  }, {});
