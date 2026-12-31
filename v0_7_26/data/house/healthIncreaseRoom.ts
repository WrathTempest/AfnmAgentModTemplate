import { getFlatHealth } from '../../util/battleLengthToTTK';
import { LocalFireDepartment } from '@mui/icons-material';
import { BuffRoom } from '../../types/house';
import { Realm, realmToTier, realms } from '../../types/realm';
import { getNumericReward } from '../../util/getNumericReward';
import { getScaledStat } from '../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../types/stat';
import { tr } from '../../util/translation';

import icon from '../../assets/house/blazingInfusion.png';

export const healthIncreaseRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Blazing Infusion (${realmToTier[realm]})`,
      displayName: `Blazing Infusion (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        maxhp: {
          value: Math.floor(getFlatHealth(realm, 'Early') * 0.15),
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
  name: `Blazing Infusion Chamber (${realmToTier[realm]})`,
  description:
    'A complex alchemical bubbles away within this room, one of the speciality products produced by the Lianjin Shu. Meditating within this room will fill the cultivator with a blazing vigor that allows them to face down even the strongest of foes.',
  realm: realm,
  rarity: 'empowered',
  icon: LocalFireDepartment,
  buildMonths: 7,
}));

export const healthIncreaseRoomMap: Record<Realm, BuffRoom> = healthIncreaseRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);

export const healthIncreasePlusRooms: BuffRoom[] = realms.map((realm): BuffRoom => ({
  kind: 'buff',
  buffs: [
    {
      name: `Blazing Infusion+ (${realmToTier[realm]})`,
      displayName: `Blazing Infusion+ (${realmToTier[realm]})`,
      icon: icon,
      canStack: true,
      stats: {
        maxhp: {
          value: Math.floor(getFlatHealth(realm, 'Early') * 0.2),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
        power: {
          value: Math.floor(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.1),
          scalesWithRoomEffectiveness: true,
          stat: undefined,
        },
      },
      stacks: 2,
      stacksAreDays: true,
    },
  ],
  moneyCost: getNumericReward(9, realm, 'Early'),
  name: `Blazing Infusion+ (${realmToTier[realm]})`,
  displayName: tr(`Blazing Infusion Chamber+ (${realmToTier[realm]})`),
  description:
    'A complex alchemical bubbles away within this room, one of the speciality products produced by the Lianjin Shu. Meditating within this room will fill the cultivator with a blazing vigor that allows them to face down even the strongest of foes.',
  realm: realm,
  rarity: 'resplendent',
  icon: LocalFireDepartment,
  buildMonths: 7,
}));

export const healthIncreasePlusRoomMap: Record<Realm, BuffRoom> = healthIncreasePlusRooms.reduce(
  function (map, obj) {
    map[obj.realm] = obj;
    return map;
  },
  {} as Record<Realm, BuffRoom>,
);
