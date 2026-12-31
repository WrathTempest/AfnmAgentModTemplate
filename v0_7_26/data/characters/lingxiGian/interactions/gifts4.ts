import { GiftCharacterInteraction } from '../../../../types/character';
import { reclamationCauldronMap } from '../../../items/cauldron/reclamationCauldron';
import { gravitysilk } from '../../../items/material/gravitySilk';
import { pressureEssenceCrystal } from '../../../items/material/pressureEssenceCrystal';
import { mysticControlPillMap } from '../../../items/pills/craftingPills/controlPill';
import { mysticIntensityPillMap } from '../../../items/pills/craftingPills/intensityPill';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts4: GiftCharacterInteraction[] = [
  createGiftInteraction(pressureEssenceCrystal.name, 2, 1),
  createGiftInteraction(gravitysilk.name, 2, 1),
  createGiftInteraction(
    mysticIntensityPillMap.coreFormation.name,
    2,
    1,
    undefined,
    mysticIntensityPillMap.pillarCreation.name,
  ),
  createGiftInteraction(
    mysticControlPillMap.coreFormation.name,
    2,
    1,
    undefined,
    mysticControlPillMap.pillarCreation.name,
  ),
  createGiftInteraction(
    reclamationCauldronMap.coreFormation.name,
    1,
    1,
    undefined,
    reclamationCauldronMap.pillarCreation.name,
  ),
];
