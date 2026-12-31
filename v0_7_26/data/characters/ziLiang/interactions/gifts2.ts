import { recuperationPillMap } from '../../../items/pills/recuperationPill';
import { GiftCharacterInteraction } from '../../../../types/character';
import { healingPillMap, healingPillPlusMap } from '../../../items/pills/combatPills/healingPill';
import {
  ironskinPillMap,
  ironskinPillPlusMap,
} from '../../../items/pills/combatPills/ironskinPill';
import { regenPillMap, regenPillPlusMap } from '../../../items/pills/combatPills/regenPill';
import { createGiftInteraction } from '../util/createGiftInteraction';
import { condensedQiElixirMap } from '../../../items/elixir/condensedQiElixir';

export const gifts2: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillMap.meridianOpening.name,
    10,
    1,
    healingPillPlusMap.meridianOpening.name,
  ),
  createGiftInteraction(
    regenPillMap.meridianOpening.name,
    10,
    1,
    regenPillPlusMap.meridianOpening.name,
  ),
  createGiftInteraction(
    ironskinPillMap.meridianOpening.name,
    10,
    1,
    ironskinPillPlusMap.meridianOpening.name,
  ),
  createGiftInteraction(recuperationPillMap.meridianOpening.name, 10, 1),
  createGiftInteraction(condensedQiElixirMap.meridianOpening.name, 3, 1),
];
