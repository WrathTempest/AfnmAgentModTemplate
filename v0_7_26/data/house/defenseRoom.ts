import { RiceBowl } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getClothingDefense } from '../../util/entityUtils';

import icon from '../../assets/house/painNumbingIncense.png';

export const defenseRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Pain-numbing Incense (${realmToTier[realm]})`,
      displayName: `Pain-Numbing Incense (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        defense: {
          value: getClothingDefense(realm, 1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(10, realm, 'Early'),
  name: `Pain-numbing Incense Brazier (${realmToTier[realm]})`,
  displayName: `Pain-Numbing Incense Brazier (${realmToTier[realm]})`,
  description:
    'Within this room stands a large brazier within which a complex concoction of herbs continuously burns. The fumes from this incense serves to deaden the sensation of pain in those that breathe its in, allowing them to shrug off blows that would otherwise fell them.',
  realm: realm,
  rarity: 'empowered',
  icon: RiceBowl,
  buildMonths: 3,
}));

export const defenseRoomMap: Record<Realm, BuffRoom> = defenseRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
