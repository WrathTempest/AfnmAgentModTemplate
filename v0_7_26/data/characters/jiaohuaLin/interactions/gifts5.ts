import { GiftCharacterInteraction } from '../../../../types/character';
import { divinePlumeEssence } from '../../../items/material/divinePlumeEssence';
import { dualisticThreadCore } from '../../../items/material/dualisticThreadCore';
import { mountainCoreStone } from '../../../items/material/mountainCoreStone';
import { resonantCrystalFragment } from '../../../items/material/resonantCrystalFragment';
import { createGiftInteraction } from '../utils/createGiftInteraction';

export const gifts5: GiftCharacterInteraction[] = [
  createGiftInteraction(divinePlumeEssence.name, 1, 1),
  createGiftInteraction(dualisticThreadCore.name, 1, 1),
  createGiftInteraction(mountainCoreStone.name, 1, 1),
  createGiftInteraction(resonantCrystalFragment.name, 1, 1),
];
