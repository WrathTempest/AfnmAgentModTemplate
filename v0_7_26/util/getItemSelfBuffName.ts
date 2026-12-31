import { getFullItem } from './getFullItem';

/**
 * Returns the name of the first `buffSelf` effect on an item, used to resolve
 * the auto-use `(This Effect)` self-reference to a concrete buff name at
 * evaluation time. Returns undefined when the item has no self-buff (e.g. a
 * pure heal pill) so the condition falls through as never-true.
 */
export const getItemSelfBuffName = (itemName: string): string | undefined => {
  const fullItem = getFullItem({ name: itemName });
  if (!fullItem || !('effects' in fullItem) || !Array.isArray(fullItem.effects)) return undefined;
  for (const effect of fullItem.effects) {
    if (effect.kind === 'buffSelf') {
      const buff = (effect as { buff?: { name?: string } }).buff;
      if (typeof buff?.name === 'string') return buff.name;
    }
  }
  return undefined;
};
