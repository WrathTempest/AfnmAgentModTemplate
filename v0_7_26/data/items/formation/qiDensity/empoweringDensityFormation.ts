import { QiDensityFormationItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/formation/empoweringDensityFormation.png';
import { getNumericReward } from '../../../../util/getNumericReward';
import { getRealmQi } from '../../../../util/getMaxQi';
import { getScaledStat } from '../../../../util/entityUtils';
import { expectedPowerPerMuscle } from '../../../../types/stat';

export const empoweringDensityFormations: QiDensityFormationItem[] = realms.map(
  (realm, _i): QiDensityFormationItem => ({
    kind: 'formation',
    subkind: 'qiDensity',
    qi: Math.ceil(getRealmQi(realm, 'Early') / 90),
    moneyCost: getNumericReward(40, realm, 'Early'),
    buffs: [
      {
        name: `Qi-Empowered (${realmToTier[realm]})`,
        displayName: `Qi-Empowered (${realmToTier[realm]})`,
        icon,
        canStack: true,
        stats: {
          power: {
            value: Math.ceil(getScaledStat(realm, 'Early', expectedPowerPerMuscle) * 0.1),
            stat: undefined,
          },
        },
        stacks: 3,
        stacksAreDays: true,
      },
    ],
    name: `Qi-Empowering Density Formation (${realmToTier[realm]})`,
    description:
      'A density formation that focuses the qi infusing it through the occupier. This qi-bath leaves a mark on the muscles it touches, allowing the cultivator to draw on a latent power they did not know they possessed.',
    icon: icon,
    stacks: 1,
    rarity: 'empowered',
    realm: realm,
    valueTier: 2,
  }),
);

export const empoweringDensityFormationMap: Record<Realm, QiDensityFormationItem> =
  empoweringDensityFormations.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, QiDensityFormationItem>,
  );
