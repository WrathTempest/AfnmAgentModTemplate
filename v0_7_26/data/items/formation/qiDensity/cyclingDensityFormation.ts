import { QiDensityFormationItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/formation/cyclingDensityFormation.png';
import { getNumericReward } from '../../../../util/getNumericReward';
import { getRealmQi } from '../../../../util/getMaxQi';

export const cyclingDensityFormations: QiDensityFormationItem[] = realms.map(
  (realm, _i): QiDensityFormationItem => ({
    kind: 'formation',
    subkind: 'qiDensity',
    qi: Math.ceil(getRealmQi(realm, 'Early') / 60),
    moneyCost: getNumericReward(20, realm, 'Early'),
    buffs: [],
    name: `Qi-Cycling Density Formation (${realmToTier[realm]})`,
    description:
      'A density formation that cycles the Qi of the spirit stones used to power it in a continuous loop, reducing the amount lost to the external world. A favourite formation of free cultivators, this allows them to keep progressing without the vast sums of wealth those of the sects are wont to spend.',
    icon: icon,
    stacks: 1,
    rarity: 'empowered',
    realm: realm,
    valueTier: 2,
  }),
);

export const cyclingDensityFormationMap: Record<Realm, QiDensityFormationItem> =
  cyclingDensityFormations.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, QiDensityFormationItem>,
  );
