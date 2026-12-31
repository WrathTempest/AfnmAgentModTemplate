import { GiftCharacterInteraction } from '../../../../types/character';
import {
  ragingQiCauldronMap,
  ragingQiCauldronPlusMap,
  ragingQiCauldronSMap,
} from '../../../items/cauldron/ragingQiCauldron';
import { qiteraFiber } from '../../../items/material/qiteraFiber';
import {
  craftedIntensityPillMap,
  craftedIntensityPillPlusMap,
  craftedIntensityPillSMap,
  intensityPillMap,
  mysticIntensityPillMap,
} from '../../../items/pills/craftingPills/intensityPill';
import {
  poolPillMap,
  poolPillPlusMap,
  poolPillSMap,
} from '../../../items/pills/craftingPills/poolPill';
import { piLipCraftingBonus3 } from '../piLipFlags';
import { dragoneyeGold } from '../../../items/material/gold';
import { shimmeringCopperite } from '../../../items/material/copper';
import { meridianGoldshard } from '../../../items/material/meridianGoldshard';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts3: GiftCharacterInteraction[] = [
  createGiftInteraction(
    poolPillMap.qiCondensation.name,
    3,
    1,
    1,
    piLipCraftingBonus3,
    poolPillPlusMap.qiCondensation.name,
    poolPillSMap.qiCondensation.name,
  ),
  createGiftInteraction(
    ragingQiCauldronMap.qiCondensation.name,
    1,
    1,
    1,
    piLipCraftingBonus3,
    ragingQiCauldronPlusMap.qiCondensation.name,
    ragingQiCauldronSMap.qiCondensation.name,
  ),
  createGiftInteraction(qiteraFiber.name, 5, 1),
  createGiftInteraction(
    intensityPillMap.qiCondensation.name,
    5,
    1,
    1,
    piLipCraftingBonus3,
    craftedIntensityPillMap.qiCondensation.name,
    craftedIntensityPillSMap.qiCondensation.name,
    [craftedIntensityPillPlusMap.qiCondensation.name],
    [mysticIntensityPillMap.qiCondensation.name],
  ),
  createGiftInteraction(shimmeringCopperite.name, 3, 1, 1, piLipCraftingBonus3),
  createGiftInteraction(dragoneyeGold.name, 5, 1, 1, piLipCraftingBonus3),
  createGiftInteraction(meridianGoldshard.name, 1, 1, 1, piLipCraftingBonus3),
];
