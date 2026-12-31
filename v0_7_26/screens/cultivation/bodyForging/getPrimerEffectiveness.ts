import {
  fleshIncinerationPill,
  fleshMoldingPill,
} from '../../../data/items/breakthrough/bodyForgingPill';
import { BreakthroughItem } from '../../../types';

export function getPrimerEffectiveness(item: BreakthroughItem) {
  if (item.name === fleshMoldingPill.name) {
    return 1;
  } else if (item.name === fleshIncinerationPill.name) {
    return 2;
  } else {
    return 3;
  }
}
