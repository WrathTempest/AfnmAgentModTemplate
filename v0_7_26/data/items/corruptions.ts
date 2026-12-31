import type { ItemCorruption } from '../../types/item';
import { bloomCorruption } from '../mine/yuMai/bloomCorruption';

/** Definitions restored from corruption keys stored on item instances. */
export const corruptionMap: Record<string, ItemCorruption> = {
  [bloomCorruption.name]: bloomCorruption,
};
