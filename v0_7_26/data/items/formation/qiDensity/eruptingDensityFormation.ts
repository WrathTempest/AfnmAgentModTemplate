import { QiDensityFormationItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import icon from '../../../../assets/item/formation/eruptingDensityFormation.png';
import { getNumericReward } from '../../../../util/getNumericReward';
import { getRealmQi } from '../../../../util/getMaxQi';

export const eruptingDensityFormations: QiDensityFormationItem[] = realms.map(
  (realm, _i): QiDensityFormationItem => ({
    kind: 'formation',
    subkind: 'qiDensity',
    qi: Math.ceil(getRealmQi(realm, 'Early') / 40),
    moneyCost: getNumericReward(100, realm, 'Early'),
    buffs: [],
    name: `Qi-Erupting Density Formation (${realmToTier[realm]})`,
    description:
      'A density formation that voraciously rips qi from the spirit stones powering it, flooding the environment with so much qi the cultivator within cannot help but advance. Extensive use of this formation is considered wasteful by many, but the results are undeniable.',
    icon: icon,
    stacks: 1,
    rarity: 'empowered',
    realm: realm,
    valueTier: 2,
  }),
);

export const eruptingDensityFormationMap: Record<Realm, QiDensityFormationItem> =
  eruptingDensityFormations.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, QiDensityFormationItem>,
  );
