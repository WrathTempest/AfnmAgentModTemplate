import { isEqual } from 'lodash';
import { CraftingBuff } from '../../types/craftingBuff';

export function BuffComparer(
  prevProps: { buffs: CraftingBuff[] },
  nextProps: { buffs: CraftingBuff[] },
): boolean {
  return isEqual(prevProps.buffs, nextProps.buffs);
}
