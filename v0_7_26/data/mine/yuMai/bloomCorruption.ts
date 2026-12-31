import { ItemCorruption } from '../../../types';
import { bloomSaturation } from './bloomSaturation';

export const bloomCorruption: ItemCorruption = {
  name: 'Bloom Corruption',
  debuff: bloomSaturation,
  threshold: 9,
  countPerCombat: 1,
  countPerCraft: 1,
};
