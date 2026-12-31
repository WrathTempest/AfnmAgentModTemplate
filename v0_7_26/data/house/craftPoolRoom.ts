import { MenuBook } from '@mui/icons-material';
import { CraftingRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

export const craftPoolRooms: CraftingRoom[] = realms.map((realm): CraftingRoom => ({
  kind: 'crafting',
  buffs: [
    {
      name: 'Storage Crystal',
      icon: icon,
      canStack: false,
      stats: {
        maxpool: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0.5, control: 0, intensity: 0 },
            'cauldron',
          ).maxpool!,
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
  moneyCost: getNumericReward(500, realm, 'Early'),
  name: `Qi-Storing Furnace Chamber (${realmToTier[realm]})`,
  description:
    'A large crystal has been set under the furnace-mount of this room, connected to the furnace by an intricate network of arrays. During a craft, the refiner can channel excess qi into the crystal, storing it for later use.',
  realm: realm,
  rarity: 'empowered',
  icon: MenuBook,
  buildMonths: 6,
}));

export const craftPoolRoomMap: Record<Realm, CraftingRoom> = craftPoolRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, CraftingRoom>,
);
