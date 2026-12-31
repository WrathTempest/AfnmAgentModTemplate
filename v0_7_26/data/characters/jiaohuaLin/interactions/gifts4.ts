import { GiftCharacterInteraction } from '../../../../types/character';
import { arcWisp } from '../../../items/material/arcWisp';
import { aureateCore } from '../../../items/material/aureateCore';
import { constructCore } from '../../../items/material/constructCore';
import { dualityShard } from '../../../items/material/dualityShard';
import { fluxForgedEssence } from '../../../items/material/fluxForgedEssence';
import { petalOfDevastation } from '../../../items/material/petalOfDevastation';
import { sanguineCrystal } from '../../../items/material/sanguineCrystal';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts4: GiftCharacterInteraction[] = [
  createGiftInteraction(aureateCore.name, 1, 1),
  createGiftInteraction(sanguineCrystal.name, 1, 1),
  createGiftInteraction(constructCore.name, 1, 1),
  createGiftInteraction(arcWisp.name, 1, 1),
  createGiftInteraction(dualityShard.name, 1, 1),
  createGiftInteraction(fluxForgedEssence.name, 1, 1),
  createGiftInteraction(petalOfDevastation.name, 1, 1),
];
