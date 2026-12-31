import { MenuBook } from '@mui/icons-material';
import { CraftingRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/crafting.png';
import { getCraftingEquipmentStats } from '../../util/bonusPoolPerRealm';

export const craftPerfectionRooms: CraftingRoom[] = realms.map((realm): CraftingRoom => ({
  kind: 'crafting',
  buffs: [
    {
      name: 'Golden Perfection',
      icon: icon,
      canStack: false,
      stats: {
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
        control: {
          value: getCraftingEquipmentStats(
            realm,
            'Late',
            { pool: 0, control: 0.3, intensity: 0 },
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
  moneyCost: getNumericReward(900, realm, 'Early'),
  name: `Golden Cauldron Chamber (${realmToTier[realm]})`,
  description:
    'The qi-infused gold that lines the walls of this room are inscribed with thousands upon thousand of arrays. Refinement done within this chamber will cause the arrays to spring to life, voraciously stripping the qi from the spirit stones used as fuel and channelling it into the cauldron within, allowing the crafter to easily shape their desired final result.',
  realm: realm,
  rarity: 'resplendent',
  icon: MenuBook,
  buildMonths: 6,
}));

export const craftPerfectionRoomMap: Record<Realm, CraftingRoom> = craftPerfectionRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, CraftingRoom>,
);
