import { elementToName, TechniqueElement, techniqueElements } from '../../../types/element';
import { TalismanItem } from '../../../types/item';
import { realms, realmToTier } from '../../../types/realm';
import { CombatStatistic, Scaling } from '../../../types/stat';
import { tr } from '../../../util/translation';

import bloodIcon from '../../../assets/item/talisman/vowOfBlood.png';
import blossomIcon from '../../../assets/item/talisman/vowOfBlossom.png';
import celestialIcon from '../../../assets/item/talisman/vowOfCelestial.png';
import cloudIcon from '../../../assets/item/talisman/vowOfCloud.png';
import fistIcon from '../../../assets/item/talisman/vowOfFist.png';
import weaponIcon from '../../../assets/item/talisman/vowOfWeapon.png';

const iconMap: Record<TechniqueElement, string> = {
  fist: fistIcon,
  blossom: blossomIcon,
  weapon: weaponIcon,
  cloud: cloudIcon,
  blood: bloodIcon,
  celestial: celestialIcon,
  none: '',
};

export const vowTalismans: TalismanItem[] = realms.flatMap((realm, realmIndex) =>
  techniqueElements
    .filter((e) => e !== 'none')
    .map((element): TalismanItem => {
      const stats: Partial<Record<CombatStatistic, Scaling>> = {};

      stats[`${element}Boost`] = {
        value: 10 * realmIndex,
        stat: undefined,
      };

      for (const e of techniqueElements) {
        if (e === element) {
          continue;
        }

        stats[`${e}Disabled`] = {
          value: 1,
          stat: undefined,
        };
      }

      return {
        kind: 'talisman',
        name: `Vow of ${elementToName[element]} (${realmToTier[realm]})`,
        displayName: tr(`Vow of ${elementToName[element]} (${realmToTier[realm]})`),
        description: tr(
          `A talisman imbued with the essence of ${elementToName[element]}, identifying the wearers dedication to the use of only that style.`,
        ),
        icon: iconMap[element],
        buffs: [
          {
            buff: {
              name: `Vow of ${elementToName[element]}`,
              displayName: tr(`Vow of ${elementToName[element]}`),
              icon: iconMap[element],
              canStack: false,
              stats: stats,
              stacks: 1,
            },
            buffStacks: {
              value: 1,
              stat: undefined,
            },
          },
        ],
        rarity: 'resplendent',
        realm: realm,
        stacks: 1,
      };
    }),
);
