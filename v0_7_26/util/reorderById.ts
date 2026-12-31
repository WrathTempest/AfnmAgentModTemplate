/** Move the entry with the given id one step up or down in the list, returning a new
 *  array. Returns the original list unchanged when the id is missing or the move would
 *  fall off either end. Shared by every stored-layout/loadout reorder reducer. */
export const reorderById = <T extends { id?: string }>(
  list: T[] | undefined,
  id: string,
  direction: 'up' | 'down',
): T[] | undefined => {
  if (!list) return list;

  const newList = [...list];
  const currentIndex = newList.findIndex((e) => e.id === id);
  if (currentIndex === -1) {
    return list;
  }

  const targetIndex = direction === 'up' ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= newList.length) {
    return list;
  }

  const [item] = newList.splice(currentIndex, 1);
  newList.splice(targetIndex, 0, item);
  return newList;
};
