import { Realm, realmToTier } from '../../types/realm';
import { CraftingBuff } from '../../types/craftingBuff';
import { Translatable } from '../../types/translatable';
import { getNumericReward } from '../../util/getNumericReward';
import { flag } from '../../util/flag';
import { forgelordCraftingChamberDiscovered } from '../quests/questFlags';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

/**
 * Forgelord's Crafting Chamber, the dedicated forging room left behind in
 * the Wasteland Workshop. Tied to the `lifeFlourishing` realm so the buff
 * scales with the player once they reach the level where they first stumble
 * across the Domain of the Forge. Mirrors the bonus shape of the house
 * `craftPerfectionRoom` but is wired straight into the Furnace Pagoda's
 * `fixedCraftingRoom` payload instead of the house room system.
 */
const realm = 'lifeFlourishing' as Realm;

const forgelordsRefinementBuff: CraftingBuff = {
  name: "Forgelord's Refinement",
  icon: icon,
  canStack: false,
  stats: {
    intensity: {
      value: getCraftingEquipmentStats(
        realm,
        'Early',
        { pool: 0, control: 0, intensity: 0.3 },
        'cauldron',
      ).intensity!,
      scalesWithRoomEffectiveness: false,
      stat: undefined,
    },
    control: {
      value: getCraftingEquipmentStats(
        realm,
        'Early',
        { pool: 0, control: 0.3, intensity: 0 },
        'cauldron',
      ).control!,
      scalesWithRoomEffectiveness: false,
      stat: undefined,
    },
    maxpool: {
      value: getCraftingEquipmentStats(
        realm,
        'Early',
        { pool: 0.3, control: 0, intensity: 0 },
        'cauldron',
      ).maxpool!,
      scalesWithRoomEffectiveness: false,
      stat: undefined,
    },
  },
  effects: [],
  onFusion: [],
  onRefine: [],
  stacks: 1,
  displayLocation: 'none',
};

export const forgelordsCraftingRoom: {
  name: Translatable;
  buffs: CraftingBuff[];
  moneyCost: number;
  condition: string;
} = {
  name: `Forgelord's Crafting Chamber (${realmToTier[realm]})`,
  buffs: [forgelordsRefinementBuff],
  moneyCost: getNumericReward(2000, realm, 'Early'),
  condition: `${flag(forgelordCraftingChamberDiscovered)} == 1`,
};
