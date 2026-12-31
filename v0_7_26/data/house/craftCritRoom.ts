import { MenuBook } from '@mui/icons-material';
import { CraftingRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

export const craftCritRooms: CraftingRoom[] = realms.map((realm): CraftingRoom => ({
  kind: 'crafting',
  buffs: [
    {
      name: 'Chaotic Refinery',
      icon: icon,
      canStack: false,
      stats: {
        control: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, control: -0.3, intensity: 0 },
            'cauldron',
          ).control!,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        intensity: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, control: 0, intensity: 0.4 },
            'cauldron',
          ).intensity!,
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        critchance: {
          value: 15,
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
  moneyCost: getNumericReward(1150, realm, 'Early'),
  name: `Chaotic Qi Refining Chamber (${realmToTier[realm]})`,
  description:
    'The arrays controlling this room collect Qi in a somewhat chaotic manner. Absolute control is impossible, but by taking advantage of the sudden ebb and flow of this Qi the refiner can make leaps during production.',
  realm: realm,
  rarity: 'empowered',
  icon: MenuBook,
  buildMonths: 8,
}));

export const craftCritRoomMap: Record<Realm, CraftingRoom> = craftCritRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, CraftingRoom>,
);
