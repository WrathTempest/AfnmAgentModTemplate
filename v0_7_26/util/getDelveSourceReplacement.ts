import { getFullItem } from './getFullItem';
import { getQitherSourcePower } from './getQitherSourcePower';

/** The item + power to re-insert into a delve source slot after a successful run. */
export interface DelveSourceReplacement {
  itemName: string;
  power: number;
}

/**
 * Work out which source, if any, should be automatically inserted after a delve completes.
 *
 * Returns the replacement source when the player still owns at least one copy of the source
 * they just spent. Returns undefined when no source was consumed, the player has no spare
 * copy, or the item is no longer a valid qither source.
 */
export const getDelveSourceReplacement = (params: {
  consumedSourceItem: string | undefined;
  inventoryItems: { name: string; stacks: number }[];
}): DelveSourceReplacement | undefined => {
  const { consumedSourceItem, inventoryItems } = params;
  if (!consumedSourceItem) return undefined;

  const owned = inventoryItems.find((i) => i.name === consumedSourceItem);
  if (!owned || owned.stacks <= 0) return undefined;

  // A non-source item (or an unknown name resolving to the fallback item) emits no
  // qither power, so it is never a valid replacement.
  const power = getQitherSourcePower(getFullItem({ name: consumedSourceItem }));
  if (power <= 0) return undefined;

  return { itemName: consumedSourceItem, power };
};
