import { MenuBook } from '@mui/icons-material';
import { CraftingRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

export const craftControlRooms: CraftingRoom[] = realms.map((realm): CraftingRoom => ({
  kind: 'crafting',
  buffs: [
    {
      name: 'Controlled Refinement',
      icon: icon,
      canStack: false,
      stats: {
        control: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, control: 0.4, intensity: 0 },
            'cauldron',
          ).control!,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      effects: [],
      onFusion: [],
      onRefine: [],
      stacks: 1,
      displayLocation: 'none',
    },
  ],
  moneyCost: getNumericReward(650, realm, 'Early'),
  name: `Discharging Refinement Chamber (${realmToTier[realm]})`,
  description:
    'Around the furnace-mount at the center of this chamber are a number of discharging arrays, controlled by levers. Usage of these allows the refiner to carefully control the flow of qi within the materials, ensuring that the final product is of the highest quality and purity possible.',
  realm: realm,
  rarity: 'empowered',
  icon: MenuBook,
  buildMonths: 6,
}));

export const craftControlRoomMap: Record<Realm, CraftingRoom> = craftControlRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, CraftingRoom>,
);
