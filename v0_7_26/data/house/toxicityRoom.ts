import { Pool } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';

import icon from '../../assets/house/cleansingImmersion.png';
import { getMaxToxicity } from '../../util/getMaxToxicity';

export const toxicityRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Cleansing Immersion (${realmToTier[realm]})`,
      displayName: `Cleansing Immersion (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        maxtoxicity: {
          value: Math.floor(getMaxToxicity(realm) * 0.1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(10, realm, 'Early'),
  name: `Cleansing Immersion (${realmToTier[realm]})`,
  description:
    'A large pool stands at the center of this room, filled with a carefully concocted cocktail of herbs. Those who bathe within will find their bodies cleansed of impurities, allowing them to better withstand the ravages of alchemical pills for a time.',
  realm: realm,
  rarity: 'empowered',
  icon: Pool,
  buildMonths: 3,
}));

export const toxicityRoomMap: Record<Realm, BuffRoom> = toxicityRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
