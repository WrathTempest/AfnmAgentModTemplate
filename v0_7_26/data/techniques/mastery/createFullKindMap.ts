import { TechniqueMasteryKindMap, TechniqueMasteryRarityMap } from '../../../types';

export const createFullKindMap = (rarityMap: {
  [key: string]: TechniqueMasteryRarityMap;
}): TechniqueMasteryKindMap => {
  return {
    damage: rarityMap,
    heal: rarityMap,
    barrier: rarityMap,
    buffSelf: rarityMap,
    buffTarget: rarityMap,
    consumeSelf: rarityMap,
    convertSelf: rarityMap,
    mergeSelf: rarityMap,
    repair: rarityMap,
    temporaryHealth: rarityMap,
    cleanseToxicity: rarityMap,
    restoreDroplets: rarityMap,
    modifyBuffGroup: rarityMap,
    trigger: rarityMap,
  };
};
