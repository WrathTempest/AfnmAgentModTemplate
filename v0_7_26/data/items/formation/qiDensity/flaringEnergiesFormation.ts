import { QiDensityFormationItem } from '../../../../types/item';
import { Realm, realmToTier, realms } from '../../../../types/realm';

import { getNumericReward } from '../../../../util/getNumericReward';
import { getRealmQi } from '../../../../util/getMaxQi';
import iconAsset from '../../../../assets/item/formation/flaringEnergiesFormation.png';

export const flaringEnergiesFormations: QiDensityFormationItem[] = realms.map(
  (realm, i): QiDensityFormationItem => ({
    kind: 'formation',
    subkind: 'qiDensity',
    qi: Math.ceil(getRealmQi(realm, 'Late') / 50),
    moneyCost: getNumericReward(145, realm, 'Late'),
    buffs: [
      {
        name: 'Flaring Energies',
        icon: iconAsset,
        canStack: true,
        stats: {
          power: {
            value: (i * 5) / 1000,
            stat: 'power',
            scaling: 'stacks',
            max: {
              value: (i * 5) / 10,
              stat: 'power',
            },
          },
          vulnerability: {
            value: 1,
            stat: undefined,
            scaling: 'stacks',
            max: {
              value: 100,
              stat: undefined,
            },
          },
        },
        stacks: 1,
        stacksAreDays: true,
      },
    ],
    name: `Flaring Energies Formation (${realmToTier[realm]})`,
    description:
      'An ancient formation found within a forgotten realm. The designs impart an exceedingly intense flare up of energies unto the user which quickly imbibes them with qi. As an added bonus, the formation guides the energies through the user, expanding their meridians. The trade off is if the user can endure long enough to reap those benefits.',
    icon: iconAsset,
    stacks: 1,
    rarity: 'resplendent',
    realm: realm,
    valueTier: 2,
  }),
);

export const flaringEnergiesFormationMap: Record<Realm, QiDensityFormationItem> =
  flaringEnergiesFormations.reduce(
    (map, e) => {
      map[e.realm] = e;
      return map;
    },
    {} as Record<Realm, QiDensityFormationItem>,
  );
