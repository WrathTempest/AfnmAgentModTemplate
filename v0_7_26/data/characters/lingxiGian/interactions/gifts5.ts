import { GiftCharacterInteraction } from '../../../../types/character';
import { goldenInsightCauldronMap } from '../../../items/cauldron/goldenInsightCauldron';
import { crushingEssenceCrystal } from '../../../items/material/pressureEssenceCrystal';
import { stillnessThorn } from '../../../items/material/stillnessThorn';
import { mysticControlPillMap } from '../../../items/pills/craftingPills/controlPill';
import { mysticIntensityPillMap } from '../../../items/pills/craftingPills/intensityPill';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts5: GiftCharacterInteraction[] = [
  createGiftInteraction(crushingEssenceCrystal.name, 2, 1),
  createGiftInteraction(stillnessThorn.name, 2, 1),
  createGiftInteraction(mysticIntensityPillMap.pillarCreation.name, 2, 1),
  createGiftInteraction(mysticControlPillMap.pillarCreation.name, 2, 1),
  createGiftInteraction(goldenInsightCauldronMap.pillarCreation.name, 1, 1),
];
