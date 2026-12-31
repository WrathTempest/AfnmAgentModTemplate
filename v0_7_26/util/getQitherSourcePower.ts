import { Item } from '../types/item';

/** The source power a pillar-shard source grants when inserted into a delve: the qither
 *  it emits (the largest of its output directions). Returns 0 for any item that is not a
 *  source shard (routing/portal shards and non-shards emit nothing). */
export const getQitherSourcePower = (item: Item): number => {
  if (item.kind !== 'pillar_shard' || item.inputs || item.portal || !item.output) return 0;
  const { left, top, right, bottom } = item.output;
  return Math.max(left, top, right, bottom);
};

/** Whether an item can be inserted into a delve source slot. */
export const isQitherSource = (item: Item): boolean =>
  item.realm === 'lifeFlourishing' && getQitherSourcePower(item) > 0;
