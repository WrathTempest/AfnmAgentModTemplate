import { Buff } from '../../types/buff';
import { buffsEqual } from './buffsEqual';

export function BuffComparer(prevProps: { buffs: Buff[] }, nextProps: { buffs: Buff[] }): boolean {
  return buffsEqual(prevProps.buffs, nextProps.buffs);
}
