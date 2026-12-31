import { MenuBook } from '@mui/icons-material';
import { CraftingRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

export const craftIntensityRooms: CraftingRoom[] = realms.map((realm): CraftingRoom => ({
  kind: 'crafting',
  buffs: [
    {
      name: 'Searing Intensity',
      icon: icon,
      canStack: false,
      stats: {
        intensity: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, control: 0, intensity: 0.5 },
            'cauldron',
          ).intensity!,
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
  name: `Searing Furnace Chamber (${realmToTier[realm]})`,
  description:
    'The use of parabolic plates, lined with qi-reflecting arrays, ensures that any crafting done within this room captures and focuses all the energies to a single searing point. Skilled practitioners can utilize this intensity to forge materials of unparalleled quality and power, forgoing the normal struggles that completing a craft entails.',
  realm: realm,
  rarity: 'empowered',
  icon: MenuBook,
  buildMonths: 6,
}));

export const craftIntensityRoomMap: Record<Realm, CraftingRoom> = craftIntensityRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, CraftingRoom>,
);
