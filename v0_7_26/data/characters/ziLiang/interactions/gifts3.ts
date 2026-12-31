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

export const gifts3: GiftCharacterInteraction[] = [
  createGiftInteraction(
    healingPillMap.qiCondensation.name,
    10,
    1,
    healingPillPlusMap.qiCondensation.name,
  ),
  createGiftInteraction(
    regenPillMap.qiCondensation.name,
    10,
    1,
    regenPillPlusMap.qiCondensation.name,
  ),
  createGiftInteraction(
    ironskinPillMap.qiCondensation.name,
    10,
    1,
    ironskinPillPlusMap.qiCondensation.name,
  ),
  createGiftInteraction(recuperationPillMap.qiCondensation.name, 10, 1),
  createGiftInteraction(condensedQiElixirMap.qiCondensation.name, 3, 1),
];
