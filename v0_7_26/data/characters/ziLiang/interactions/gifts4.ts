import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { GiftCharacterInteraction } from '../../../../types/character';
import {
  healingPillMap,
  healingPillPlusMap,
  healingPillSMap,
} from '../../../items/pills/combatPills/healingPill';
import {
  ironskinPillMap,
  ironskinPillPlusMap,
  ironskinPillSMap,
} from '../../../items/pills/combatPills/ironskinPill';
import {
  regenPillMap,
  regenPillPlusMap,
  regenPillSMap,
} from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';

export const gifts4: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillMap.coreFormation.name,
    10,
    1,
    healingPillPlusMap.coreFormation.name,
    healingPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    regenPillMap.coreFormation.name,
    10,
    1,
    regenPillPlusMap.coreFormation.name,
    regenPillSMap.coreFormation.name,
  ),
  createGiftInteraction(
    ironskinPillMap.coreFormation.name,
    10,
    1,
    ironskinPillPlusMap.coreFormation.name,
    ironskinPillSMap.coreFormation.name,
  ),
  createGiftInteraction(recuperationPillMap.coreFormation.name, 10, 1),
  createGiftInteraction(condensedQiElixirMap.coreFormation.name, 3, 1),
];
