import { GiftCharacterInteraction } from '../../../../types/character';
import { goldenInsightCauldronMap } from '../../../items/cauldron/goldenInsightCauldron';
import { etheriteEssence } from '../../../items/material/etheriteEssence';
import { dragoneyeGold } from '../../../items/material/gold';
import { mysticControlPillMap } from '../../../items/pills/craftingPills/controlPill';
import { mysticIntensityPillMap } from '../../../items/pills/craftingPills/intensityPill';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts3: GiftCharacterInteraction[] = [
  createGiftInteraction(dragoneyeGold.name, 5, 1),
  createGiftInteraction(etheriteEssence.name, 2, 1),
  createGiftInteraction(
    mysticIntensityPillMap.qiCondensation.name,
    2,
    1,
    mysticIntensityPillMap.coreFormation.name,
    mysticIntensityPillMap.pillarCreation.name,
  ),
  createGiftInteraction(
    mysticControlPillMap.qiCondensation.name,
    2,
    1,
    mysticControlPillMap.coreFormation.name,
    mysticControlPillMap.pillarCreation.name,
  ),
  createGiftInteraction(
    goldenInsightCauldronMap.qiCondensation.name,
    1,
    1,
    goldenInsightCauldronMap.coreFormation.name,
    goldenInsightCauldronMap.pillarCreation.name,
  ),
];
