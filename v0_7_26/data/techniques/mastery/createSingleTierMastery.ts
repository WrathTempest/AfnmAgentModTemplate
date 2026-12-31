import { TechniqueMastery, TechniqueMasteryRarityMap } from '../../../types';

export const createSingleTierMastery = (mastery: TechniqueMastery): TechniqueMasteryRarityMap => {
  return {
    mundane: undefined,
    qitouched: undefined,
    empowered: undefined,
    resplendent: undefined,
    incandescent: undefined,
    transcendent: mastery,
    rarity: 'transcendent',
  };
};
