import { getFlatHealth } from '../../util/battleLengthToTTK';
import { Bloodtype } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getScaledStat } from '../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../types/stat';

import icon from '../../assets/house/symbioticBond.png';

export const healthReduceRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Symbiotic Bond (${realmToTier[realm]})`,
      displayName: `Symbiotic Bond (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        maxhp: {
          value: -Math.floor(getFlatHealth(realm, 'Early') * 0.15),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        power: {
          value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.075),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(7, realm, 'Early'),
  name: `Bloodletting Altar (${realmToTier[realm]})`,
  description:
    'Upon letting some blood into the bowl at the center of the formation inscribed within this room, a temporary link will be forged between the cultivator and the four pillars within, allowing the cultivator to draw on their qi in times of need.',
  realm: realm,
  rarity: 'empowered',
  icon: Bloodtype,
  buildMonths: 3,
}));

export const healthReduceRoomMap: Record<Realm, BuffRoom> = healthReduceRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
