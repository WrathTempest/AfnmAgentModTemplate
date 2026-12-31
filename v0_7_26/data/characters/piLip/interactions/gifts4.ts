import { GiftCharacterInteraction } from '../../../../types/character';
import {
  ragingQiCauldronMap,
  ragingQiCauldronPlusMap,
  ragingQiCauldronSMap,
} from '../../../items/cauldron/ragingQiCauldron';
import { soulvine } from '../../../items/material/soulvine';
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
import { piLipCraftingBonus4 } from '../piLipFlags';
import { zongshiIngot } from '../../../items/material/zongshiIngot';
import { resonanceQuartz } from '../../../items/material/resonanceQuartz';
import { moonmeldDistillation } from '../../../items/material/moonmeldDistillation';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts4: GiftCharacterInteraction[] = [
  createGiftInteraction(
    poolPillMap.coreFormation.name,
    3,
    1,
    1,
    piLipCraftingBonus4,
    poolPillPlusMap.coreFormation.name,
    poolPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    ragingQiCauldronMap.coreFormation.name,
    1,
    1,
    1,
    piLipCraftingBonus4,
    ragingQiCauldronPlusMap.coreFormation.name,
    ragingQiCauldronSMap.coreFormation.name,
  ),
  createGiftInteraction(soulvine.name, 5, 1),
  createGiftInteraction(
    intensityPillMap.coreFormation.name,
    5,
    1,
    1,
    piLipCraftingBonus4,
    craftedIntensityPillMap.coreFormation.name,
    craftedIntensityPillSMap.coreFormation.name,
    [craftedIntensityPillPlusMap.coreFormation.name],
    [mysticIntensityPillMap.coreFormation.name],
  ),
  createGiftInteraction(zongshiIngot.name, 5, 1, 1, piLipCraftingBonus4),
  createGiftInteraction(resonanceQuartz.name, 5, 1, 1, piLipCraftingBonus4),
  createGiftInteraction(moonmeldDistillation.name, 5, 1, 1, piLipCraftingBonus4),
];
